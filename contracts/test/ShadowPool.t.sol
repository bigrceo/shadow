// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {ShadowPool, IHasher, IVerifier, IERC20} from "../src/ShadowPool.sol";
import {Groth16Verifier} from "../src/Verifier.sol";
import {RawDeployer} from "../src/PoolDeployer.sol";
import {MockUSDC} from "./MockUSDC.sol";

contract ShadowPoolTest is Test {
    ShadowPool pool;
    IHasher hasher;
    uint256 constant DENOM = 0.01 ether; // fixture fee is sized for this; prod uses 1_000e6 USDC
    MockUSDC usdc;

    struct Fx {
        uint256[2] a;
        uint256[2][2] b;
        uint256[2] c;
        uint256[] commitments;
        uint256 fee;
        uint256 nullifierHash;
        address recipient;
        address relayer;
        uint256 root;
    }

    Fx fx;

    function setUp() public {
        bytes memory code = abi.decode(vm.parseJson(vm.readFile("artifacts/poseidon2.json"), ".bytecode"), (bytes));
        hasher = IHasher(RawDeployer.deploy(code));
        usdc = new MockUSDC();
        pool = new ShadowPool(hasher, IVerifier(address(new Groth16Verifier())), IERC20(address(usdc)), DENOM);
        usdc.mint(address(this), 100 * DENOM);
        usdc.approve(address(pool), type(uint256).max);

        string memory j = vm.readFile("artifacts/fixture.json");
        fx.commitments = vm.parseJsonUintArray(j, ".commitments");
        fx.root = vm.parseJsonUint(j, ".root");
        fx.nullifierHash = vm.parseJsonUint(j, ".nullifierHash");
        fx.recipient = vm.parseJsonAddress(j, ".recipient");
        fx.relayer = vm.parseJsonAddress(j, ".relayer");
        fx.fee = vm.parseJsonUint(j, ".fee");
        uint256[] memory a = vm.parseJsonUintArray(j, ".a");
        uint256[] memory c = vm.parseJsonUintArray(j, ".c");
        uint256[] memory b0 = vm.parseJsonUintArray(j, ".b[0]");
        uint256[] memory b1 = vm.parseJsonUintArray(j, ".b[1]");
        fx.a = [a[0], a[1]];
        fx.c = [c[0], c[1]];
        fx.b = [[b0[0], b0[1]], [b1[0], b1[1]]];
    }

    function test_zeroLeafMatchesJs() public view {
        uint256 z = vm.parseUint(vm.readFile("artifacts/zero.txt"));
        assertEq(pool.ZERO_LEAF(), z);
    }

    function _shieldAll() internal {
        for (uint256 i = 0; i < fx.commitments.length; i++) {
            pool.shield(fx.commitments[i]);
        }
    }

    function test_rootMatchesJsTree() public {
        _shieldAll();
        assertEq(pool.getLastRoot(), fx.root, "root");
        assertTrue(pool.isKnownRoot(fx.root));
    }

    function test_shieldPullsUsdc() public {
        uint256 b0 = usdc.balanceOf(address(this));
        pool.shield(fx.commitments[0]);
        assertEq(b0 - usdc.balanceOf(address(this)), DENOM);
        assertEq(usdc.balanceOf(address(pool)), DENOM);
    }

    function test_shieldWithoutAllowanceReverts() public {
        vm.prank(address(0xCAFE));
        vm.expectRevert();
        pool.shield(fx.commitments[0]);
    }

    function test_shieldRejectsDuplicate() public {
        pool.shield(fx.commitments[0]);
        vm.expectRevert(ShadowPool.AlreadyShielded.selector);
        pool.shield(fx.commitments[0]);
    }

    function test_unshieldWithRealProof() public {
        _shieldAll();
        uint256 before = usdc.balanceOf(fx.recipient);
        pool.unshield(fx.a, fx.b, fx.c, fx.root, fx.nullifierHash, fx.recipient, fx.relayer, fx.fee);
        assertEq(usdc.balanceOf(fx.recipient) - before, DENOM - fx.fee, "recipient");
        assertEq(usdc.balanceOf(fx.relayer), fx.fee, "relayer fee");
        assertTrue(pool.isSpent(fx.nullifierHash));
    }

    function test_unshieldTwiceFails() public {
        _shieldAll();
        pool.unshield(fx.a, fx.b, fx.c, fx.root, fx.nullifierHash, fx.recipient, fx.relayer, fx.fee);
        vm.expectRevert(ShadowPool.AlreadyUnshielded.selector);
        pool.unshield(fx.a, fx.b, fx.c, fx.root, fx.nullifierHash, fx.recipient, fx.relayer, fx.fee);
    }

    function test_unshieldTamperedRecipientFails() public {
        _shieldAll();
        vm.expectRevert(ShadowPool.InvalidProof.selector);
        pool.unshield(fx.a, fx.b, fx.c, fx.root, fx.nullifierHash, address(0xBEEF), fx.relayer, fx.fee);
    }

    function test_unshieldTamperedFeeFails() public {
        _shieldAll();
        vm.expectRevert(ShadowPool.InvalidProof.selector);
        pool.unshield(fx.a, fx.b, fx.c, fx.root, fx.nullifierHash, fx.recipient, fx.relayer, fx.fee + 1);
    }

    function test_unshieldUnknownRootFails() public {
        pool.shield(fx.commitments[0]);
        vm.expectRevert(ShadowPool.UnknownRoot.selector);
        pool.unshield(fx.a, fx.b, fx.c, fx.root, fx.nullifierHash, fx.recipient, fx.relayer, fx.fee);
    }
}

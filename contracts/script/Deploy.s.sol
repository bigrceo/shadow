// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {ShadowPool, IHasher, IVerifier, IERC20} from "../src/ShadowPool.sol";
import {Groth16Verifier} from "../src/Verifier.sol";
import {RawDeployer} from "../src/PoolDeployer.sol";

/// Hasher + verifier + three USDC pools (100 / 1,000 / 10,000) on Elysium.
contract Deploy is Script {
    IERC20 constant USDC = IERC20(0xb47c4C8F73F009CC0C0d3f92B388d13E293F0B65);

    function run() external {
        vm.startBroadcast();
        bytes memory code = abi.decode(vm.parseJson(vm.readFile("artifacts/poseidon2.json"), ".bytecode"), (bytes));
        address hasher = RawDeployer.deploy(code);
        address verifier = address(new Groth16Verifier());
        uint256[3] memory d = [uint256(100e6), 1_000e6, 10_000e6];
        for (uint256 i = 0; i < 3; i++) {
            console.log(d[i] / 1e6, address(new ShadowPool(IHasher(hasher), IVerifier(verifier), USDC, d[i])));
        }
        vm.stopBroadcast();
        console.log("hasher", hasher);
        console.log("verifier", verifier);
    }
}

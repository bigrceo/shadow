// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function transferFrom(address, address, uint256) external returns (bool);
    function transfer(address, uint256) external returns (bool);
}

/// @notice Poseidon(2) hasher deployed from circomlibjs bytecode.
interface IHasher {
    function poseidon(uint256[2] calldata inputs) external pure returns (uint256);
}

interface IVerifier {
    function verifyProof(
        uint256[2] calldata a,
        uint256[2][2] calldata b,
        uint256[2] calldata c,
        uint256[5] calldata input
    ) external view returns (bool);
}

/// @title ShadowPool — fixed-size USDC privacy pool on Elysium.
/// @notice Shield: deposit `denomination` with a commitment = Poseidon(nullifier, secret).
///         Unshield: prove in zero knowledge that you know a leaf in the tree and reveal only
///         its nullifier hash. The deposit and the withdrawal are never linked on-chain.
///         Fixed sizes make every deposit look like every other one. The note is withdrawn to a
///         fresh address that funds a new Hyperliquid account, never linked to the depositor.
contract ShadowPool {
    uint256 public constant FIELD_SIZE =
        21888242871839275222246405745257275088548364400416034343698204186575808495617;
    uint32 public constant LEVELS = 20;
    uint32 public constant ROOT_HISTORY_SIZE = 100;

    IHasher public immutable hasher;
    IVerifier public immutable verifier;
    uint256 public immutable denomination;
    IERC20 public immutable token;

    mapping(uint256 => uint256) public filledSubtrees;
    mapping(uint256 => uint256) public roots;
    uint32 public currentRootIndex;
    uint32 public nextIndex;

    mapping(uint256 => bool) public nullifierHashes;
    mapping(uint256 => bool) public commitments;

    event Shielded(uint256 indexed commitment, uint32 leafIndex, uint256 timestamp);
    event Unshielded(address to, uint256 nullifierHash, address indexed relayer, uint256 fee);

        error AlreadyShielded();
    error TreeFull();
    error UnknownRoot();
    error AlreadyUnshielded();
    error FeeTooHigh();
    error InvalidProof();
    error NotField();
    error TransferFailed();

    constructor(IHasher _hasher, IVerifier _verifier, IERC20 _token, uint256 _denomination) {
        token = _token;
        require(_denomination > 0, "denomination");
        hasher = _hasher;
        verifier = _verifier;
        denomination = _denomination;
        uint256 z = ZERO_LEAF;
        for (uint32 i = 0; i < LEVELS; i++) {
            filledSubtrees[i] = z;
            _zeros[i] = z;
            z = _hashPair(z, z);
        }
        roots[0] = z;
    }

    /// @dev keccak256("quantmask") % FIELD_SIZE, the empty-leaf value.
    uint256 public constant ZERO_LEAF =
        uint256(keccak256("quantmask")) % 21888242871839275222246405745257275088548364400416034343698204186575808495617;

    // ---------------------------------------------------------------- shield

    function shield(uint256 commitment) external {
        if (!token.transferFrom(msg.sender, address(this), denomination)) revert TransferFailed();
        if (commitment >= FIELD_SIZE) revert NotField();
        if (commitments[commitment]) revert AlreadyShielded();
        commitments[commitment] = true;
        uint32 index = _insert(commitment);
        emit Shielded(commitment, index, block.timestamp);
    }

    // -------------------------------------------------------------- unshield

    function unshield(
        uint256[2] calldata a,
        uint256[2][2] calldata b,
        uint256[2] calldata c,
        uint256 root,
        uint256 nullifierHash,
        address recipient,
        address relayer,
        uint256 fee
    ) external {
        if (fee > denomination) revert FeeTooHigh();
        if (nullifierHashes[nullifierHash]) revert AlreadyUnshielded();
        if (!isKnownRoot(root)) revert UnknownRoot();
        if (
            !verifier.verifyProof(
                a, b, c, [root, nullifierHash, uint256(uint160(address(recipient))), uint256(uint160(address(relayer))), fee]
            )
        ) revert InvalidProof();

        nullifierHashes[nullifierHash] = true;
        bool ok = token.transfer(recipient, denomination - fee);
        if (!ok) revert TransferFailed();
        if (fee > 0) {
            ok = token.transfer(relayer, fee);
            if (!ok) revert TransferFailed();
        }
        emit Unshielded(recipient, nullifierHash, relayer, fee);
    }

    // --------------------------------------------------------------- views

    function isKnownRoot(uint256 root) public view returns (bool) {
        if (root == 0) return false;
        uint32 i = currentRootIndex;
        do {
            if (roots[i] == root) return true;
            if (i == 0) i = ROOT_HISTORY_SIZE;
            i--;
        } while (i != currentRootIndex);
        return false;
    }

    function getLastRoot() external view returns (uint256) {
        return roots[currentRootIndex];
    }

    function isSpent(uint256 nullifierHash) external view returns (bool) {
        return nullifierHashes[nullifierHash];
    }

    // ------------------------------------------------------------- internal

    function _hashPair(uint256 l, uint256 r) internal view returns (uint256) {
        return hasher.poseidon([l, r]);
    }

    function _insert(uint256 leaf) internal returns (uint32 index) {
        index = nextIndex;
        if (index == uint32(2) ** LEVELS) revert TreeFull();
        uint32 cur = index;
        uint256 h = leaf;
        uint256 left;
        uint256 right;
        for (uint32 i = 0; i < LEVELS; i++) {
            if (cur % 2 == 0) {
                left = h;
                right = _zeroAt(i);
                filledSubtrees[i] = h;
            } else {
                left = filledSubtrees[i];
                right = h;
            }
            h = _hashPair(left, right);
            cur /= 2;
        }
        uint32 newRootIndex = (currentRootIndex + 1) % ROOT_HISTORY_SIZE;
        currentRootIndex = newRootIndex;
        roots[newRootIndex] = h;
        nextIndex = index + 1;
    }

    /// @dev Hash of the empty subtree at each level, filled once in the constructor.
    mapping(uint256 => uint256) private _zeros;

    function _zeroAt(uint32 i) internal view returns (uint256) {
        return _zeros[i];
    }

    function zeroAt(uint32 i) external view returns (uint256) {
        return _zeros[i];
    }
}

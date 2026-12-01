# SHADOW

Trade Hyperliquid perps from accounts nobody can link to you.

- `contracts/` — ShadowPool: fixed-size USDC privacy pool on Elysium (chain 99901). Poseidon Merkle tree + Groth16 withdrawals, ported from QuantMask. `forge test` → 10 tests with real proofs.
- `worker/` — Cloudflare Worker: `/api/whales`, `/api/liquidations`, `/api/case` read live from the Hyperliquid public API.
- `public/` — site (desk-ux). Brand in `public/brand.js` only.
- `scripts/set-ca.sh 0x…` — writes the CA, redeploys, pushes.

Live: https://shadow.qubit-web.workers.dev

## Elysium mainnet (01/12/2026)
| | |
|---|---|
| Hasher (Poseidon2) | 0xc378aE82C605137d4f7ec1Ca9D9C917ad4f9Fb50 |
| Verifier (Groth16) | 0x0bEf8e24668DF3fFdD1fECd60848FD015B872cc7 |
| Pool 100 USDC | 0xF5590FA11d050f602bc99DBD2882AF6D5b180454 |
| Pool 1,000 USDC | 0x4b4290bCc07712Cc475F8E293E682f5025ef137a |
| Pool 10,000 USDC | 0x9732a0accd029f3D0d847950FE279775332bB6dA |
Deployer 0xD4E3091c0A6635022B4E3301AD5AD384A4fAd7EA (key in .env, gitignored). No owner, no admin functions.

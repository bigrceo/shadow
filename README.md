# SHADOW

Trade Hyperliquid perps from accounts nobody can link to you.

- `contracts/` — ShadowPool: fixed-size USDC privacy pool on Elysium (chain 99901). Poseidon Merkle tree + Groth16 withdrawals, ported from QuantMask. `forge test` → 10 tests with real proofs.
- `worker/` — Cloudflare Worker: `/api/whales`, `/api/liquidations`, `/api/case` read live from the Hyperliquid public API.
- `public/` — site (desk-ux). Brand in `public/brand.js` only.
- `scripts/set-ca.sh 0x…` — writes the CA, redeploys, pushes.

Live: https://shadow.qubit-web.workers.dev

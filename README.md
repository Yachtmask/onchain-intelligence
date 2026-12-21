# ONCHAIN INTELLIGENCE

Solana-first on-chain investigation platform. The current Phase 2 implementation provides a responsive analysis-only dashboard backed by live Solana JSON-RPC data.

## Live investigation modules

- Token birth: earliest discoverable mint-address activity, signature, slot, timestamp, and fee-payer candidate.
- Authorities: mint and freeze authority from parsed mint account data.
- First buyers: earliest observable positive token-balance changes from a bounded transaction scan.
- Distribution: top token accounts, owner wallets, and top-10/top-20 concentration.
- Evidence links: transaction and wallet links for every displayed on-chain record.

The interface explicitly distinguishes unavailable data from verified facts. It does not label wallets as insiders, exchanges, bots, or creators without an external evidence source.

## Requirements

- Node.js 20.9+
- npm
- Optional `HELIUS_API_KEY` for a Helius-backed RPC endpoint, configured only as a Vercel server environment variable.
- Optional `SOLANA_RPC_URL` for another server-side Solana JSON-RPC provider.

Without either variable, the app uses the public Solana Mainnet Beta RPC. Production deployments should use a provider with appropriate rate limits for historical investigation.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build and quality checks

```bash
npm run lint
npm run build
```

## API endpoints

- `GET /api/health` — checks Solana RPC connectivity and returns the confirmed slot.
- `POST /api/token` — accepts `{ "mint": "<solana-mint-address>" }` and returns token birth, authority, first-buyer, holder, and concentration evidence.

## Security and operating scope

- API keys are read only on the server and must never be committed or exposed to browser code.
- This project is analysis-only. It does not sign transactions, connect wallets, execute trades, store private keys, or move funds.
- Historical analysis is bounded to protect RPC providers. Results are described as earliest discoverable or observable, not absolute historical truth.
- Provider labels, funding-source tracing, liquidity reconstruction, metadata/narrative analysis, and AI report generation require additional indexed data providers and will be added as separate evidence-backed modules.

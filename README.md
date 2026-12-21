# ONCHAIN INTELLIGENCE

Solana-first on-chain investigation platform. Phase 1 provides a responsive dashboard, Solana RPC health check, and a basic token mint account/supply lookup.

## Requirements

- Node.js 20.9+
- npm
- A Helius API key (optional; public Solana RPC is used if no key is configured)

## Run locally

```bash
npm install
cp .env.example .env.local
# Add your Helius API key to .env.local
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
```

## API endpoints

- `GET /api/health` — checks Solana RPC connectivity and returns the confirmed slot.
- `POST /api/token` — accepts `{ "mint": "<solana-mint-address>" }` and returns basic account and token supply information.

## Security

- Never commit `.env.local` or expose API keys in browser code.
- This project is analysis-only. It does not sign transactions or execute trades.
- A successful mint lookup is not a full historical investigation. Mint creation, first buyers, funding relationships, and historical wallet analysis require indexed transaction data and are planned for later phases.

## Current scope

Phase 1 is a foundation only. It does not yet implement autonomous AI, insider attribution, wallet clustering, liquidity manipulation detection, or historical token birth reconstruction.

"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type Health = { success: boolean; network: string; rpc: string; slot?: number; error?: string };
type Buyer = { wallet: string; amount: string; timestamp: string | null; slot: number; signature: string; confidence: string };
type Holder = { address: string; owner: string; amount: string; uiAmountString: string; explorer: string };
type Market = { available: boolean; priceUsd: number | null; marketCapUsd: number | null; liquidityUsd: number | null; volume24hUsd: number | null; priceChange24hPercent: number | null; buys24h: number | null; sells24h: number | null; pairUrl: string | null; dexId: string | null; note: string };
type Investigation = {
  mint: string; accountOwner: string; supply: string; decimals: number; lamports: number; checkedAt: string; explorer: string;
  authorities: { mint: string | null; freeze: string | null };
  tokenBirth: { status: string; signature: string | null; slot: number | null; timestamp: string | null; feePayer: string | null; scannedSignatures: number; evidence: string | null };
  distribution: { top10Percent: number | null; top20Percent: number | null; holders: Holder[]; dataSource: string; note: string };
  firstBuyers: { buyers: Buyer[]; scannedTransactions: number; note: string };
  market: Market;
  analyst: { title: string; summary: string[]; limitations: string[] };
};

const shorten = (value: string | null | undefined) => value ? `${value.slice(0, 6)}…${value.slice(-5)}` : "Unavailable";
const formatTime = (value: string | null) => value ? new Date(value).toLocaleString() : "Unavailable";

export default function Home() {
  const [health, setHealth] = useState<Health | null>(null);
  const [mint, setMint] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Investigation | null>(null);
  const [error, setError] = useState("");

  useEffect(() => { void fetch("/api/health").then((response) => response.json()).then(setHealth).catch(() => setHealth({ success: false, network: "Solana Mainnet", rpc: "disconnected" })); }, []);

  async function investigate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError(""); setResult(null);
    try {
      const response = await fetch("/api/token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mint }) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Investigation failed");
      setResult(data.investigation);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong"); }
    finally { setLoading(false); }
  }

  const modules = [
    ["01", "Token Birth Intelligence", result ? "LIVE" : "ACTIVE"], ["02", "First Buyers", result ? "LIVE" : "ACTIVE"], ["03", "Wallet Intelligence", result ? "HOLDERS" : "ACTIVE"],
    ["04", "Wallet Connectivity", "EVIDENCE REQUIRED"], ["05", "Funding Source Tracing", "NEXT PHASE"], ["06", "Insider Detection", "NEXT PHASE"], ["07", "Developer History", "NEXT PHASE"],
    ["08", "Token Distribution", result ? "LIVE" : "ACTIVE"], ["09", "Distribution Anomalies", result ? "SCREENING" : "ACTIVE"], ["10", "Liquidity Intelligence", "NEXT PHASE"], ["11", "Narrative Intelligence", "NEXT PHASE"], ["12", "CEX / DEX Mapping", "NEXT PHASE"], ["13", "Autonomous AI Analyst", "NEXT PHASE"],
  ];

  return <main className="dashboard">
    <aside className="sidebar"><div className="brand"><div className="brand-icon">OI</div><div><h2>ONCHAIN</h2><span>INTELLIGENCE</span></div></div>
      <div className="nav-label">INTELLIGENCE</div><nav>{[["#overview", "◈", "Command Center"], ["#scanner", "⌕", "Token Scanner"], ["#investigation", "◎", "Token Investigation"], ["#distribution", "▤", "Distribution"], ["#modules", "⌘", "Investigation Pipeline"]].map(([href, icon, label]) => <a className="nav-item" href={href} key={href}><span>{icon}</span>{label}</a>)}</nav>
      <div className="sidebar-bottom"><div className="system-label">SYSTEM STATUS</div><div className="system-status"><span className={health?.success ? "dot" : "dot offline"} />{health?.success ? "RPC CONNECTED" : "RPC OFFLINE"}</div><span className="version">VERSION 0.2.0 · PHASE 2</span></div>
    </aside>
    <section className="main-content" id="overview"><header className="topbar"><div><div className="eyebrow">SOLANA / INTELLIGENCE TERMINAL</div><h1>Command Center</h1></div><div className="top-status"><span className={health?.success ? "dot" : "dot offline"} />{health?.success ? "MAINNET LIVE" : "CONNECTION PENDING"}</div></header>
      <section className="welcome"><div><div className="eyebrow">ON-CHAIN INVESTIGATION SYSTEM</div><h2>See what the market<br />doesn&apos;t see.</h2><p>Trace token origins, observable early buyers, wallet distribution and suspicious on-chain activity using verifiable Solana data.</p></div><div className="welcome-symbol">◎</div></section>
      <section className="stats-grid"><article className="stat-card"><span>NETWORK</span><strong>SOLANA</strong><small>Mainnet Beta</small></article><article className="stat-card"><span>RPC STATUS</span><strong className={health?.success ? "green" : "red"}>{health?.success ? "CONNECTED" : "OFFLINE"}</strong><small>Live connection check</small></article><article className="stat-card"><span>CURRENT SLOT</span><strong>{health?.slot?.toLocaleString() ?? "—"}</strong><small>Confirmed slot</small></article><article className="stat-card"><span>TRADING ENGINE</span><strong>DISABLED</strong><small>Analysis only</small></article></section>
      <section className="panel" id="scanner"><div className="panel-heading"><div><div className="eyebrow">INVESTIGATION MODULE 01–03</div><h2>Token Investigation</h2><p>Enter a Solana token mint address to begin a bounded historical investigation.</p></div><span className="module-tag">LIVE DATA</span></div><form onSubmit={investigate} className="search-form"><input value={mint} onChange={(event) => setMint(event.target.value)} placeholder="Paste Solana token mint address..." spellCheck={false} autoComplete="off" /><button type="submit" disabled={loading || !mint.trim()}>{loading ? "ANALYZING..." : "INVESTIGATE →"}</button></form>{error && <div className="error-box">{error}</div>}
        {result && <div className="result-box" id="investigation"><div className="result-header"><div><div className="eyebrow">MINT ACCOUNT VERIFIED</div><h3>Investigation Result</h3></div><span className="module-tag">EVIDENCE FOUND</span></div><div className="result-row"><span>Mint address</span><code>{result.mint}</code></div><div className="result-row"><span>Supply / decimals</span><strong>{result.supply} / {result.decimals}</strong></div><div className="result-row"><span>Mint authority</span><code>{shorten(result.authorities.mint)}</code></div><div className="result-row"><span>Freeze authority</span><code>{shorten(result.authorities.freeze)}</code></div><div className="result-row"><span>Earliest discoverable activity</span><strong>{formatTime(result.tokenBirth.timestamp)}</strong></div><div className="result-row"><span>Fee payer candidate</span><code>{shorten(result.tokenBirth.feePayer)}</code></div><div className="result-row"><span>Historical scan</span><strong>{result.tokenBirth.scannedSignatures.toLocaleString()} signatures · {result.firstBuyers.scannedTransactions} transactions</strong></div><a href={result.explorer} target="_blank" rel="noreferrer" className="explorer-link">OPEN IN SOLANA EXPLORER ↗</a></div>}
      </section>
      {result && <><section className="panel evidence-grid" id="distribution"><div><div className="eyebrow">MODULE 02 · FIRST BUYERS</div><h2>Earliest Observable Buyers</h2><p>{result.firstBuyers.note}</p>{result.firstBuyers.buyers.length ? <div className="table-list">{result.firstBuyers.buyers.slice(0, 8).map((buyer) => <div className="table-row" key={buyer.wallet}><code>{shorten(buyer.wallet)}</code><span>{buyer.amount}</span><small>{formatTime(buyer.timestamp)}</small><a href={`https://solscan.io/tx/${buyer.signature}`} target="_blank" rel="noreferrer">TX ↗</a></div>)}</div> : <div className="empty-state">No positive token-balance changes found in the bounded scan.</div>}</div><div><div className="eyebrow">MODULE 08–09 · DISTRIBUTION</div><h2>Supply Concentration</h2><p>Current largest accounts from Solana RPC. No wallet labels are inferred.</p><div className="concentration"><strong>{result.distribution.top10Percent ?? "—"}%</strong><span>Top 10 accounts</span></div><div className="concentration"><strong>{result.distribution.top20Percent ?? "—"}%</strong><span>Top 20 accounts</span></div><div className="table-list">{result.distribution.holders.slice(0, 8).map((holder, index) => <div className="table-row" key={holder.address}><span>#{index + 1}</span><code>{shorten(holder.owner)}</code><strong>{holder.uiAmountString}</strong><a href={holder.explorer} target="_blank" rel="noreferrer">WALLET ↗</a></div>)}</div></div></section></>}
      {result && <section className="panel report-panel"><div className="panel-heading"><div><div className="eyebrow">AUTONOMOUS ANALYST · EVIDENCE REPORT</div><h2>{result.analyst.title}</h2><p>Facts are generated from returned provider data; unavailable values are not estimated.</p></div><span className="module-tag">{result.market.available ? "MARKET DATA" : "PARTIAL DATA"}</span></div><div className="market-grid"><div><span>PRICE</span><strong>{result.market.priceUsd !== null ? `$${result.market.priceUsd}` : "—"}</strong></div><div><span>MARKET CAP</span><strong>{result.market.marketCapUsd !== null ? `$${Math.round(result.market.marketCapUsd).toLocaleString()}` : "—"}</strong></div><div><span>LIQUIDITY</span><strong>{result.market.liquidityUsd !== null ? `$${Math.round(result.market.liquidityUsd).toLocaleString()}` : "—"}</strong></div><div><span>24H VOLUME</span><strong>{result.market.volume24hUsd !== null ? `$${Math.round(result.market.volume24hUsd).toLocaleString()}` : "—"}</strong></div><div><span>24H CHANGE</span><strong>{result.market.priceChange24hPercent !== null ? `${result.market.priceChange24hPercent}%` : "—"}</strong></div><div><span>BUY / SELL TXNS</span><strong>{result.market.buys24h !== null && result.market.sells24h !== null ? `${result.market.buys24h} / ${result.market.sells24h}` : "—"}</strong></div></div><div className="report-copy">{result.analyst.summary.map((line) => <p key={line}>• {line}</p>)}</div><div className="report-limitations"><strong>Evidence boundaries</strong>{result.analyst.limitations.map((line) => <span key={line}>{line}</span>)}</div>{result.market.pairUrl && <a href={result.market.pairUrl} target="_blank" rel="noreferrer" className="explorer-link">OPEN INDEXED DEX PAIR ↗</a>}</section>}
      <section className="panel" id="modules"><div className="panel-heading"><div><div className="eyebrow">INVESTIGATION PIPELINE</div><h2>Intelligence Modules</h2><p>Live modules are backed by Solana RPC; later modules will activate only when evidence providers are configured.</p></div></div><div className="modules-grid">{modules.map(([number, name, status]) => <div className="module-card" key={number}><span className="module-number">{number}</span><div><strong>{name}</strong><small>{status}</small></div><span className="module-arrow">↗</span></div>)}</div></section><footer>ONCHAIN INTELLIGENCE · SOLANA FIRST · BUILDING THE TRUTH LAYER</footer>
    </section>
  </main>;
}

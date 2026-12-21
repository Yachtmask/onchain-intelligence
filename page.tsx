"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type Health = {
  success: boolean;
  network: string;
  rpc: string;
  slot?: number;
  error?: string;
};

type Investigation = {
  mint: string;
  accountOwner: string;
  supply: string;
  decimals: number;
  lamports: number;
  checkedAt: string;
  explorer: string;
  historicalAnalysis: string;
};

export default function Home() {
  const [health, setHealth] = useState<Health | null>(null);
  const [mint, setMint] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Investigation | null>(null);
  const [error, setError] = useState("");

  async function checkConnection() {
    try {
      const response = await fetch("/api/health");
      const data = await response.json();
      setHealth(data);
    } catch {
      setHealth({
        success: false,
        network: "Solana Mainnet",
        rpc: "disconnected",
      });
    }
  }

  useEffect(() => {
    void checkConnection();
  }, []);

  async function investigate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mint }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Investigation failed");
      }

      setResult(data.investigation);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">OI</div>
          <div>
            <h2>ONCHAIN</h2>
            <span>INTELLIGENCE</span>
          </div>
        </div>

        <div className="nav-label">INTELLIGENCE</div>
        <nav>
          <a className="nav-item active" href="#overview"><span>◈</span> Command Center</a>
          <a className="nav-item" href="#scanner"><span>⌕</span> Token Scanner</a>
          <a className="nav-item" href="#investigation"><span>◎</span> Token Investigation</a>
          <a className="nav-item" href="#modules"><span>◇</span> Wallet Intelligence</a>
          <a className="nav-item" href="#modules"><span>⌘</span> Insider Detection</a>
          <a className="nav-item" href="#modules"><span>▤</span> Distribution</a>
          <a className="nav-item" href="#modules"><span>◉</span> Liquidity Intelligence</a>
          <a className="nav-item" href="#modules"><span>✳</span> Narrative Tracker</a>
          <a className="nav-item" href="#modules"><span>⇄</span> Exchange Map</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="system-label">SYSTEM STATUS</div>
          <div className="system-status">
            <span className={health?.success ? "dot" : "dot offline"} />
            {health?.success ? "RPC CONNECTED" : "RPC OFFLINE"}
          </div>
          <span className="version">VERSION 0.1.0 · PHASE 1</span>
        </div>
      </aside>

      <section className="main-content" id="overview">
        <header className="topbar">
          <div>
            <div className="eyebrow">SOLANA / INTELLIGENCE TERMINAL</div>
            <h1>Command Center</h1>
          </div>
          <div className="top-status">
            <span className={health?.success ? "dot" : "dot offline"} />
            {health?.success ? "MAINNET LIVE" : "CONNECTION PENDING"}
          </div>
        </header>

        <section className="welcome">
          <div>
            <div className="eyebrow">ON-CHAIN INVESTIGATION SYSTEM</div>
            <h2>See what the market<br />doesn&apos;t see.</h2>
            <p>
              Investigate token origins, wallet relationships,
              liquidity movements and suspicious on-chain activity.
            </p>
          </div>
          <div className="welcome-symbol">◎</div>
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <span>NETWORK</span><strong>SOLANA</strong><small>Mainnet Beta</small>
          </article>
          <article className="stat-card">
            <span>RPC STATUS</span>
            <strong className={health?.success ? "green" : "red"}>
              {health?.success ? "CONNECTED" : "OFFLINE"}
            </strong>
            <small>Live connection check</small>
          </article>
          <article className="stat-card">
            <span>CURRENT SLOT</span>
            <strong>{health?.slot?.toLocaleString() ?? "—"}</strong>
            <small>Confirmed slot</small>
          </article>
          <article className="stat-card">
            <span>TRADING ENGINE</span><strong>DISABLED</strong><small>Analysis only</small>
          </article>
        </section>

        <section className="panel" id="scanner">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">INVESTIGATION MODULE 01</div>
              <h2>Token Investigation</h2>
              <p>Enter a Solana token mint address to begin.</p>
            </div>
            <span className="module-tag">ACTIVE</span>
          </div>

          <form onSubmit={investigate} className="search-form">
            <input
              value={mint}
              onChange={(event) => setMint(event.target.value)}
              placeholder="Paste Solana token mint address..."
              spellCheck={false}
              autoComplete="off"
            />
            <button type="submit" disabled={loading || !mint.trim()}>
              {loading ? "ANALYZING..." : "INVESTIGATE →"}
            </button>
          </form>

          {error && <div className="error-box">{error}</div>}

          {result && (
            <div className="result-box" id="investigation">
              <div className="result-header">
                <div>
                  <div className="eyebrow">MINT ACCOUNT VERIFIED</div>
                  <h3>Investigation Result</h3>
                </div>
                <span className="module-tag">FOUND</span>
              </div>
              <div className="result-row"><span>Mint address</span><code>{result.mint}</code></div>
              <div className="result-row"><span>Account owner program</span><code>{result.accountOwner}</code></div>
              <div className="result-row"><span>Total token supply</span><strong>{result.supply}</strong></div>
              <div className="result-row"><span>Decimals</span><strong>{result.decimals}</strong></div>
              <div className="result-row"><span>Account lamports</span><strong>{result.lamports.toLocaleString()}</strong></div>
              <div className="result-row"><span>Historical analysis</span><strong>{result.historicalAnalysis}</strong></div>
              <a href={result.explorer} target="_blank" rel="noreferrer" className="explorer-link">
                OPEN IN SOLANA EXPLORER ↗
              </a>
            </div>
          )}
        </section>

        <section className="panel" id="modules">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">INVESTIGATION PIPELINE</div>
              <h2>Intelligence Modules</h2>
              <p>Planned systems and implementation status.</p>
            </div>
          </div>
          <div className="modules-grid">
            {[
              ["01", "Token Birth Intelligence", "FOUNDATION"],
              ["02", "First Buyers", "UPCOMING"],
              ["03", "Wallet Intelligence", "UPCOMING"],
              ["04", "Wallet Connectivity", "UPCOMING"],
              ["05", "Funding Source Tracing", "UPCOMING"],
              ["06", "Insider Detection", "UPCOMING"],
              ["07", "Developer History", "UPCOMING"],
              ["08", "Token Distribution", "UPCOMING"],
              ["09", "Distribution Anomalies", "UPCOMING"],
              ["10", "Liquidity Intelligence", "UPCOMING"],
              ["11", "Narrative Intelligence", "UPCOMING"],
              ["12", "CEX / DEX Mapping", "UPCOMING"],
              ["13", "Autonomous AI Analyst", "UPCOMING"],
            ].map(([number, name, status]) => (
              <div className="module-card" key={number}>
                <span className="module-number">{number}</span>
                <div><strong>{name}</strong><small>{status}</small></div>
                <span className="module-arrow">↗</span>
              </div>
            ))}
          </div>
        </section>

        <footer>ONCHAIN INTELLIGENCE · SOLANA FIRST · BUILDING THE TRUTH LAYER</footer>
      </section>
    </main>
  );
}

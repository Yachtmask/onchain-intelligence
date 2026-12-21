export type MarketSnapshot = {
  available: boolean;
  source: "DexScreener" | "unavailable";
  priceUsd: number | null;
  marketCapUsd: number | null;
  fdvUsd: number | null;
  liquidityUsd: number | null;
  volume24hUsd: number | null;
  priceChange24hPercent: number | null;
  buys24h: number | null;
  sells24h: number | null;
  pairAddress: string | null;
  dexId: string | null;
  pairUrl: string | null;
  quoteSymbol: string | null;
  note: string;
};

type DexPair = {
  chainId?: string;
  dexId?: string;
  url?: string;
  pairAddress?: string;
  priceUsd?: string;
  fdv?: number;
  marketCap?: number;
  liquidity?: { usd?: number };
  volume?: { h24?: number };
  priceChange?: { h24?: number };
  txns?: { h24?: { buys?: number; sells?: number } };
  baseToken?: { address?: string; symbol?: string };
  quoteToken?: { symbol?: string };
};

function numberOrNull(value: unknown): number | null {
  const result = typeof value === "number" ? value : Number(value);
  return Number.isFinite(result) ? result : null;
}

export async function getMarketSnapshot(mint: string): Promise<MarketSnapshot> {
  try {
    const response = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${mint}`, {
      headers: { accept: "application/json" },
      next: { revalidate: 60 },
    });
    if (!response.ok) throw new Error(`DexScreener HTTP ${response.status}`);
    const body = (await response.json()) as { pairs?: DexPair[] };
    const pairs = (body.pairs ?? [])
      .filter((pair) => pair.baseToken?.address?.toLowerCase() === mint.toLowerCase())
      .sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0));
    const pair = pairs[0];
    if (!pair) throw new Error("No indexed DEX pair found");
    return {
      available: true,
      source: "DexScreener",
      priceUsd: numberOrNull(pair.priceUsd),
      marketCapUsd: numberOrNull(pair.marketCap),
      fdvUsd: numberOrNull(pair.fdv),
      liquidityUsd: numberOrNull(pair.liquidity?.usd),
      volume24hUsd: numberOrNull(pair.volume?.h24),
      priceChange24hPercent: numberOrNull(pair.priceChange?.h24),
      buys24h: numberOrNull(pair.txns?.h24?.buys),
      sells24h: numberOrNull(pair.txns?.h24?.sells),
      pairAddress: pair.pairAddress ?? null,
      dexId: pair.dexId ?? null,
      pairUrl: pair.url ?? null,
      quoteSymbol: pair.quoteToken?.symbol ?? null,
      note: "Market values are indexed pair data and may differ across venues.",
    };
  } catch (error) {
    return {
      available: false,
      source: "unavailable",
      priceUsd: null,
      marketCapUsd: null,
      fdvUsd: null,
      liquidityUsd: null,
      volume24hUsd: null,
      priceChange24hPercent: null,
      buys24h: null,
      sells24h: null,
      pairAddress: null,
      dexId: null,
      pairUrl: null,
      quoteSymbol: null,
      note: error instanceof Error ? error.message : "Market data unavailable.",
    };
  }
}

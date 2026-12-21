import { solanaRpc } from "@/lib/solana";
import { getMarketSnapshot } from "@/lib/market";

type ParsedAccountInfo = {
  value: {
    owner: string;
    executable: boolean;
    lamports: number;
    data: {
      program: string;
      parsed?: {
        info?: {
          decimals?: number;
          supply?: string;
          mintAuthority?: string | null;
          freezeAuthority?: string | null;
        };
        type?: string;
      };
    };
  } | null;
};

type SignatureInfo = {
  signature: string;
  slot: number;
  blockTime: number | null;
  err: unknown;
};

type TokenAccountsResult = {
  value: Array<{
    address: string;
    amount: string;
    decimals: number;
    uiAmountString: string;
  }>;
};

type ParsedTokenAccount = {
  pubkey: string;
  account: {
    data: {
      parsed?: {
        info?: { owner?: string; tokenAmount?: { amount?: string; uiAmountString?: string } };
      };
    };
  };
};

type ParsedTokenAccountsResult = { value: ParsedTokenAccount[] };

type Transaction = {
  blockTime: number | null;
  slot: number;
  meta?: {
    err: unknown;
    postTokenBalances?: Array<{
      accountIndex: number;
      owner?: string;
      mint: string;
      uiTokenAmount: { amount: string; decimals: number; uiAmountString: string };
    }>;
    preTokenBalances?: Array<{
      accountIndex: number;
      owner?: string;
      mint: string;
      uiTokenAmount: { amount: string; decimals: number; uiAmountString: string };
    }>;
  } | null;
  transaction?: {
    message?: {
      accountKeys?: Array<{ pubkey: string; signer?: boolean; writable?: boolean }>;
    };
  };
};

type Buyer = {
  wallet: string;
  amount: string;
  timestamp: string | null;
  slot: number;
  signature: string;
  confidence: "high" | "medium";
};

function isoTime(blockTime: number | null | undefined): string | null {
  return typeof blockTime === "number" ? new Date(blockTime * 1000).toISOString() : null;
}

function safeNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function investigateToken(mint: string) {
  const [mintAccount, supply, market] = await Promise.all([
    solanaRpc<ParsedAccountInfo>("getAccountInfo", [
      mint,
      { encoding: "jsonParsed", commitment: "confirmed" },
    ]),
    solanaRpc<{ value: { amount: string; decimals: number; uiAmountString: string } }>(
      "getTokenSupply",
      [mint, { commitment: "confirmed" }],
    ),
    getMarketSnapshot(mint),
  ]);

  if (!mintAccount.value) return null;
  const parsedInfo = mintAccount.value.data.parsed?.info ?? {};
  let signatures: SignatureInfo[] = [];
  try {
    signatures = await solanaRpc<SignatureInfo[]>("getSignaturesForAddress", [
      mint,
      { limit: 100, commitment: "confirmed" },
    ]);
  } catch {
    signatures = [];
  }
  const usableSignatures = signatures.filter((item) => !item.err).reverse();
  const earliest = usableSignatures[0] ?? null;

  let creationTransaction: Transaction | null = null;
  if (earliest) {
    creationTransaction = await solanaRpc<Transaction | null>("getTransaction", [
      earliest.signature,
      { encoding: "jsonParsed", commitment: "confirmed", maxSupportedTransactionVersion: 1 },
    ]);
  }

  let holdersResult: TokenAccountsResult = { value: [] };
  try {
    holdersResult = await solanaRpc<TokenAccountsResult>("getTokenLargestAccounts", [
      mint,
      { commitment: "confirmed" },
    ]);
  } catch {
    holdersResult = { value: [] };
  }
  const holders = holdersResult.value.slice(0, 20).map((account) => ({
    address: account.address,
    amount: account.amount,
    uiAmountString: account.uiAmountString,
    decimals: account.decimals,
  }));

  const largestRaw = holders.reduce((total, holder) => total + safeNumber(holder.amount), 0);
  const supplyRaw = safeNumber(supply.value.amount);
  const top10Raw = holders.slice(0, 10).reduce((total, holder) => total + safeNumber(holder.amount), 0);
  const top20Raw = holders.reduce((total, holder) => total + safeNumber(holder.amount), 0);

  let holderOwners: Array<{ address: string; owner: string; amount: string; uiAmountString: string }> = [];
  if (holders.length) {
    let accounts: ParsedTokenAccountsResult = { value: [] };
    try {
      accounts = await solanaRpc<ParsedTokenAccountsResult>("getMultipleAccounts", [
        holders.map((holder) => holder.address),
        { encoding: "jsonParsed", commitment: "confirmed" },
      ]);
    } catch {
      accounts = { value: [] };
    }
    holderOwners = accounts.value.flatMap((account, index) => {
      const owner = account?.account?.data?.parsed?.info?.owner;
      return owner
        ? [{ address: holders[index].address, owner, amount: holders[index].amount, uiAmountString: holders[index].uiAmountString }]
        : [];
    });
  }

  const buyerMap = new Map<string, Buyer>();
  const transactionCandidates = usableSignatures.slice(0, 30);
  const transactionResults = await Promise.allSettled(
    transactionCandidates.map((signature) =>
      solanaRpc<Transaction | null>("getTransaction", [
        signature.signature,
        { encoding: "jsonParsed", commitment: "confirmed", maxSupportedTransactionVersion: 1 },
      ]),
    ),
  );
  for (const [index, transactionResult] of transactionResults.entries()) {
    if (transactionResult.status === "rejected") continue;
    const signature = transactionCandidates[index];
    const transaction = transactionResult.value;
    if (!transaction?.meta?.postTokenBalances) continue;
    const before = new Map(
      (transaction.meta.preTokenBalances ?? [])
        .filter((balance) => balance.mint === mint && balance.owner)
        .map((balance) => [balance.owner as string, balance.uiTokenAmount.amount]),
    );
    for (const balance of transaction.meta.postTokenBalances) {
      if (balance.mint !== mint || !balance.owner) continue;
      const previous = safeNumber(before.get(balance.owner) ?? "0");
      const current = safeNumber(balance.uiTokenAmount.amount);
      if (current <= previous) continue;
      const existing = buyerMap.get(balance.owner);
      const candidate: Buyer = {
        wallet: balance.owner,
        amount: balance.uiTokenAmount.uiAmountString,
        timestamp: isoTime(transaction.blockTime),
        slot: transaction.slot,
        signature: signature.signature,
        confidence: previous === 0 ? "high" : "medium",
      };
      if (!existing || transaction.slot < existing.slot) buyerMap.set(balance.owner, candidate);
    }
  }

  const buyers = [...buyerMap.values()].sort((a, b) => a.slot - b.slot).slice(0, 20);
  const feePayer = creationTransaction?.transaction?.message?.accountKeys?.find((key) => key.signer)?.pubkey ?? null;
  const liquidityToMarketCap = market.liquidityUsd && market.marketCapUsd
    ? Number((market.liquidityUsd / market.marketCapUsd * 100).toFixed(2))
    : null;
  const analystSummary = [
    market.available && market.liquidityUsd !== null && market.marketCapUsd !== null
      ? `Indexed market data shows $${Math.round(market.liquidityUsd).toLocaleString()} liquidity against a $${Math.round(market.marketCapUsd).toLocaleString()} market cap (${liquidityToMarketCap}% liquidity-to-market-cap).`
      : "Market structure is unavailable until an indexed DEX pair is found.",
    market.available && market.buys24h !== null && market.sells24h !== null
      ? `The leading pair reports ${market.buys24h.toLocaleString()} buys and ${market.sells24h.toLocaleString()} sells over 24 hours; this is pair activity, not a unique-wallet count.`
      : "Unique buyer counts and wallet-level flow classification require indexed transaction data.",
    buyers.length
      ? `${buyers.length} earliest observable positive token-balance changes were found in the bounded mint scan.`
      : "No buyer activity was verified in the bounded scan.",
    holderOwners.length
      ? "Holder ownership was resolved for the returned largest token accounts. Pool and program classification still requires provider labels."
      : "Holder ownership and concentration are unavailable for this request; no concentration claim is made.",
  ];

  return {
    mint,
    accountOwner: mintAccount.value.owner,
    executable: mintAccount.value.executable,
    lamports: mintAccount.value.lamports,
    supply: supply.value.uiAmountString,
    rawSupply: supply.value.amount,
    decimals: supply.value.decimals,
    authorities: {
      mint: parsedInfo.mintAuthority ?? null,
      freeze: parsedInfo.freezeAuthority ?? null,
    },
    tokenBirth: {
      status: earliest ? "earliest discoverable transaction" : "unavailable",
      signature: earliest?.signature ?? null,
      slot: earliest?.slot ?? null,
      timestamp: isoTime(earliest?.blockTime),
      feePayer,
      scannedSignatures: signatures.length,
      evidence: earliest ? "Derived from getSignaturesForAddress and getTransaction on the mint address." : null,
    },
    distribution: {
      top10Percent: supplyRaw > 0 && holders.length > 0 ? Number(((top10Raw / supplyRaw) * 100).toFixed(2)) : null,
      top20Percent: supplyRaw > 0 && holders.length > 0 ? Number(((top20Raw / supplyRaw) * 100).toFixed(2)) : null,
      holders: holderOwners.map((holder) => ({ ...holder, explorer: `https://explorer.solana.com/address/${holder.owner}` })),
      dataSource: "Solana getTokenLargestAccounts + getMultipleAccounts",
      note: largestRaw === 0 ? "Holder balances unavailable." : "Percentages are based on raw token amounts returned by Solana RPC.",
    },
    firstBuyers: {
      buyers,
      scannedTransactions: transactionCandidates.length,
      note: buyers.length ? "Earliest observable positive token-balance changes in bounded mint history; AMM and program accounts may require provider labels for classification." : "No observable buyer balance changes found in the scanned history.",
    },
    market,
    analyst: {
      title: "Evidence-backed token intelligence",
      summary: analystSummary,
      limitations: [
        "This report does not infer insider relationships from timing alone.",
        "USD flow, realized PnL, unique-wallet counts, and funding graphs require indexed wallet and swap history.",
      ],
    },
  };
}

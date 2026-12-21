const HELIUS_API_KEY = process.env.HELIUS_API_KEY;

const RPC_URL =
  process.env.SOLANA_RPC_URL ||
  (HELIUS_API_KEY
    ? `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`
    : "https://api.mainnet-beta.solana.com");

export async function solanaRpc<T>(
  method: string,
  params: unknown[] = [],
): Promise<T> {
  const response = await fetch(RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: "onchain-intelligence",
      method,
      params,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Solana RPC HTTP error: ${response.status}`);
  }

  const result = await response.json();

  if (result.error) {
    throw new Error(result.error.message || "Solana RPC request failed");
  }

  return result.result as T;
}

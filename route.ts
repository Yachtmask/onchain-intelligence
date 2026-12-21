import { NextRequest, NextResponse } from "next/server";
import { solanaRpc } from "@/lib/solana";

export const dynamic = "force-dynamic";

type AccountResult = {
  value: {
    owner: string;
    executable: boolean;
    lamports: number;
  } | null;
};

type SupplyResult = {
  value: {
    amount: string;
    decimals: number;
    uiAmountString: string;
  };
};

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const mint =
      typeof body === "object" && body !== null && "mint" in body &&
      typeof body.mint === "string"
        ? body.mint.trim()
        : "";

    const validAddress = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(mint);

    if (!validAddress) {
      return NextResponse.json(
        { success: false, error: "Invalid Solana mint address." },
        { status: 400 },
      );
    }

    const [account, supply] = await Promise.all([
      solanaRpc<AccountResult>("getAccountInfo", [
        mint,
        { encoding: "base64", commitment: "confirmed" },
      ]),
      solanaRpc<SupplyResult>("getTokenSupply", [
        mint,
        { commitment: "confirmed" },
      ]),
    ]);

    if (!account.value) {
      return NextResponse.json(
        { success: false, error: "Mint account not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      investigation: {
        mint,
        network: "Solana Mainnet",
        accountOwner: account.value.owner,
        executable: account.value.executable,
        lamports: account.value.lamports,
        supply: supply.value.uiAmountString,
        rawSupply: supply.value.amount,
        decimals: supply.value.decimals,
        checkedAt: new Date().toISOString(),
        explorer: `https://explorer.solana.com/address/${mint}`,
        historicalAnalysis: "Not yet implemented",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Token investigation failed.",
      },
      { status: 502 },
    );
  }
}

import { NextResponse } from "next/server";
import { solanaRpc } from "@/lib/solana";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const slot = await solanaRpc<number>("getSlot", [
      { commitment: "confirmed" },
    ]);

    return NextResponse.json({
      success: true,
      application: "ONCHAIN INTELLIGENCE",
      network: "Solana Mainnet",
      rpc: "connected",
      slot,
      checkedAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        application: "ONCHAIN INTELLIGENCE",
        network: "Solana Mainnet",
        rpc: "disconnected",
        error: error instanceof Error ? error.message : "Unknown connection error",
      },
      { status: 503 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { investigateToken } from "@/lib/intelligence";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const mint =
      typeof body === "object" && body !== null && "mint" in body &&
      typeof body.mint === "string"
        ? body.mint.trim()
        : "";

    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(mint)) {
      return NextResponse.json(
        { success: false, error: "Invalid Solana mint address." },
        { status: 400 },
      );
    }

    const investigation = await investigateToken(mint);
    if (!investigation) {
      return NextResponse.json(
        { success: false, error: "Mint account not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      investigation: {
        ...investigation,
        checkedAt: new Date().toISOString(),
        explorer: `https://explorer.solana.com/address/${mint}`,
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

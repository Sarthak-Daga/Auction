
import { NextResponse } from "next/server";
import type { AuctionState } from "@/lib/types";
import {
  getAuctionState,
  publishAuctionState,
} from "@/lib/server/auction-sync";

export const runtime = "nodejs";

export async function GET() {
  const state = getAuctionState();

  return NextResponse.json({ state });
}

export async function POST(request: Request) {
  try {
    const state = (await request.json()) as AuctionState;

    // Basic validation of the incoming state.
    if (
      !state ||
      !Array.isArray(state.players) ||
      !Array.isArray(state.teams)
    ) {
      return NextResponse.json(
        { error: "Invalid auction state" },
        { status: 400 }
      );
    }

    publishAuctionState(state);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to process auction state" },
      { status: 400 }
    );
  }
}

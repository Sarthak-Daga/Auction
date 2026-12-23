import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Which captain is on the display screen. Kept in server memory.
const store = globalThis as typeof globalThis & { liveCaptain?: string | null };

export async function GET() {
  return NextResponse.json({ slug: store.liveCaptain ?? null });
}

export async function POST(request: Request) {
  const { slug } = await request.json();
  store.liveCaptain = typeof slug === "string" ? slug : null;
  return NextResponse.json({ slug: store.liveCaptain });
}

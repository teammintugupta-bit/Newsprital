import { NextRequest, NextResponse } from "next/server";
import { recordAdClick } from "@/lib/data/ads";

// Fired via navigator.sendBeacon (see AdCreative) when a reader clicks an ad,
// so the Advertisements admin page's click counts reflect real clicks.
export async function POST(request: NextRequest) {
  try {
    const raw = await request.text();
    const body = JSON.parse(raw) as { adId?: number };
    if (!body.adId) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await recordAdClick(body.adId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}

import { NextResponse } from "next/server";
import { incrementSiteVisits, getSiteVisits } from "@/lib/data/metrics";

// Always read fresh — this backs a public live counter, so it must never be
// served from a cached/static response.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const total = await getSiteVisits();
    return NextResponse.json({ ok: true, total });
  } catch {
    return NextResponse.json({ ok: false, total: null }, { status: 200 });
  }
}

// Fired once per browser session (see components/public/visit-tracker.tsx)
// to keep a public, site-wide "total visitors" counter. No cookies/PII are
// read or stored — just an atomic counter increment.
export async function POST() {
  try {
    const total = await incrementSiteVisits();
    return NextResponse.json({ ok: true, total });
  } catch {
    // Never let a tracking failure surface to the visitor.
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}

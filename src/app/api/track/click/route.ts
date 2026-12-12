import { NextRequest, NextResponse } from "next/server";
import { recordExternalClick } from "@/lib/data/metrics";

// Fired when a reader clicks through to a syndicated (external-feed) item,
// so the homepage can surface real "most visited" / "most viral" sections
// instead of a guess. sendBeacon posts as text/plain, so we parse the body
// manually rather than relying on request.json()'s content-type check.
export async function POST(request: NextRequest) {
  try {
    const raw = await request.text();
    const body = JSON.parse(raw) as {
      link?: string;
      title?: string;
      sourceName?: string;
      imageUrl?: string;
    };
    if (!body.link || !body.title) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await recordExternalClick({
      link: body.link,
      title: body.title,
      sourceName: body.sourceName ?? null,
      imageUrl: body.imageUrl ?? null,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}

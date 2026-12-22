import { NextRequest, NextResponse } from "next/server";
import { translateHiToEn } from "@/lib/translate";

// Generic Hindi -> English translate endpoint, kept for any ad-hoc client
// call (e.g. an admin preview tool). Article pages themselves translate
// server-side with a cache — see src/lib/translate.ts.
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { text?: string; isHtml?: boolean } | null;
  const text = body?.text;
  if (!text || !text.trim()) {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }
  if (text.length > 15000) {
    return NextResponse.json({ error: "Text too long" }, { status: 400 });
  }

  try {
    const translated = await translateHiToEn(text, Boolean(body?.isHtml));
    return NextResponse.json({ text: translated });
  } catch (err) {
    console.error("Translate failed", err);
    return NextResponse.json(
      { error: "The translation service didn't respond. Please try again." },
      { status: 502 }
    );
  }
}

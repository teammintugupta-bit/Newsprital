import { NextRequest, NextResponse } from "next/server";

// Reader-facing "translate this to English" endpoint for article content.
// Uses MyMemory (mymemory.translated.net) — a free, open, no-API-key
// translation service — rather than requiring a paid key, per the site
// owner's choice. Honesty note shown back to the admin team, not readers:
// free public translation APIs like this have modest daily volume quotas
// (roughly a few thousand words/day per calling server on the anonymous
// tier) and are not guaranteed uptime/SLA infrastructure. They're fine to
// ship with now; if real traffic exhausts the quota or needs more reliable
// uptime, swap the fetchOne() call below for a paid provider (Google Cloud
// Translate, DeepL, or the same ANTHROPIC_API_KEY already wired up for the
// admin AI style assistant) without changing anything else in this route.

const MYMEMORY_URL = "https://api.mymemory.translated.net/get";
const MAX_CHUNK = 450; // MyMemory's practical per-request length limit

async function translateChunk(text: string): Promise<string> {
  if (!text.trim()) return text;
  const url = `${MYMEMORY_URL}?q=${encodeURIComponent(text)}&langpair=hi|en`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
  const data = (await res.json()) as { responseData?: { translatedText?: string }; responseStatus?: number };
  if (!data.responseData?.translatedText) throw new Error("MyMemory: empty response");
  return data.responseData.translatedText;
}

/** Splits long plain text into MyMemory-sized chunks on sentence/space
 * boundaries so meaning isn't cut mid-word. */
function chunkText(text: string): string[] {
  if (text.length <= MAX_CHUNK) return [text];
  const chunks: string[] = [];
  let rest = text;
  while (rest.length > MAX_CHUNK) {
    let cut = rest.lastIndexOf("।", MAX_CHUNK);
    if (cut < MAX_CHUNK * 0.4) cut = rest.lastIndexOf(" ", MAX_CHUNK);
    if (cut < 1) cut = MAX_CHUNK;
    chunks.push(rest.slice(0, cut + 1));
    rest = rest.slice(cut + 1);
  }
  if (rest) chunks.push(rest);
  return chunks;
}

async function translatePlainText(text: string): Promise<string> {
  const chunks = chunkText(text);
  const translated = await Promise.all(chunks.map(translateChunk));
  return translated.join(" ");
}

/** Translates an HTML string while preserving its tags: splits on tag
 * boundaries, sends only the text runs between tags to the translator, and
 * reassembles. Keeps links, headings, bold/italic etc. intact. */
async function translateHtml(html: string): Promise<string> {
  const parts = html.split(/(<[^>]+>)/g);
  const translatedParts = await Promise.all(
    parts.map(async (part) => {
      if (part.startsWith("<") || !part.trim()) return part;
      try {
        return await translatePlainText(part);
      } catch {
        return part; // fall back to original text for this run rather than failing the whole page
      }
    })
  );
  return translatedParts.join("");
}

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
    const translated = body?.isHtml ? await translateHtml(text) : await translatePlainText(text);
    return NextResponse.json({ text: translated });
  } catch (err) {
    console.error("Translate failed", err);
    return NextResponse.json(
      { error: "अनुवाद सेवा से जवाब नहीं मिला। कृपया पुनः प्रयास करें।", errorEn: "The translation service didn't respond. Please try again." },
      { status: 502 }
    );
  }
}

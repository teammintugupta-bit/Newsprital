// TEMPORARY diagnostic route — not linked from anywhere in the UI, and
// marked noindex so no crawler picks it up. Moved here (out of /api/)
// because robots.txt blanket-disallows /api/, which also blocks fetch
// tools from reading it during debugging.
//
// Fetches the exact same hardcoded, already-public RSS URL our own
// external-news module fetches, using the same headers, so we can see
// what the production server actually receives (status code, whether the
// body is real XML or e.g. a bot-protection challenge page) without
// access to Vercel's function logs. Safe: no user input, no secrets,
// fetches one fixed public feed URL only. Delete once the live
// headline24x7news.com integration is confirmed working.
import { XMLParser } from "fast-xml-parser";

const FEED_URL = "https://headline24x7news.com/feed/";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

export async function GET() {
  try {
    const res = await fetch(FEED_URL, {
      headers: { "User-Agent": UA },
      cache: "no-store",
    });
    const text = await res.text();
    let itemCount: number | string = "n/a";
    let parseError: string | null = null;
    try {
      const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });
      const parsed = parser.parse(text);
      const rawItems = parsed?.rss?.channel?.item;
      itemCount = Array.isArray(rawItems) ? rawItems.length : rawItems ? 1 : 0;
    } catch (e) {
      parseError = e instanceof Error ? e.message : String(e);
    }
    return Response.json(
      {
        status: res.status,
        ok: res.ok,
        contentType: res.headers.get("content-type"),
        bodyLength: text.length,
        bodyStart: text.slice(0, 400),
        parsedItemCount: itemCount,
        parseError,
      },
      { headers: { "X-Robots-Tag": "noindex" } }
    );
  } catch (err) {
    return Response.json(
      { fetchFailed: true, error: err instanceof Error ? err.message : String(err) },
      { status: 500, headers: { "X-Robots-Tag": "noindex" } }
    );
  }
}

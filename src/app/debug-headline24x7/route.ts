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
import { fetchFeed } from "@/lib/external-news";

export async function GET() {
  try {
    const items = await fetchFeed({ url: "https://headline24x7news.com/feed/", sourceName: "Headline24x7" });
    return Response.json(
      {
        itemCount: items.length,
        items: items.map((i) => ({
          title: i.title,
          hasImage: i.imageUrl !== null,
          imageUrl: i.imageUrl,
          pubDate: i.pubDate,
          descriptionPresent: !!i.description,
        })),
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

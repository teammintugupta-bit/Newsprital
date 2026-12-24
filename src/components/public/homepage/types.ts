import type { getLatestArticles } from "@/lib/data/articles";
import type { ExternalNewsItem } from "@/lib/external-news";

/** The exact article shape the homepage already fetches via getLatestArticles
 * — reused here (type-only import, erased at build time) rather than
 * duplicated, so every hero-area layout stays in sync with the real data
 * shape without importing the server-only data module at runtime. */
export type HomeArticle = Awaited<ReturnType<typeof getLatestArticles>>[number];

/** Every hero-area layout receives exactly the same data the current
 * ("Classic Grid") homepage top already fetches — no layout adds its own
 * query. Only the arrangement of this data differs between layouts. */
export type HeroAreaProps = {
  /** Up to 5 of the most recent native articles that have a real photo —
   * always the lead/hero candidate(s), already filtered & ordered. */
  nativeHeroArticles: HomeArticle[];
  /** The full "Latest News" pool (native articles), used for whatever a
   * layout shows beyond the single lead story. */
  latest: HomeArticle[];
  /** True once there's enough live external-feed content to use as a
   * fallback when the native catalog is still empty. */
  useExternalFeed: boolean;
  /** External-feed hero candidates, used only in the native-empty fallback. */
  heroItems: ExternalNewsItem[];
};

export type HomepageLayoutStyle =
  | "classic"
  | "magazine"
  | "visual"
  | "minimal"
  | "split"
  | "ranked"
  | "dense"
  | "video"
  | "zones"
  | "columns"
  | "bulletin";

export const HOMEPAGE_LAYOUT_STYLES: { value: HomepageLayoutStyle; label: string; description: string }[] = [
  { value: "classic", label: "Classic Grid", description: "Hero slider + a plain grid of latest stories (closest to today)." },
  { value: "magazine", label: "Magazine Editorial", description: "One dominant lead story, a \"More Stories\" list beside it, and a row of smaller cards below." },
  { value: "visual", label: "Visual-Heavy Masonry", description: "A dark, image-forward tiled grid — punchier and more scannable." },
  { value: "minimal", label: "Minimal Clean", description: "Mostly whitespace, a text-first headline list — calmer, newspaper-like." },
  { value: "split", label: "Split Spotlight", description: "Two co-equal lead stories side by side, then a row of smaller cards below." },
  { value: "ranked", label: "Ranked List", description: "A numbered \"Top Stories\" countdown with small thumbnails — no big hero image, scans fast." },
  { value: "dense", label: "Dense Digest", description: "A lead story, quick-pick headlines beside it, then a packed wall of small link tiles — fits in the most stories at once." },
  { value: "video", label: "Watch & Read", description: "A video-style lead with a play button, then a scrollable reel of smaller play-button tiles." },
  { value: "zones", label: "Category Zones", description: "The top split into a few category-labelled zones, each with its own small grid — no single dominant photo." },
  { value: "columns", label: "Broadsheet Columns", description: "A ruled, serif, text-first front page — a lead story then headlines flowing through newspaper-style columns." },
  { value: "bulletin", label: "Live Bulletin", description: "A bold lead with a pulsing \"Live\" badge next to a tight, bar-accented Top Headlines rail — urgent and punchy." },
];

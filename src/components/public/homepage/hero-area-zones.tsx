import { ArticleCard } from "@/components/public/article-card";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import type { HeroAreaProps, HomeArticle } from "./types";
import { HeroAreaClassic } from "./hero-area-classic";

/** "Category Zones" — the homepage top split into a handful of
 * category-labelled zones (whichever categories are actually represented in
 * "latest"), each a small grid of its own stories with its own colored
 * accent. No single dominant lead photo — every zone gets equal weight. */
export function HeroAreaZones(props: HeroAreaProps) {
  const { nativeHeroArticles, latest } = props;

  if (nativeHeroArticles.length === 0) return <HeroAreaClassic {...props} />;

  const zones: { name: string; color: string | null; items: HomeArticle[] }[] = [];
  for (const a of latest) {
    const name = a.categoryNameEn ?? "News";
    let zone = zones.find((z) => z.name === name);
    if (!zone) {
      if (zones.length >= 3) continue; // cap at 3 zones
      zone = { name, color: a.categoryColor, items: [] };
      zones.push(zone);
    }
    zone.items.push(a);
  }

  if (zones.length === 0) return <HeroAreaClassic {...props} />;

  return (
    <ScrollReveal>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {zones.map((zone) => (
          <div key={zone.name}>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: zone.color ?? "#B91C1C" }} />
              <h3 className="font-display font-bold text-sm uppercase tracking-wide text-ink-900 dark:text-white">
                {zone.name}
              </h3>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
              {zone.items.slice(0, zones.length === 1 ? 8 : zones.length === 2 ? 5 : 4).map((a) => (
                <ArticleCard key={a.slug} article={a} size="sm" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </ScrollReveal>
  );
}

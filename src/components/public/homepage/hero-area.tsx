import type { HeroAreaProps, HomepageLayoutStyle } from "./types";
import { HeroAreaClassic } from "./hero-area-classic";
import { HeroAreaMagazine } from "./hero-area-magazine";
import { HeroAreaVisual } from "./hero-area-visual";
import { HeroAreaMinimal } from "./hero-area-minimal";
import { HeroAreaSplit } from "./hero-area-split";
import { HeroAreaRanked } from "./hero-area-ranked";
import { HeroAreaDense } from "./hero-area-dense";
import { HeroAreaVideo } from "./hero-area-video";
import { HeroAreaZones } from "./hero-area-zones";
import { HeroAreaColumns } from "./hero-area-columns";
import { HeroAreaBulletin } from "./hero-area-bulletin";

/** Picks which homepage "layout style" renders the hero/latest-news area,
 * based on the value saved from /admin/homepage. Every style receives
 * exactly the same already-fetched data — only its arrangement differs.
 * Everything else on the homepage (More Headlines, Trending, Most Visited,
 * Most Viral, Horoscope, category blocks, Editorials, Newsletter) is
 * unconditional and identical for every style. */
export function HeroArea({ style, ...props }: HeroAreaProps & { style: HomepageLayoutStyle }) {
  switch (style) {
    case "magazine":
      return <HeroAreaMagazine {...props} />;
    case "visual":
      return <HeroAreaVisual {...props} />;
    case "minimal":
      return <HeroAreaMinimal {...props} />;
    case "split":
      return <HeroAreaSplit {...props} />;
    case "ranked":
      return <HeroAreaRanked {...props} />;
    case "dense":
      return <HeroAreaDense {...props} />;
    case "video":
      return <HeroAreaVideo {...props} />;
    case "zones":
      return <HeroAreaZones {...props} />;
    case "columns":
      return <HeroAreaColumns {...props} />;
    case "bulletin":
      return <HeroAreaBulletin {...props} />;
    case "classic":
    default:
      return <HeroAreaClassic {...props} />;
  }
}

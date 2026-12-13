import {
  Landmark,
  TrendingUp,
  Trophy,
  Clapperboard,
  Cpu,
  GraduationCap,
  HeartPulse,
  Sparkles,
  Globe,
  Flag,
  Newspaper,
  type LucideIcon,
} from "lucide-react";

// Maps each category's `icon` column (set in seed.ts) to its lucide-react
// component, so the fallback cover always matches the icon already shown
// elsewhere for that category (nav, admin, etc).
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  landmark: Landmark,
  "trending-up": TrendingUp,
  trophy: Trophy,
  clapperboard: Clapperboard,
  cpu: Cpu,
  "graduation-cap": GraduationCap,
  "heart-pulse": HeartPulse,
  sparkles: Sparkles,
  globe: Globe,
  flag: Flag,
};

/**
 * Every article card, hero slot and listing needs a real supporting visual —
 * never a blank box or plain text. When there's no uploaded/fetched photo,
 * this renders a crisp, brand-colored icon cover instead (vector, so it's
 * always sharp at any size) rather than leaving the slot empty.
 */
export function ImageFallbackCover({
  iconName,
  color,
  className = "absolute inset-0 flex items-center justify-center",
  iconClassName = "w-12 h-12",
}: {
  iconName?: string | null;
  color?: string | null;
  className?: string;
  iconClassName?: string;
}) {
  const Icon = (iconName && CATEGORY_ICONS[iconName]) || Newspaper;
  const c = color ?? "#B91C1C";
  return (
    <div
      className={className}
      style={{ background: `linear-gradient(135deg, ${c}40, ${c}0d)` }}
    >
      <Icon className={iconClassName} style={{ color: c }} strokeWidth={1.5} />
    </div>
  );
}

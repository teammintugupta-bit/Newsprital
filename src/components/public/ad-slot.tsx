import { getActiveAd, type PlacementSlot } from "@/lib/data/ads";
import { AdCreative } from "./ad-creative";

// Renders whatever's configured for a placement slot in Admin →
// Advertisements, or nothing at all if that slot has no active ad — a page
// should never show readers an empty "ad space" box.
export async function AdSlot({ slot, className }: { slot: PlacementSlot; className?: string }) {
  const ad = await getActiveAd(slot);
  if (!ad) return null;

  return (
    <div className={className}>
      <p className="text-[10px] uppercase tracking-wide text-ink-400 mb-1">Advertisement</p>
      {ad.htmlSnippet ? (
        <div dangerouslySetInnerHTML={{ __html: ad.htmlSnippet }} />
      ) : ad.imageUrl && ad.linkUrl ? (
        <AdCreative adId={ad.id} linkUrl={ad.linkUrl} imageUrl={ad.imageUrl} name={ad.name} />
      ) : null}
    </div>
  );
}

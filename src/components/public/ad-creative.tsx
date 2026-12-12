"use client";

// Thin client wrapper so clicking the ad can fire a tracking beacon — mirrors
// TrackedExternalLink's pattern (sendBeacon, never blocks navigation).
export function AdCreative({
  adId,
  linkUrl,
  imageUrl,
  name,
  className,
}: {
  adId: number;
  linkUrl: string;
  imageUrl: string;
  name: string;
  className?: string;
}) {
  function handleClick() {
    try {
      const payload = JSON.stringify({ adId });
      navigator.sendBeacon?.("/api/ads/click", new Blob([payload], { type: "text/plain" }));
    } catch {
      // best-effort only — never block the click
    }
  }

  return (
    <a
      href={linkUrl}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={handleClick}
      className={className}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- external ad creative URL, not a local/optimizable asset */}
      <img src={imageUrl} alt={name} className="w-full h-auto rounded-lg" />
    </a>
  );
}

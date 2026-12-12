"use client";

type Props = {
  href: string;
  title: string;
  sourceName?: string | null;
  imageUrl?: string | null;
  className?: string;
  children: React.ReactNode;
};

/** A plain outbound `<a>` that also fires a fire-and-forget click beacon,
 * so the homepage's "most visited" / "most viral" sections reflect real
 * reader clicks on the syndicated external feed instead of a guess. Never
 * blocks or delays navigation — the link behaves exactly as a normal `<a>`. */
export function TrackedExternalLink({ href, title, sourceName, imageUrl, className, children }: Props) {
  function handleClick() {
    try {
      const payload = JSON.stringify({ link: href, title, sourceName, imageUrl });
      navigator.sendBeacon?.("/api/track/click", new Blob([payload], { type: "text/plain" }));
    } catch {
      // best-effort only — never block the click
    }
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      onClick={handleClick}
      className={className}
    >
      {children}
    </a>
  );
}

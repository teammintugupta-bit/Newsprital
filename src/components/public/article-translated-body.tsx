"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useSiteLocale } from "@/lib/hooks/use-site-locale";

/**
 * Renders an article's title, excerpt and content, swapping to a live
 * English translation when the reader's site-wide language choice is
 * English. The Hindi original (passed in as props, already rendered by the
 * server) is always the first thing shown — translation is fetched and
 * swapped in client-side, so search engines and first paint still see the
 * real Hindi article.
 *
 * Translated on demand per the site owner's choice, not cached: every time
 * a reader switches to English (or loads the page with English already
 * selected) this calls /api/translate again rather than reusing an earlier
 * result.
 */
export function ArticleTranslatedBody({
  title,
  excerpt,
  contentHtml,
  middle,
}: {
  title: string;
  excerpt: string | null;
  contentHtml: string;
  /** Rendered between the excerpt and the content — e.g. the byline/meta
   * row and featured image, which don't need translation but must stay in
   * their original reading-order position. */
  middle?: React.ReactNode;
}) {
  const [locale] = useSiteLocale();
  const [translated, setTranslated] = useState<{ title: string; excerpt: string | null; contentHtml: string } | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Nothing to fetch when showing Hindi — `showing` below already ignores
    // `translated` whenever locale isn't "en", so there's no need to reset
    // state here too.
    if (locale !== "en") return;
    let cancelled = false;
    async function run() {
      setLoading(true);
      setFailed(false);
      try {
        const translateOne = async (text: string, isHtml: boolean) => {
          if (!text.trim()) return text;
          const res = await fetch("/api/translate", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ text, isHtml }),
          });
          if (!res.ok) throw new Error("translate failed");
          const data = await res.json();
          return data.text as string;
        };
        const [tTitle, tExcerpt, tContent] = await Promise.all([
          translateOne(title, false),
          excerpt ? translateOne(excerpt, false) : Promise.resolve(null),
          translateOne(contentHtml, true),
        ]);
        if (!cancelled) setTranslated({ title: tTitle, excerpt: tExcerpt, contentHtml: tContent });
      } catch {
        if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const showing = locale === "en" && translated ? translated : { title, excerpt, contentHtml };

  return (
    <>
      {locale === "en" && loading && (
        <div className="flex items-center gap-2 text-sm text-ink-400 mb-3">
          <Loader2 className="w-4 h-4 animate-spin" /> Translating to English…
        </div>
      )}
      {locale === "en" && failed && !loading && (
        <div className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
          Couldn&apos;t translate this article right now — showing the original Hindi below.
        </div>
      )}

      <h1 className="font-display font-extrabold text-3xl md:text-4xl leading-tight text-ink-900 dark:text-white mb-4">
        {showing.title}
      </h1>

      {showing.excerpt && (
        <p className="text-lg text-ink-600 dark:text-ink-300 mb-5 leading-relaxed">{showing.excerpt}</p>
      )}

      {middle}

      <div
        className="prose prose-lg max-w-none font-serif-hi text-ink-800 dark:text-ink-200 dark:prose-invert leading-loose [&>p]:mb-5"
        style={{ fontFamily: locale === "en" ? undefined : "var(--font-serif-hi)" }}
        dangerouslySetInnerHTML={{ __html: showing.contentHtml ?? "" }}
      />
    </>
  );
}

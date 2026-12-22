/** Renders an article's title, excerpt and content. Translation (for native
 * Hindi-authored articles) now happens server-side, cached, before this
 * component ever renders — see src/lib/translate.ts and the article page —
 * so this is a plain presentational component with no client-side fetch. */
export function ArticleBody({
  title,
  excerpt,
  contentHtml,
  middle,
}: {
  title: string;
  excerpt: string | null;
  contentHtml: string;
  /** Rendered between the excerpt and the content — e.g. the byline/meta
   * row and featured image, which must stay in their original reading-order
   * position. */
  middle?: React.ReactNode;
}) {
  return (
    <>
      <h1 className="font-display font-extrabold text-3xl md:text-4xl leading-tight text-ink-900 dark:text-white mb-4">
        {title}
      </h1>

      {excerpt && <p className="text-lg text-ink-600 dark:text-ink-300 mb-5 leading-relaxed">{excerpt}</p>}

      {middle}

      <div
        className="prose prose-lg max-w-none text-ink-800 dark:text-ink-200 dark:prose-invert leading-loose [&>p]:mb-5"
        dangerouslySetInnerHTML={{ __html: contentHtml ?? "" }}
      />
    </>
  );
}

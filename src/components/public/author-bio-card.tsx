/** Author byline card shown at the end of an article — name, photo and a
 * short bio, so readers know who reported the story. Avatar falls back to a
 * plain initial circle when the author has no uploaded photo. */
export function AuthorBioCard({
  name,
  bio,
  avatarUrl,
}: {
  name: string;
  bio: string | null;
  avatarUrl: string | null;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="mt-10 flex items-start gap-4 rounded-2xl border border-ink-100 dark:border-ink-800 p-5 bg-ink-50/50 dark:bg-ink-900/40">
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt={name}
          className="w-14 h-14 rounded-full object-cover shrink-0"
        />
      ) : (
        <div className="w-14 h-14 rounded-full bg-brand-600 text-white flex items-center justify-center font-display font-bold text-lg shrink-0">
          {initial}
        </div>
      )}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-400 mb-0.5">Written by</p>
        <p className="font-display font-bold text-ink-900 dark:text-white">{name}</p>
        {bio && <p className="text-sm text-ink-500 dark:text-ink-400 mt-1 leading-relaxed">{bio}</p>}
      </div>
    </div>
  );
}

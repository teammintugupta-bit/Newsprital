export function DocPage({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-display font-extrabold text-3xl text-ink-900 dark:text-white mb-2">{title}</h1>
      {subtitle && <p className="text-ink-500 dark:text-ink-400 mb-10">{subtitle}</p>}
      <div className="prose prose-ink dark:prose-invert max-w-none space-y-5 text-ink-700 dark:text-ink-300 leading-relaxed [&_h2]:font-display [&_h2]:font-bold [&_h2]:text-xl [&_h2]:text-ink-900 dark:[&_h2]:text-white [&_h2]:mt-8 [&_h2]:mb-2">
        {children}
      </div>
    </div>
  );
}

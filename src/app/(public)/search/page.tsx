import { searchExternalEnglishNews } from "@/lib/external-news";
import { searchArticles } from "@/lib/data/articles";
import { ExternalNewsSection } from "@/components/public/external-news-section";
import { ArticleCard } from "@/components/public/article-card";
import { Search } from "lucide-react";

export const revalidate = 60;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  // Search both our own published articles and the aggregated external
  // feed — this previously only searched external news, so anything
  // posted through the admin was unfindable here even when fully live.
  const [nativeResults, externalResults] = query
    ? await Promise.all([searchArticles(query, 24), searchExternalEnglishNews(query, 24)])
    : [[], []];

  const hasResults = nativeResults.length > 0 || externalResults.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-8">
        <Search className="w-6 h-6 text-brand-600" />
        <h1 className="font-display font-bold text-2xl">
          {query ? <>&ldquo;{query}&rdquo; के लिए खोज परिणाम</> : "समाचार खोजें"}
        </h1>
      </div>

      {query && !hasResults && (
        <p className="text-ink-400 py-10 text-center">
          कोई परिणाम नहीं मिला। कृपया दूसरे शब्द से खोजें, या थोड़ी देर बाद फिर कोशिश करें।
        </p>
      )}

      {nativeResults.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {nativeResults.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}

      {externalResults.length > 0 && <ExternalNewsSection items={externalResults} title="" />}
    </div>
  );
}

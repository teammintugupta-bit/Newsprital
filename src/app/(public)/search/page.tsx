import { searchArticles } from "@/lib/data/articles";
import { ArticleCard } from "@/components/public/article-card";
import { Search } from "lucide-react";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const results = query ? await searchArticles(query, 24) : [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-8">
        <Search className="w-6 h-6 text-brand-600" />
        <h1 className="font-display font-bold text-2xl">
          {query ? <>&ldquo;{query}&rdquo; के लिए खोज परिणाम</> : "समाचार खोजें"}
        </h1>
      </div>

      {query && results.length === 0 && (
        <p className="text-ink-400 py-10 text-center">कोई परिणाम नहीं मिला। कृपया दूसरे शब्द से खोजें।</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {results.map((a) => (
          <ArticleCard key={a.slug} article={a} size="lg" />
        ))}
      </div>
    </div>
  );
}

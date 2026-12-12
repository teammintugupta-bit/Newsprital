import { searchExternalHindiNews } from "@/lib/external-news";
import { ExternalNewsSection } from "@/components/public/external-news-section";
import { Search } from "lucide-react";

export const revalidate = 300;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const results = query ? await searchExternalHindiNews(query, 24) : [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-8">
        <Search className="w-6 h-6 text-brand-600" />
        <h1 className="font-display font-bold text-2xl">
          {query ? <>&ldquo;{query}&rdquo; के लिए खोज परिणाम</> : "समाचार खोजें"}
        </h1>
      </div>

      {query && results.length === 0 && (
        <p className="text-ink-400 py-10 text-center">
          कोई परिणाम नहीं मिला। कृपया दूसरे शब्द से खोजें, या थोड़ी देर बाद फिर कोशिश करें।
        </p>
      )}

      {results.length > 0 && <ExternalNewsSection items={results} title="" />}
    </div>
  );
}

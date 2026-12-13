import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { decodeSlug } from "@/lib/utils/slug";
import { getExternalHindiNewsByKeywords } from "@/lib/external-news";
import { getArticlesByCategorySlug } from "@/lib/data/articles";
import { ExternalNewsSection } from "@/components/public/external-news-section";
import { ArticleCard } from "@/components/public/article-card";
import { SectionHeading } from "@/components/public/section-heading";
import { AdSlot } from "@/components/public/ad-slot";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

// Best-effort keyword mapping from each category to the real, live external
// feed (see src/lib/external-news.ts) — the feed is generic, not
// pre-categorized by us, so this is a filter over real headlines rather than
// a guarantee every category always has matches.
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  politics: ["राजनीति", "सरकार", "चुनाव", "संसद", "मोदी", "नेता", "पार्टी", "मंत्री"],
  business: ["व्यापार", "बाजार", "शेयर", "अर्थव्यवस्था", "कंपनी", "रुपया", "कारोबार", "बिजनेस"],
  sports: ["क्रिकेट", "खेल", "फुटबॉल", "ओलंपिक", "मैच", "टीम इंडिया", "खिलाड़ी", "टूर्नामेंट"],
  entertainment: ["बॉलीवुड", "फिल्म", "अभिनेता", "अभिनेत्री", "सिनेमा", "मनोरंजन", "गाना", "वेब सीरीज"],
  technology: ["तकनीक", "स्मार्टफोन", "टेक", "ऐप", "गूगल", "एआई", "इंटरनेट", "गैजेट"],
  education: ["शिक्षा", "परीक्षा", "स्कूल", "छात्र", "बोर्ड", "विश्वविद्यालय", "रिजल्ट", "एडमिशन"],
  health: ["स्वास्थ्य", "बीमारी", "अस्पताल", "डॉक्टर", "वैक्सीन", "सेहत", "इलाज"],
  lifestyle: ["जीवनशैली", "फैशन", "रेसिपी", "यात्रा", "ट्रेंड"],
  world: ["विश्व", "अमेरिका", "चीन", "पाकिस्तान", "संयुक्त राष्ट्र", "दुनिया", "विदेश"],
  national: ["भारत", "राष्ट्रीय", "दिल्ली", "राज्य", "देश"],
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const [cat] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  if (!cat) return {};
  return { title: cat.nameHi, description: cat.description ?? undefined };
}

export default async function CategoryPage({ params }: Props) {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);

  const [cat] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  if (!cat) notFound();

  const keywords = CATEGORY_KEYWORDS[slug] ?? [cat.nameHi];
  const [nativeItems, items] = await Promise.all([
    getArticlesByCategorySlug(slug, 12),
    getExternalHindiNewsByKeywords(keywords, 12),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <span className="w-2 h-10 rounded-full" style={{ backgroundColor: cat.color ?? "#B91C1C" }} />
        <div>
          <h1 className="font-display font-extrabold text-3xl text-ink-900 dark:text-white">{cat.nameHi}</h1>
          {cat.description && <p className="text-ink-500 text-sm mt-1">{cat.description}</p>}
        </div>
      </div>

      <AdSlot slot="category_top" className="mb-8" />

      {/* Our own published articles in this category — always shown first
          when they exist, so anything posted through the admin is
          guaranteed a slot on its own category page. */}
      {nativeItems.length > 0 && (
        <div className="mb-10">
          <SectionHeading title="हमारी खबरें" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {nativeItems.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </div>
      )}

      {items.length === 0 ? (
        nativeItems.length === 0 && (
          <p className="text-ink-400 py-20 text-center">
            इस श्रेणी से जुड़ी कोई ताज़ा खबर अभी उपलब्ध नहीं है। कृपया थोड़ी देर बाद फिर देखें।
          </p>
        )
      ) : (
        <ExternalNewsSection items={items} title={nativeItems.length > 0 ? "अन्य स्रोतों से" : ""} />
      )}
    </div>
  );
}

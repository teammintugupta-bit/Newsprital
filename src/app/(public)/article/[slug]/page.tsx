import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import {
  getArticleBySlug,
  getArticleTags,
  getRelatedArticles,
  incrementViewCount,
  SPONSORED_TAG,
  isArticleBookmarked,
} from "@/lib/data/articles";
import { auth } from "@/lib/auth/config";
import { canAccessAdmin, type RoleSlug } from "@/lib/auth/permissions";
import { ArticleCard } from "@/components/public/article-card";
import { SectionHeading } from "@/components/public/section-heading";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { BookmarkButton } from "@/components/public/bookmark-button";
import { ShareButton } from "@/components/public/share-button";
import { WhatsappShareButton } from "@/components/public/whatsapp-share-button";
import { AdSenseScript } from "@/components/public/adsense-script";
import { NewsletterCta } from "@/components/public/newsletter-cta";
import { AdSlot } from "@/components/public/ad-slot";
import { ArticleBody } from "@/components/public/article-body";
import { AuthorBioCard } from "@/components/public/author-bio-card";
import { ImageFallbackCover } from "@/components/public/image-fallback";
import { formatHindiDate, readingTimeLabel, formatViews } from "@/lib/utils/format";
import { decodeSlug } from "@/lib/utils/slug";
import { getCachedArticleTranslation } from "@/lib/translate";
import { Clock, Eye } from "lucide-react";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const data = await getArticleBySlug(decodeSlug(rawSlug));
  if (!data) return {};
  const { article } = data;
  if (article.status !== "published") return { robots: { index: false, follow: false } };
  const translated = await getCachedArticleTranslation(
    article.id,
    article.updatedAt?.getTime() ?? 0,
    article.title,
    article.excerpt ?? null,
    article.contentHtml ?? "",
    article.seoTitle ?? null,
    article.seoDescription ?? null
  );
  const sponsored = (await getArticleTags(article.id)).some((t) => t.slug === SPONSORED_TAG);
  const title = translated.seoTitle ?? translated.title;
  const description = translated.seoDescription ?? translated.excerpt ?? undefined;
  return {
    title,
    description,
    robots: sponsored ? { index: false, follow: true } : undefined,
    alternates: { canonical: article.canonicalUrl ?? `/article/${article.slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: article.publishedAt?.toISOString(),
      images: data.featuredImageUrl ? [data.featuredImageUrl] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const data = await getArticleBySlug(slug);
  if (!data) notFound();

  const { article } = data;
  const session = await auth();
  // Unpublished articles open only for newsroom staff (the admin list links
  // here to preview them).
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  if (article.status !== "published" && !canAccessAdmin(role)) notFound();
  incrementViewCount(article.id).catch(() => {});

  const userId = (session?.user as { id?: string } | undefined)?.id;
  const articlePath = `/article/${article.slug}`;
  const articleUrl = new URL(articlePath, process.env.APP_URL ?? "http://localhost:3000").toString();

  const [tags, related, bookmarked, translated] = await Promise.all([
    getArticleTags(article.id),
    getRelatedArticles(article.categoryId, article.id, 4),
    userId ? isArticleBookmarked(Number(userId), article.id) : Promise.resolve(false),
    getCachedArticleTranslation(
      article.id,
      article.updatedAt?.getTime() ?? 0,
      article.title,
      article.excerpt ?? null,
      article.contentHtml ?? "",
      article.seoTitle ?? null,
      article.seoDescription ?? null
    ),
  ]);

  const sponsored = tags.some((t) => t.slug === SPONSORED_TAG);
  const site = process.env.APP_URL ?? "http://localhost:3000";
  const absolute = (path: string) => new URL(path, site).toString();
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absolute("/") },
      { "@type": "ListItem", position: 2, name: data.categoryNameEn, item: absolute(`/category/${data.categorySlug}`) },
      { "@type": "ListItem", position: 3, name: translated.title, item: articleUrl },
    ],
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: translated.title,
    datePublished: article.publishedAt?.toISOString(),
    dateModified: article.updatedAt?.toISOString(),
    author: [{ "@type": "Person", name: data.authorName }],
    image: data.featuredImageUrl ? [absolute(data.featuredImageUrl)] : undefined,
    mainEntityOfPage: articleUrl,
    publisher: {
      "@type": "Organization",
      name: "Ingloble News",
      logo: { "@type": "ImageObject", url: absolute("/branding/logo.svg") },
    },
  };

  return (
    <article className="max-w-3xl mx-auto px-4 py-10">
      {/* Paid posts are not marked up as news. "<" is escaped so a headline
          can't close the script tag. */}
      {!sponsored && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs).replace(/</g, "\\u003c") }} />
      {!sponsored && <AdSenseScript />}

      <nav className="text-xs text-ink-400 mb-4 flex gap-1.5">
        <Link href="/" className="hover:underline">Home</Link> /
        <Link href={`/category/${data.categorySlug}`} className="hover:underline">{data.categoryNameEn}</Link>
      </nav>

      <Link
        href={`/category/${data.categorySlug}`}
        className="inline-block text-xs font-bold tracking-wide uppercase px-3 py-1 rounded-full text-white mb-4"
        style={{ backgroundColor: data.categoryColor ?? "#B91C1C" }}
      >
        {data.categoryNameEn}
      </Link>

      {sponsored && (
        <p className="mb-4 rounded-lg border border-amber-500 px-4 py-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
          Sponsored content: this article was paid for.
        </p>
      )}

      <ArticleBody
        title={translated.title}
        excerpt={translated.excerpt}
        contentHtml={sponsored ? translated.contentHtml.replace(/<a /g, '<a rel="sponsored nofollow" ') : translated.contentHtml}
        middle={
          <>
            <div className="flex flex-wrap items-center gap-4 text-sm text-ink-500 border-y border-ink-100 dark:border-ink-800 py-3 mb-8">
              <span className="font-semibold text-ink-800 dark:text-ink-200">{data.authorName}</span>
              <span>{formatHindiDate(article.publishedAt)}</span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {readingTimeLabel(article.readingTimeMinutes)}</span>
              <span className="flex items-center gap-1"><Eye className="w-4 h-4" /> {formatViews(article.viewsCount)}</span>
              <div className="ml-auto flex items-center gap-4 text-brand-600">
                <BookmarkButton articleId={article.id} articlePath={articlePath} initialBookmarked={bookmarked} />
                <WhatsappShareButton title={article.title} url={articleUrl} />
                <ShareButton title={article.title} url={articleUrl} />
              </div>
            </div>

            {data.featuredImageUrl ? (
              <img
                src={data.featuredImageUrl}
                alt={data.featuredImageAlt ?? article.title}
                fetchPriority="high"
                className="w-full aspect-[16/9] object-cover rounded-xl mb-8"
              />
            ) : (
              <div className="relative w-full aspect-[16/9] rounded-xl mb-8 overflow-hidden">
                <ImageFallbackCover
                  iconName={data.categoryIcon}
                  color={data.categoryColor}
                  iconClassName="w-16 h-16"
                />
              </div>
            )}
          </>
        }
      />

      {!sponsored && <AdSlot slot="article_inline" className="my-6" />}

      <AuthorBioCard name={data.authorName} bio={data.authorBio} avatarUrl={data.authorAvatar} />

      {/* "article_sidebar" has been a selectable placement in Admin →
          Advertisements since the ad system was built, but no page ever
          rendered it, so any ad configured there silently never showed.
          Rendered here as a second inline block rather than a true side
          rail, to wire it up without restructuring this single-column
          article layout. */}
      {!sponsored && <AdSlot slot="article_sidebar" className="my-8" />}

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-8">
          {tags.map((t) => (
            <Link
              key={t.slug}
              href={`/tag/${t.slug}`}
              className="px-3 py-1 text-xs rounded-full bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-300 hover:bg-brand-50 hover:text-brand-600"
            >
              #{t.name}
            </Link>
          ))}
        </div>
      )}

      <p className="mt-6 text-sm">
        <Link href={`/category/${data.categorySlug}`} className="font-semibold text-brand-600 hover:underline">
          More {data.categoryNameEn} news →
        </Link>
      </p>

      {related.length > 0 && (
        <ScrollReveal className="mt-14">
          <SectionHeading title="Related News" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {related.map((a) => (
              <ArticleCard key={a.slug} article={a} size="sm" />
            ))}
          </div>
        </ScrollReveal>
      )}

      <div className="mt-14">
        <NewsletterCta />
      </div>
    </article>
  );
}

"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RichTextEditor } from "./rich-text-editor";
import { AiStyleRewriter } from "./ai-style-rewriter";
import { AiWritingAssistant } from "./ai-writing-assistant";
import { ImageUploadField } from "./image-upload-field";
import { createArticle, updateArticle, type ArticleInput } from "@/lib/actions/articles";
import { cn } from "@/lib/utils/cn";

type Category = { id: number; nameEn: string; type: string };
type Tag = { id: number; name: string };

export function ArticleForm({
  mode,
  articleId,
  categories,
  tags,
  initial,
  initialFeaturedImageUrl = null,
  aiConfigured = false,
}: {
  mode: "create" | "edit";
  articleId?: number;
  categories: Category[];
  tags: Tag[];
  initial?: Partial<ArticleInput> & { title?: string };
  initialFeaturedImageUrl?: string | null;
  aiConfigured?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const [title, setTitle] = useState(initial?.title ?? "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [contentHtml, setContentHtml] = useState(initial?.contentHtml ?? "");
  const [featuredImageId, setFeaturedImageId] = useState<number | null>(initial?.featuredImageId ?? null);
  const [featuredImageUrl, setFeaturedImageUrl] = useState<string | null>(initialFeaturedImageUrl);
  const [categoryId, setCategoryId] = useState<number | undefined>(initial?.categoryId);
  const [stateCategoryId, setStateCategoryId] = useState<number | undefined>(initial?.stateCategoryId ?? undefined);
  const [tagIds, setTagIds] = useState<number[]>(initial?.tagIds ?? []);
  const [status, setStatus] = useState<ArticleInput["status"]>(initial?.status ?? "draft");
  const [isFeatured, setIsFeatured] = useState(!!initial?.isFeatured);
  const [isBreaking, setIsBreaking] = useState(!!initial?.isBreaking);
  const [isTrending, setIsTrending] = useState(!!initial?.isTrending);
  const [isPremium, setIsPremium] = useState(!!initial?.isPremium);
  const [isEditorial, setIsEditorial] = useState(!!initial?.isEditorial);
  const [articleType, setArticleType] = useState<ArticleInput["articleType"]>(initial?.articleType ?? "news");
  const [scheduledAt, setScheduledAt] = useState(initial?.scheduledAt ?? "");
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");

  const normalCategories = categories.filter((c) => c.type === "category");
  const stateCategories = categories.filter((c) => c.type === "state");

  function handleSubmit(targetStatus?: ArticleInput["status"]) {
    setError("");
    if (!categoryId) {
      setError("Please select a category");
      return;
    }
    const payload: ArticleInput = {
      title,
      excerpt,
      contentHtml,
      featuredImageId,
      categoryId,
      stateCategoryId: stateCategoryId ?? null,
      tagIds,
      status: targetStatus ?? status,
      isFeatured,
      isBreaking,
      isTrending,
      isPremium,
      isEditorial,
      articleType,
      videoUrl: null,
      scheduledAt: scheduledAt || null,
      seoTitle,
      seoDescription,
    };
    startTransition(async () => {
      const res =
        mode === "create" ? await createArticle(payload) : await updateArticle(articleId!, payload);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.push("/admin/articles");
      router.refresh();
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white rounded-xl border border-ink-100 p-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-ink-700">Title (Hindi)</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter the article title..."
              className="w-full mt-1 px-4 py-2.5 rounded-lg border border-ink-200 focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium"
              style={{ fontFamily: "var(--font-body)" }}
            />
            <div className="mt-2">
              <AiStyleRewriter value={title} onApply={setTitle} aiConfigured={aiConfigured} label="Title" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-ink-700 mb-1 block">Featured Image</label>
            <ImageUploadField
              imageUrl={featuredImageUrl}
              onChange={(id, url) => {
                setFeaturedImageId(id);
                setFeaturedImageUrl(url);
              }}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-ink-700">Excerpt / Summary</label>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              rows={2}
              className="w-full mt-1 px-4 py-2.5 rounded-lg border border-ink-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
              style={{ fontFamily: "var(--font-body)" }}
            />
            <div className="mt-2">
              <AiStyleRewriter value={excerpt} onApply={setExcerpt} aiConfigured={aiConfigured} label="Excerpt" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-ink-700 mb-1 block">Content</label>
            <div style={{ fontFamily: "var(--font-body)" }}>
              <RichTextEditor value={contentHtml} onChange={setContentHtml} />
            </div>
            <div className="mt-2">
              <AiStyleRewriter value={contentHtml} onApply={setContentHtml} isHtml aiConfigured={aiConfigured} label="Content" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-ink-100 p-5 space-y-3">
          <h3 className="font-semibold text-ink-900 text-sm">SEO</h3>
          <div>
            <label className="text-xs font-medium text-ink-500">SEO Title</label>
            <input
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-lg border border-ink-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-ink-500">Meta Description</label>
            <textarea
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              rows={2}
              className="w-full mt-1 px-3 py-2 rounded-lg border border-ink-200 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-white rounded-xl border border-ink-100 p-5 space-y-4">
          <h3 className="font-semibold text-ink-900 text-sm">Publish</h3>
          <div>
            <label className="text-xs font-medium text-ink-500">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ArticleInput["status"])}
              className="w-full mt-1 px-3 py-2 rounded-lg border border-ink-200 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="pending_review">Pending Review</option>
              <option value="approved">Approved</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          {status === "scheduled" && (
            <div>
              <label className="text-xs font-medium text-ink-500">Scheduled Date/Time</label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-lg border border-ink-200 text-sm"
              />
            </div>
          )}
          <div className="flex gap-2 pt-2">
            <button
              disabled={isPending || !title || !contentHtml}
              onClick={() => handleSubmit()}
              className="flex-1 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold py-2 rounded-lg disabled:opacity-50"
            >
              {isPending ? "Saving..." : mode === "create" ? "Create" : "Save Changes"}
            </button>
          </div>
          {error && <p className="text-xs text-brand-600">{error}</p>}
        </div>

        <div className="bg-white rounded-xl border border-ink-100 p-5 space-y-3">
          <h3 className="font-semibold text-ink-900 text-sm">Category</h3>
          <select
            value={categoryId ?? ""}
            onChange={(e) => setCategoryId(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-lg border border-ink-200 text-sm"
          >
            <option value="">Select category...</option>
            {normalCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.nameEn}</option>
            ))}
          </select>
          <label className="text-xs font-medium text-ink-500 block pt-2">State (optional)</label>
          <select
            value={stateCategoryId ?? ""}
            onChange={(e) => setStateCategoryId(e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 rounded-lg border border-ink-200 text-sm"
          >
            <option value="">None</option>
            {stateCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.nameEn}</option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-xl border border-ink-100 p-5 space-y-3">
          <h3 className="font-semibold text-ink-900 text-sm">Tags</h3>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => {
              const active = tagIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setTagIds((prev) => (active ? prev.filter((id) => id !== t.id) : [...prev, t.id]))
                  }
                  className={cn(
                    "px-2.5 py-1 rounded-full text-xs border",
                    active ? "bg-brand-600 border-brand-600 text-white" : "border-ink-200 text-ink-600 hover:bg-ink-50"
                  )}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-ink-100 p-5 space-y-2">
          <h3 className="font-semibold text-ink-900 text-sm mb-1">Flags</h3>
          <ToggleRow label="Featured" checked={isFeatured} onChange={setIsFeatured} />
          <ToggleRow label="Breaking News" checked={isBreaking} onChange={setIsBreaking} />
          <ToggleRow label="Trending" checked={isTrending} onChange={setIsTrending} />
          <ToggleRow label="Premium (Subscribers only)" checked={isPremium} onChange={setIsPremium} />
          <ToggleRow label="Editorial" checked={isEditorial} onChange={setIsEditorial} />
          <div className="pt-2">
            <label className="text-xs font-medium text-ink-500">Article Type</label>
            <select
              value={articleType}
              onChange={(e) => setArticleType(e.target.value as ArticleInput["articleType"])}
              className="w-full mt-1 px-3 py-2 rounded-lg border border-ink-200 text-sm"
            >
              <option value="news">News</option>
              <option value="video">Video</option>
              <option value="gallery">Gallery</option>
              <option value="editorial">Editorial</option>
            </select>
          </div>
        </div>
      </div>

      <AiWritingAssistant
        aiConfigured={aiConfigured}
        getContext={() => ({
          title,
          excerpt,
          contentText: contentHtml.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
          categoryName: categories.find((c) => c.id === categoryId)?.nameEn ?? null,
          tagNames: tags.filter((t) => tagIds.includes(t.id)).map((t) => t.name),
          status,
          hasFeaturedImage: !!featuredImageUrl,
        })}
      />
    </div>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between text-sm text-ink-700 py-1 cursor-pointer">
      {label}
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-brand-600 w-4 h-4" />
    </label>
  );
}

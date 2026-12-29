import { containsDevanagari } from "@/lib/translate";
import type { Metadata } from "next";
import { Images } from "lucide-react";
import { getSiteSettings } from "@/lib/data/site";
import { FacebookIcon, TwitterIcon, YoutubeIcon, LinkedinIcon } from "@/components/public/social-icons";
import { AuthorPhotoGallery } from "@/components/public/author-photo-gallery";

export const metadata: Metadata = {
  title: "About Us",
  description: "About Ingloble News and its founder, Ram Kumar Gupta.",
};

export default async function AboutPage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  // English-only site: ignore a saved name that is still in Hindi.
  const authorName =
    settings.author_name && !containsDevanagari(settings.author_name) ? settings.author_name : "Ram Kumar Gupta";

  const links = [
    { key: "social_facebook", label: "Facebook", Icon: FacebookIcon, bg: "bg-[#1877F2]" },
    { key: "social_twitter", label: "X (Twitter)", Icon: TwitterIcon, bg: "bg-ink-900" },
    { key: "social_youtube", label: "YouTube", Icon: YoutubeIcon, bg: "bg-[#FF0000]" },
    { key: "social_linkedin", label: "LinkedIn", Icon: LinkedinIcon, bg: "bg-[#0A66C2]" },
  ].filter((l) => settings[l.key]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-display font-extrabold text-3xl text-ink-900 dark:text-white mb-2">About Us</h1>
      <p className="text-ink-500 dark:text-ink-400 mb-10">True news, on time.</p>

      <section className="prose prose-ink dark:prose-invert max-w-none mb-14">
        <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
          Ingloble News is an independent digital news platform dedicated to bringing readers trustworthy,
          up-to-the-minute coverage of politics, business, sports, entertainment, technology, health and
          lifestyle. We hold accuracy, transparency and our readers&apos; trust above everything else.
        </p>
      </section>

      <section className="rounded-2xl border border-ink-100 dark:border-ink-800 bg-ink-50/60 dark:bg-ink-900/40 p-6 sm:p-8">
        <h2 className="font-display font-bold text-xl text-ink-900 dark:text-white mb-5">About the Author and Ownership</h2>
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <img
            src="/branding/author-ramkumar-gupta.jpg"
            alt={authorName}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover object-top shrink-0 ring-4 ring-white dark:ring-ink-800 shadow-md"
          />
          <div className="flex-1">
            <h3 className="font-display font-bold text-lg text-ink-900 dark:text-white">{authorName}</h3>
            <p className="text-sm text-brand-600 font-medium mt-0.5">Founder &amp; Owner, Ingloble News</p>
            <p className="text-ink-600 dark:text-ink-300 text-sm mt-3 leading-relaxed">
              This website was founded by, and is owned by, {authorName}. You can connect and follow
              our latest news through the official social media profiles and channels listed below.
            </p>
            {links.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-5">
                {links.map(({ key, label, Icon, bg }) => (
                  <a
                    key={key}
                    href={settings[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-white text-sm font-medium ${bg} hover:opacity-90 transition-opacity`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </a>
                ))}
              </div>
            )}
            <a
              href="#author-gallery"
              className="inline-flex items-center gap-2 mt-5 sm:mt-0 sm:ml-3 px-4 py-2 rounded-full border border-brand-200 dark:border-brand-800 text-brand-600 dark:text-brand-400 text-sm font-semibold hover:bg-brand-50 dark:hover:bg-brand-900/30 transition-colors"
            >
              <Images className="w-4 h-4" />
              View Photo Gallery
            </a>
          </div>
        </div>
      </section>

      <section className="mt-14">
        <AuthorPhotoGallery fullGalleryHref="/gallery" />
      </section>

      <section className="mt-14 text-sm text-ink-500 dark:text-ink-400">
        <p>
          For any suggestions, corrections or to get in touch, please visit our{" "}
          <a href="/contact" className="text-brand-600 hover:underline font-medium">Contact page</a>.
        </p>
      </section>
    </div>
  );
}

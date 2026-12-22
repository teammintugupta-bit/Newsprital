import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/site";
import { DocPage } from "@/components/public/doc-page";

export const metadata: Metadata = { title: "Privacy Policy" };

export default async function PrivacyPage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@hindisamachar.xyz";

  return (
    <DocPage title="Privacy Policy" subtitle={`Last updated: ${new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long" })}`}>
      <p>
        Inglobe News (&quot;we&quot;, &quot;our&quot;) respects your privacy. This policy explains what
        information we collect when you use our website and how we use it.
      </p>
      <h2>What We Collect</h2>
      <p>
        If you create an account, your name and email address are stored. We may also collect
        general, non-personal information related to your use of the website (such as browser type,
        device and page views) to help improve the site.
      </p>
      <h2>Cookies</h2>
      <p>
        The website uses your browser&apos;s local storage to remember settings such as your theme
        preference (light/dark mode). We do not use any third-party advertising-tracking cookies.
      </p>
      <h2>External News Sources</h2>
      <p>
        Some of the news shown on the homepage and category pages is syndicated from other news
        organisations via public RSS feeds. Clicking on such news takes you to the original source&apos;s
        website, which may have its own separate privacy policy.
      </p>
      <h2>Data Sharing</h2>
      <p>We do not sell your personal information to any third party.</p>
      <h2>Contact</h2>
      <p>
        For any privacy-related questions, write to{" "}
        <a href={`mailto:${email}`} className="text-brand-600 font-semibold hover:underline">{email}</a>.
      </p>
    </DocPage>
  );
}

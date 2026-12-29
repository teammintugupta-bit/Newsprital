import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/site";
import { DocPage } from "@/components/public/doc-page";

export const metadata: Metadata = { title: "Privacy Policy" };

export default async function PrivacyPage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@ingloble.com";

  return (
    <DocPage title="Privacy Policy" subtitle={`Last updated: ${new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long" })}`}>
      <p>
        Ingloble News (&quot;we&quot;, &quot;our&quot;) respects your privacy. This policy explains what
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
        preference (light/dark mode) and your cookie choice.
      </p>
      <h2>Analytics and Advertising</h2>
      <p>
        We use Google Analytics and Google Tag Manager to understand how the site is used, and
        Google AdSense to show ads. Third-party vendors, including Google, use cookies to serve ads
        based on your earlier visits to this website or other websites. Google&apos;s advertising
        cookies enable it and its partners to serve ads to you based on your visits to this site
        and/or other sites on the internet. Cookie-based storage for analytics and ads stays off
        unless you choose &quot;Accept&quot; in the cookie banner.
      </p>
      <p>
        You can opt out of personalised advertising in{" "}
        <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-brand-600 font-semibold hover:underline">Google Ads Settings</a>, and read{" "}
        <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-brand-600 font-semibold hover:underline">how Google uses data from sites that use its services</a>.
      </p>
      <p>The Markets and Crypto pages show charts from TradingView, and a crypto price ticker from CoinBharat appears across the site. These providers may collect technical data such as your IP address.</p>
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

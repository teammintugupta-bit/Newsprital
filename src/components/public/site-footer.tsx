"use client";
import Link from "next/link";
import { FacebookIcon, TwitterIcon, YoutubeIcon, LinkedinIcon } from "./social-icons";
import { VisitorCount } from "./visitor-count";
import { useSiteLocale } from "@/lib/hooks/use-site-locale";
import { siteT } from "@/lib/i18n/site-dictionary";

export function SiteFooter({
  categories,
  settings = {},
  adSlot,
}: {
  categories: { nameHi: string; nameEn?: string; slug: string }[];
  settings?: Record<string, string>;
  /** Passed in as a rendered element (not imported here) because AdSlot is an
   * async Server Component and this file is a client component — Server
   * Components can be passed down as children/props but not imported and
   * instantiated directly inside a "use client" file. */
  adSlot?: React.ReactNode;
}) {
  const [locale] = useSiteLocale();
  const isEn = locale === "en";
  const t = (hi: string) => siteT(locale, hi);

  const social = [
    { key: "social_facebook", label: "Facebook", Icon: FacebookIcon },
    { key: "social_twitter", label: "Twitter", Icon: TwitterIcon },
    { key: "social_youtube", label: "YouTube", Icon: YoutubeIcon },
    { key: "social_linkedin", label: "LinkedIn", Icon: LinkedinIcon },
  ].filter((s) => settings[s.key]);

  return (
    <footer className="mt-16 bg-ink-950 text-ink-300">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2">
          <div className="font-display font-extrabold text-2xl text-white mb-3">
            हिंदी<span className="text-brand-500">समाचार</span>
          </div>
          <p className="text-sm text-ink-400 max-w-xs">
            {t("सच्ची खबर, सही समय पर। विश्वसनीय पत्रकारिता के साथ भारत और दुनिया की हर बड़ी खबर।")}
          </p>
          {social.length > 0 && (
            <div className="flex gap-3 mt-4">
              {social.map(({ key, label, Icon }) => (
                <a
                  key={key}
                  href={settings[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="p-2 rounded-full bg-ink-900 hover:bg-brand-600 transition-colors"
                >
                  <Icon />
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3 text-sm">{t("श्रेणियां")}</h4>
          <ul className="space-y-2 text-sm">
            {categories.slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="hover:text-white">
                  {isEn && c.nameEn ? c.nameEn : c.nameHi}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3 text-sm">{t("कंपनी")}</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-white">{t("हमारे बारे में")}</Link></li>
            <li><Link href="/contact" className="hover:text-white">{t("संपर्क करें")}</Link></li>
            <li><Link href="/careers" className="hover:text-white">{t("करियर")}</Link></li>
            <li><Link href="/advertise" className="hover:text-white">{t("विज्ञापन दें")}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3 text-sm">{t("कानूनी")}</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/privacy" className="hover:text-white">{t("गोपनीयता नीति")}</Link></li>
            <li><Link href="/terms" className="hover:text-white">{t("नियम व शर्तें")}</Link></li>
            <li><Link href="/corrections" className="hover:text-white">{t("सुधार नीति")}</Link></li>
            <li><Link href="/trust" className="hover:text-white">{t("विश्वसनीयता व मानक")}</Link></li>
          </ul>
        </div>
      </div>
      {adSlot && <div className="max-w-7xl mx-auto px-4 pb-6">{adSlot}</div>}
      <div className="border-t border-ink-900 py-4 text-center text-xs text-ink-500 flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3">
        <span>
          © {new Date().getFullYear()} हिंदी समाचार। {t("सर्वाधिकार सुरक्षित।")}
        </span>
        <span className="hidden sm:inline text-ink-700">•</span>
        <VisitorCount />
      </div>
    </footer>
  );
}

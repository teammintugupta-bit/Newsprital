import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppSessionProvider } from "@/components/providers/session-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { getSiteSettings } from "@/lib/data/site";
import { ServiceWorkerRegistrar } from "@/components/public/service-worker-registrar";
import { GoogleTagManager, GoogleAnalytics } from "@next/third-parties/google";

// Public GTM container ID — not a secret (it's meant to be embedded in every
// page's HTML, same as any other client-side analytics tag), so it's fine
// to commit as a plain constant in this public repo.
const GTM_ID = "GTM-P8TSLBZV";

// GA4 wired in directly (loads gtag.js and fires `gtag('config', ...)` on
// its own), independent of whatever tags are or aren't configured inside
// the GTM container above — GA4's own dashboard showed "no data received"
// with no GTM-side GA4 tag live, so this guarantees GA4 gets pageviews
// regardless of GTM's internal setup. Also not a secret, same reasoning
// as GTM_ID above.
const GA_MEASUREMENT_ID = "G-3NN6YXLVGV";

const DEFAULT_TITLE = "Ingloble News — True News, On Time";
const DEFAULT_DESCRIPTION = "Fresh, trustworthy news — politics, business, sports, entertainment, technology and more.";

// Static (doesn't need request/DB data), so a plain `viewport` export is
// enough — matches the site's dark-by-default theme (see THEME_INIT_SCRIPT
// below) while still telling light-mode visitors' browser chrome to match.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#b91c1c" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  // Falls back to the static defaults if the DB is unreachable, so the site
  // never ships without basic SEO/share metadata.
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const ogImage = settings.default_og_image || "/branding/og-default.jpg";

  return {
    metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
    title: {
      default: DEFAULT_TITLE,
      template: "%s | Ingloble News",
    },
    description: DEFAULT_DESCRIPTION,
    // favicon.ico / icon.png / apple-icon.png in src/app/ are picked up
    // automatically by Next's file-convention icons — no explicit `icons`
    // entry needed (and one would just duplicate/compete with them).
    manifest: "/manifest.json",
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: "Ingloble News",
    },
    openGraph: {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      images: [ogImage],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      images: [ogImage],
    },
  };
}

// Sets the `dark` class before React hydrates, so there's no flash of the
// wrong theme and no mismatch between first paint and first render. The
// site's default look is now the dark/red editorial theme — a visitor's
// own stored choice (from the header's sun/moon toggle) always wins, but a
// first-time visitor gets dark regardless of their OS-level color-scheme
// preference, rather than the old system-preference fallback.
const THEME_INIT_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem("theme");
    var theme = stored === "light" || stored === "dark" ? stored : "dark";
    document.documentElement.classList.toggle("dark", theme === "dark");
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <GoogleTagManager gtmId={GTM_ID} />
      <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {/* @next/third-parties' GoogleTagManager only injects the loader
            script, not the <noscript> fallback Google's own install
            instructions call for — added here so GTM still fires (via its
            no-JS pageview) for visitors with JavaScript disabled. */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <AppSessionProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </AppSessionProvider>
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}

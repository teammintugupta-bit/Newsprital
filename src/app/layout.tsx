import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppSessionProvider } from "@/components/providers/session-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { getSiteSettings } from "@/lib/data/site";
import { ServiceWorkerRegistrar } from "@/components/public/service-worker-registrar";

const DEFAULT_TITLE = "हिंदी समाचार — सच्ची खबर, सही समय पर";
const DEFAULT_DESCRIPTION = "ताज़ा और विश्वसनीय हिंदी समाचार — राजनीति, व्यापार, खेल, मनोरंजन, तकनीक और अधिक।";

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
      template: "%s | हिंदी समाचार",
    },
    description: DEFAULT_DESCRIPTION,
    // favicon.ico / icon.png / apple-icon.png in src/app/ are picked up
    // automatically by Next's file-convention icons — no explicit `icons`
    // entry needed (and one would just duplicate/compete with them).
    manifest: "/manifest.json",
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: "हिंदी समाचार",
    },
    openGraph: {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      images: [ogImage],
      locale: "hi_IN",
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
    <html lang="hi" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <AppSessionProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </AppSessionProvider>
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}

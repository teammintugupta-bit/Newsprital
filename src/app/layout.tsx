import type { Metadata } from "next";
import "./globals.css";
import { AppSessionProvider } from "@/components/providers/session-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: {
    default: "हिंदी समाचार — सच्ची खबर, सही समय पर",
    template: "%s | हिंदी समाचार",
  },
  description: "ताज़ा और विश्वसनीय हिंदी समाचार — राजनीति, व्यापार, खेल, मनोरंजन, तकनीक और अधिक।",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="hi" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <AppSessionProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </AppSessionProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}

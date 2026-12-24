import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Disabled: Next 16's experimental Cache Components (PPR) model requires
   * every dynamic data read to be wrapped in Suspense or explicitly cached
   * with "use cache". For a commercial app we want predictable, fully
   * server-rendered pages (SSR) instead of partial prerendering. */
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost" },
      { protocol: "https", hostname: "**" },
    ],
    // Next 16 requires any local image URL with a query string to be
    // allow-listed explicitly. "?v=N" is a cache-busting suffix bumped on
    // the header/footer/auth-shell logo icon whenever its pixels change at
    // the same /icon.png path (the image optimizer's cache is keyed on the
    // full URL, so an unchanged query string can keep serving old pixels).
    localPatterns: [{ pathname: "/icon.png", search: "?v=3" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

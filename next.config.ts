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
    // allow-listed explicitly. "?v=2" (and future "?v=N" bumps) is the
    // cache-busting suffix used on the header/footer/auth-shell logo icon
    // whenever its pixels change at the same /icon.png path.
    localPatterns: [{ pathname: "/icon.png", search: "?v=2" }],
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

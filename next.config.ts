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
    // IMPORTANT: Next 16's `localPatterns` doesn't just gate query strings —
    // once ANY entry is present, it allow-lists local images and blocks
    // every path that doesn't match (this broke every other next/image on
    // the site, including article and gallery photos, the first time this
    // was scoped to just "/icon.png"). Keep this as "allow every local path,
    // any query string" — equivalent to the pre-existing default — rather
    // than narrowing it again.
    localPatterns: [{ pathname: "/**" }],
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

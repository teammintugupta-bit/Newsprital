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

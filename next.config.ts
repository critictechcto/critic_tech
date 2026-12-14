import type { NextConfig } from "next";

// Static export for GitHub Pages (custom domain critictech.com, see public/CNAME).
// cacheComponents / partialPrefetching are not supported with output: "export" (Next 16.5 docs).
const nextConfig: NextConfig = {
  output: "export",
  // Preview builds (parallel section work) set NEXT_DIST_DIR=.preview-x so builds don't collide.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR, typescript: { ignoreBuildErrors: true } } : {}),
  trailingSlash: true,
  images: { unoptimized: true },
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

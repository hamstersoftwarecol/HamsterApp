import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@hamsterapp/core-types", "@hamsterapp/core-utils"],
  cacheComponents: true,
  partialPrefetching: true,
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

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@hamsterapp/core-api-client", "@hamsterapp/core-places", "@hamsterapp/core-theme", "@hamsterapp/core-types", "@hamsterapp/core-utils", "@hamsterapp/feature-checkout", "@hamsterapp/feature-flight-results", "@hamsterapp/feature-flight-search"],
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

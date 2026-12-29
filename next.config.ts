import type { NextConfig } from "next";

// `cacheComponents` stays off: this app uses the classic `revalidate`,
// `dynamic` and `generateStaticParams` settings, which it does not support.
const nextConfig: NextConfig = {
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

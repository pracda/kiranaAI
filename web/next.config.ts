import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Note: `cacheComponents` (the strict static-shell prerender model) is
  // intentionally off. This is an authenticated client SPA with no static
  // shell; enabling it rejects runtime values like Date.now() in the client
  // provider tree (TanStack Query / session) and blocks every route from
  // hydrating. Re-enable only alongside `use cache` directives and Suspense
  // boundaries around runtime access.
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

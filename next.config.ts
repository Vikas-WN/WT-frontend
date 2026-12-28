import type { NextConfig } from "next";

import { securityHeaders } from "./config/securityHeaders";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  // Isolated preview/test servers must not share the active dev server’s build files.
  distDir: process.env.NEXT_BUILD_DIR || ".next",
  // Traces the actual runtime dependency graph and emits a minimal
  // .next/standalone server bundle + only the node_modules it really needs,
  // instead of the Dockerfile shipping the full 700MB+ node_modules in the
  // production image. That's most of why UAT deploys are slow — the image
  // has to be pushed to the registry and pulled onto the server every time.
  output: "standalone",
  devIndicators: false,
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/api-docs",
        destination: "/documentation/api/endpoints.html",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      ...securityHeaders({
        development: process.env.NODE_ENV === "development",
        apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
      }),
      {
        // The service worker must always be re-checked so a deploy reaches people promptly.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
  // Turbopack is enabled via `pnpm dev` (`next dev --turbopack`).
  experimental: {
    optimizePackageImports: [
      "@tanstack/react-query",
      "@base-ui/react",
      "lucide-react",
      "date-fns",
    ],
    // Allow large multipart onboarding/profile uploads through the BFF proxy.
    proxyClientMaxBodySize: "50mb",
    serverActions: {
      bodySizeLimit: "50mb",
    },
  },
  // API traffic is proxied at runtime by src/app/api/v1/[...path]/route.ts using API_BASE_URL.
  // Do not add /api/v1 rewrites here: build-time destinations bake localhost into Docker images.
};

export default nextConfig;

import type { NextConfig } from "next";

// Baseline security headers. A CSP is deliberately not set here: a nonce-based CSP forces dynamic
// rendering and defeats the static shell. See references/security.md for the options.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
  // Dynamic by default; opt into caching with "use cache". Prerenders a static shell and streams the rest.
  cacheComponents: true,
  // Set explicitly: leaving it unset logs a warning. Prefetches each route's App Shell for instant navigations.
  partialPrefetching: true,

  poweredByHeader: false,
  reactStrictMode: true,

  images: {
    formats: ["image/avif", "image/webp"],
    // Required allow-list since Next 16 (default [75]). Every `quality` prop must be in this list.
    qualities: [75],
    // Allow only the exact hosts you serve images from, as narrowly as possible.
    remotePatterns: [
      // { protocol: "https", hostname: "cdn.example.com", pathname: "/images/**" },
    ],
  },

  // Named cache lifetimes beyond the presets (seconds, minutes, hours, days, weeks, max).
  // cacheLife: { editorial: { stale: 600, revalidate: 3600, expire: 86400 } },

  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;

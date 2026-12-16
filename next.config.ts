import type { NextConfig } from "next";

/**
 * API proxy: app/api-backend/[[...path]]/route.ts (server adds ngrok-skip-browser-warning).
 * Required on Vercel: BACKEND_PROXY_TARGET=https://your-ngrok-host (no /api/v1).
 * lib/api.ts forces same-origin /api-backend when NEXT_PUBLIC_API_BASE_URL is a cross-origin URL.
 */
const nextConfig: NextConfig = {
  experimental: {
    // Two root layouts (app/(site) = live site, app/(new)/new-site = redesign staging), so
    // unmatched URLs need app/global-not-found.tsx to get the live site's 404 page.
    globalNotFound: true,
  },
  async headers() {
    return [
      {
        source: "/:path*.avif",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/:path*.webp",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/blogs/Best-Healthy-Meal-Delivery-Services-in-Dubai",
        destination: "/blogs/Top-5-Healthy-Meal-Delivery-Services-in-Dubai",
        permanent: true,
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        // Live menu/recipe photos (DigitalOcean Spaces, wellnessz bucket).
        protocol: 'https',
        hostname: 'wellnessz-bucket.sgp1.digitaloceanspaces.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.calo.app',
      },
      {
        protocol: 'https',
        hostname: 'api-blog.calo.app',
      },
      {
        protocol: 'https',
        hostname: 'cdncaloapp.com',
      },
      {
        protocol: 'https',
        hostname: 'calo.app',
      },
      {
        protocol: 'https',
        hostname: 'api.qrserver.com',
      },
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
      },
      {
        protocol: 'https',
        hostname: '**.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;

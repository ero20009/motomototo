import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ccmrlgymcfcmlargdtzc.supabase.co",
        pathname: "/storage/v1/object/public/listing-images/**",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/Giris", destination: "/giris", permanent: true },
      { source: "/GIRIS", destination: "/giris", permanent: true },
      { source: "/giri%C5%9F", destination: "/giris", permanent: true },
      { source: "/g%C4%B1r%C4%B1%C5%9F", destination: "/giris", permanent: true },
      { source: "/login", destination: "/giris", permanent: true },
      { source: "/signin", destination: "/giris", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://ccmrlgymcfcmlargdtzc.supabase.co; connect-src 'self' https://ccmrlgymcfcmlargdtzc.supabase.co wss://ccmrlgymcfcmlargdtzc.supabase.co; font-src 'self' data:; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

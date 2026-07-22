import type { NextConfig } from "next";

// True while the Django API (and its media) run on this machine — covers
// `next start` of a local production build. Real deploys point API_URL at a
// public host, which turns the local-IP allowance back off.
const apiIsLocal = /127\.0\.0\.1|localhost/.test(process.env.API_URL ?? "");

const securityHeaders = [
  // No MIME sniffing: uploads are user-controlled content.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // The app has no legitimate embedding use; blocks clickjacking.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Only the device features we actually use (geolocation for proximity).
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=(), payment=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // GIS button script + Next inline bootstrap (theme script, hydration)
      "script-src 'self' 'unsafe-inline' https://accounts.google.com",
      "style-src 'self' 'unsafe-inline' https://accounts.google.com",
      "frame-src https://accounts.google.com",
      "connect-src 'self' https://accounts.google.com",
      // next/image serves optimized copies from 'self'; data: covers blurs,
      // blob: covers local upload previews. http: allows dev Django media.
      `img-src 'self' data: blob:${apiIsLocal ? " http://127.0.0.1:8000 http://localhost:8000" : " https:"}`,
      "font-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Django media in local dev; add the production media host when deploying.
      { protocol: "http", hostname: "127.0.0.1", port: "8000", pathname: "/media/**" },
      { protocol: "http", hostname: "localhost", port: "8000", pathname: "/media/**" },
    ],
    // Next 16 blocks image upstreams on private IPs by default. Our dev API
    // lives on 127.0.0.1, so allow it outside production only.
    dangerouslyAllowLocalIP: apiIsLocal,
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;

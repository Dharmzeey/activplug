import type { NextConfig } from "next";

// True while the Django API (and its media) run on this machine — covers
// `next start` of a local production build. Real deploys point API_URL at a
// public host, which turns the local-IP allowance back off.
const apiIsLocal = /127\.0\.0\.1|localhost/.test(process.env.API_URL ?? "");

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
};

export default nextConfig;

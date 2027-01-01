import type { NextConfig } from "next";

// Sent with every page. They tell the browser to refuse some common tricks.
const SECURITY_HEADERS = [
  // No other site may show ours inside a frame and trick people into clicking it.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  // Don't guess file types, so a text file can't run as a script.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites only learn our address, not which page someone was on.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // We never need these, so no script on the page can ask for them.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: SECURITY_HEADERS }],
};

export default nextConfig;

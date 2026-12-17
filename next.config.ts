import type { NextConfig } from "next";

// Extract the hostname from the Supabase URL so Next.js Image can optimise it
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const parsedSupabaseUrl = new URL(
  supabaseUrl || "https://dyzaozesqdcrjzxrpxhn.supabase.co"
);
const supabaseHostname = parsedSupabaseUrl.hostname;
// Allow http + custom port for local Supabase (e.g. http://127.0.0.1:54321)
const supabaseProtocol = parsedSupabaseUrl.protocol.replace(":", "") as "http" | "https";
const supabasePort = parsedSupabaseUrl.port;
// Next blocks optimising images from private IPs; allow it only for a local Supabase
const isLocalSupabase = ["127.0.0.1", "localhost"].includes(supabaseHostname);

const nextConfig: NextConfig = {
  images: {
    minimumCacheTTL: 60,
    dangerouslyAllowLocalIP: isLocalSupabase,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: supabaseProtocol,
        hostname: supabaseHostname,
        ...(supabasePort ? { port: supabasePort } : {}),
      },
    ],
  },
  headers: async () => [
    {
      source: "/_next/static/:path*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
    {
      source: "/images/:path*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=86400, stale-while-revalidate=604800",
        },
      ],
    },
  ],
};

export default nextConfig;

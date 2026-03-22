import type { NextConfig } from "next";

// Extract the hostname from the Supabase URL so Next.js Image can optimise it
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const supabaseHostname = supabaseUrl
  ? new URL(supabaseUrl).hostname
  : "dyzaozesqdcrjzxrpxhn.supabase.co";

const nextConfig: NextConfig = {
  images: {
    minimumCacheTTL: 60,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: supabaseHostname,
      },
    ],
  },
};

export default nextConfig;

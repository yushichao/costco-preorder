import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      new URL("https://www.costco.co.jp/medias/sys_master/images/**"),
      ...(supabaseUrl
        ? [new URL("/storage/v1/object/public/product-images/**", supabaseUrl)]
        : []),
    ],
  },
};

export default nextConfig;

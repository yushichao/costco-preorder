import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/category/fruits", destination: "/category/vegetables", permanent: true }];
  },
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

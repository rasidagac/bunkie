import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  images: {
    remotePatterns: [
      {
        hostname: "*.public.blob.vercel-storage.com",
        port: "",
        protocol: "https",
      },
    ],
  },
};

export default nextConfig;

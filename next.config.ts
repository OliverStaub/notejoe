import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This is a client-side app with authentication and dynamic content
  // Configure as SPA since all logic happens client-side with Appwrite
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Fix workspace root warning
  experimental: {
    turbo: {
      root: __dirname,
    },
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Remove static export to allow API routes
  // output: 'export',  // Commented out to enable API routes
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Fix workspace root warning with new syntax
  turbopack: {
    root: __dirname,
  },
  // Webpack configuration to handle pdf-parse
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }
    return config;
  },
  // Server external packages
  serverExternalPackages: ['pdfjs-dist'],
};

export default nextConfig;

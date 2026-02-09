import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable experimental Turbopack features if needed
  experimental: {
    // Only enable turbopack in development if needed
    // turbopack: {},
  },

  // Support external packages if needed
  serverExternalPackages: [],

  // Environment variables that should be available to the client
  env: {
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || '',
  },

  // For Vercel deployments, you can set up rewrites to proxy API requests
  async rewrites() {
    return [
      {
        source: '/api/proxy/:path*',
        destination: `${process.env.BACKEND_API_URL || 'http://localhost:8000'}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;

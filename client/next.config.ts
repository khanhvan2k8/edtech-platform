import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
    // Always use production API for now (local backend not running)
    const apiUrl = 'https://khoa-hoc-driver.onrender.com';

    return [
      {
        source: '/api/:path*',
        destination: `${apiUrl}/api/:path*`, // Proxy to Backend
      },
    ]
  },
};

export default nextConfig;

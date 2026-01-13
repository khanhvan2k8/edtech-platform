import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
    const isProd = process.env.NODE_ENV === 'production';
    const apiUrl = isProd ? 'https://khoa-hoc-driver.onrender.com' : 'http://localhost:5000';

    return [
      {
        source: '/api/:path*',
        destination: `${apiUrl}/api/:path*`, // Proxy to Backend
      },
    ]
  },
};

export default nextConfig;

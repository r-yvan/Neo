import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Listing photos come from the API's /uploads folder (any host in dev), so
  // plain <img> tags are used for them instead of next/image.
  poweredByHeader: false,
};

export default nextConfig;

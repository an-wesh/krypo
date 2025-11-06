/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    domains: ['assets.coingecko.com'],
  },
};

module.exports = nextConfig;

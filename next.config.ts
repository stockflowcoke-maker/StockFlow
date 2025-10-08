
import type {NextConfig} from 'next';
require('dotenv').config({ path: './.env.local' });


const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    // This is to allow cross-origin requests in the development environment.
    // The value will be provided by the environment variable during the build process.
    allowedDevOrigins: process.env.NEXT_PUBLIC_ALLOWED_DEV_ORIGINS
      ? [process.env.NEXT_PUBLIC_ALLOWED_DEV_ORIGINS]
      : undefined,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https' as const,
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;

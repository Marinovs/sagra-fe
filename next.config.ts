import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 60,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'date-fns', 'recharts'],
  },
  compress: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://178.105.142.70:9000/api/:path*',
      },
    ]
  },
}

export default nextConfig


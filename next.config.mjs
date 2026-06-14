/** @type {import('next').NextConfig} */
const nextConfig = {
  /* ── Performance ── */
  compress: true,
  poweredByHeader: false,

  /* ── Images ── */
  images: {
    remotePatterns: [
      {
        // YouTube thumbnails
        protocol: 'https',
        hostname: 'i.ytimg.com',
        pathname: '/vi/**',
      },
      {
        // YouTube nocookie embeds
        protocol: 'https',
        hostname: 'www.youtube-nocookie.com',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },

  /* ── Security headers ── */
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
      {
        source: '/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },

  /* ── Redirects ── */
  async redirects() {
    return [
      {
        source: '/',
        destination: '/dashboard',
        permanent: false,
      },
    ]
  },
}

export default nextConfig
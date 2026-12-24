/** @type {import('next').NextConfig} */
const nextConfig = {
  // The app only ever runs on Node; this makes the intent explicit and
  // keeps the static-export configuration (which would break the API)
  // out of the build.
  output: 'standalone',
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'i.ibb.co' },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  headers: async () => [
    {
      source: '/(.*)',
      headers: [
        // Video iframes embed YouTube/Vimeo, so pages must be frameable by
        // them but must not frame each other — allowlist both embedders.
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
        {
          key: 'Content-Security-Policy',
          value: [
            "default-src 'self'",
            // Next.js needs inline bootstrap scripts/styles; 'unsafe-inline' is
            // required for the framework's runtime, 'unsafe-eval' is not.
            "script-src 'self' 'unsafe-inline' https://www.youtube.com https://s.ytimg.com https://player.vimeo.com https://vimeo.com",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "img-src 'self' data: blob: https:",
            "media-src 'self' blob: https:",
            "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://www.youtube.com https://player.vimeo.com https://api.resend.com",
            "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://player.vimeo.com https://vimeo.com",
            "font-src 'self' data: https://fonts.gstatic.com",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
          ].join('; '),
        },
      ],
    },
  ],
  redirects: async () => [],
}

module.exports = nextConfig

import { MetadataRoute } from 'next'

/**
 * robots.txt is generated here, not served from public/.
 *
 * A stale public/robots.txt used to win over this file and pointed crawlers at
 * `https://hamedprodev.onrender.com/sitemap.xml` — a host that no longer exists.
 * Search engines were told to read a sitemap that fails, so nothing beyond the
 * homepage was being discovered. Keep the static file deleted.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://hamedhussein.is-a.dev'
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin-control',
          '/api/',
          '/dashboard',
          '/profile',
          '/my-courses',
          '/certification',
          '/invite',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  }
}

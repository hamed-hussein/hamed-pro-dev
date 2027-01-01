import { updateSession } from '@/lib/supabase/middleware'
import type { NextRequest } from 'next/server'

/**
 * Canonical host: `www.hamedhussein.is-a.dev` and the apex both serve this site
 * (both records exist in is-a.dev), so the same content answers on two hosts.
 * Redirect www → apex permanently, before any auth work, so Search Console sees
 * one domain and links/backlinks consolidate instead of splitting.
 */
function canonicalHostRedirect(req: NextRequest) {
  const canonical = (process.env.NEXT_PUBLIC_APP_URL || 'https://hamedhussein.is-a.dev')
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
  if (!canonical) return null

  const host = req.headers.get('host') || ''
  if (host === `www.${canonical.replace(/^www\./, '')}`) {
    const url = req.nextUrl.clone()
    url.host = canonical.replace(/^www\./, '')
    url.protocol = 'https'
    url.port = '' // never carry a dev port into the canonical host
    return Response.redirect(url, 308)
  }
  return null
}

export async function middleware(req: NextRequest) {
  const redirect = canonicalHostRedirect(req)
  if (redirect) return redirect
  return await updateSession(req)
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/my-courses/:path*',
    '/certificates/:path*',
    '/certification/:path*',
    '/invite/:path*',
    '/profile/:path*',
    '/admin-control/:path*',
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.svg$|.*\\.ico$).*)',
  ],
}

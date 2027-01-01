import { updateSession } from '@/lib/supabase/middleware'
import type { NextRequest } from 'next/server'

/*
 * NOTE: a www → apex redirect used to live here. It caused an infinite redirect
 * loop against the host's own canonicalisation (the request arrived with the
 * www host on apex URLs, so we redirected to the address that had just sent us
 * there), which took the custom domain down with 308s. Domain-level redirects
 * belong in the hosting provider's domain settings, not in application
 * middleware. Do not re-add this without a way to verify the host the platform
 * actually presents.
 */
export async function middleware(req: NextRequest) {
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

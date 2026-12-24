import type { NextRequest } from 'next/server'

/**
 * Simple in-memory rate limiter (fixed window, per client IP).
 *
 * Single-process only — good enough for the public write endpoints of a
 * small site, and it fails open in spirit: if this ever needs to scale
 * across instances, swap the Map for Upstash Redis behind the same
 * `rateLimited()` signature. Keyed on x-forwarded-for, falling back to
 * x-real-ip, then a single shared bucket for unidentifiable clients.
 */

interface Bucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

function clientKey(req: NextRequest, scope: string): string {
  const forwarded = req.headers.get('x-forwarded-for') || ''
  const ip = forwarded.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown'
  return `${scope}:${ip}`
}

export interface RateLimitResult {
  ok: boolean
  remaining: number
  retryAfterSeconds: number
}

export function rateLimited(
  req: NextRequest,
  scope: string,
  opts: { limit: number; windowSeconds: number },
): RateLimitResult {
  const now = Date.now()
  const key = clientKey(req, scope)
  const bucket = buckets.get(key)

  if (!bucket || now >= bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + opts.windowSeconds * 1000 })
    return { ok: true, remaining: opts.limit - 1, retryAfterSeconds: 0 }
  }

  bucket.count += 1
  if (bucket.count > opts.limit) {
    return { ok: false, remaining: 0, retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000) }
  }
  return { ok: true, remaining: opts.limit - bucket.count, retryAfterSeconds: 0 }
}

export function rateLimitHeaders(result: RateLimitResult, limit: number): Record<string, string> {
  return {
    'X-RateLimit-Limit': String(limit),
    'X-RateLimit-Remaining': String(result.remaining),
    ...(result.ok ? {} : { 'Retry-After': String(Math.max(1, result.retryAfterSeconds)) }),
  }
}

// Periodically prune expired buckets so the Map cannot grow without bound.
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, bucket] of buckets) {
      if (now >= bucket.resetAt) buckets.delete(key)
    }
  }, 60_000).unref?.()
}

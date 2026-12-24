import crypto from 'crypto'

/**
 * Per-subscriber unsubscribe token: HMAC-SHA256(email, server secret).
 * Unsubscribing by email alone would let anyone unsubscribe anyone, so the
 * DELETE requires the token issued at subscribe time (mailers put it in
 * unsubscribe links). The secret never leaves the server.
 */
function unsubscribeSecret(): string | null {
  return process.env.UNSUBSCRIBE_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || null
}

export function unsubscribeTokenFor(email: string): string | null {
  const secret = unsubscribeSecret()
  if (!secret) return null
  return crypto.createHmac('sha256', secret).update(email.toLowerCase()).digest('hex').slice(0, 32)
}

export function tokenMatches(provided: string | null, expected: string | null): boolean {
  if (!provided || !expected) return false
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

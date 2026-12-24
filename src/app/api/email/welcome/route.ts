import { NextRequest } from 'next/server'
import { sendEmail, welcomeEmailHtml } from '@/lib/email'
import { apiSuccess, apiError } from '@/lib/supabase/helpers'
import { rateLimited } from '@/lib/rate-limit'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Sends the welcome email after sign-up. Previously this endpoint also
// awarded referral XP to an arbitrary `referred_by` id supplied by an
// unauthenticated caller — referral rewards are no longer granted here.
// (Referrals are tracked via the invite link; awarding XP for a referral
// requires a verified signup, which belongs in a server-side auth hook.)
export async function POST(req: NextRequest) {
  try {
    const limit = rateLimited(req, 'welcome-email', { limit: 10, windowSeconds: 3600 })
    if (!limit.ok) return apiError('Too many requests. Please try again later.', 429)

    const { email, name } = await req.json().catch(() => ({}))
    if (!email || typeof email !== 'string' || !EMAIL_RE.test(email)) return apiError('A valid email address is required', 400)

    const sent = await sendEmail({ to: email.trim(), subject: 'Welcome to the community', html: welcomeEmailHtml(typeof name === 'string' ? name.slice(0, 80) : '') })
    return apiSuccess({ sent }, sent ? 'Welcome email sent' : 'Email not configured — skipped')
  } catch (error: any) {
    console.error('[email/welcome] failed:', error)
    return apiError('Internal server error', 500)
  }
}

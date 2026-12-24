import { NextRequest } from 'next/server'
import { getDocuments, createDocument, updateDocument } from '@/lib/supabase/db'
import { apiSuccess, apiError } from '@/lib/supabase/helpers'
import { rateLimited } from '@/lib/rate-limit'
import { unsubscribeTokenFor, tokenMatches } from '@/lib/unsubscribe'
import { parseJsonBody } from '@/lib/validate'
import { newsletterSubscribeSchema } from '@/lib/schemas'

export async function POST(req: NextRequest) {
  try {
    const limit = rateLimited(req, 'newsletter', { limit: 10, windowSeconds: 3600 })
    if (!limit.ok) return apiError('Too many requests. Please try again later.', 429)

    const parsed = await parseJsonBody(req, newsletterSubscribeSchema)
    if (!parsed.ok) return parsed.response
    const cleanEmail = parsed.data.email

    const existing = await getDocuments('newsletter_subscribers', { filters: [{ field: 'email', operator: 'eq', value: cleanEmail }] })
    const sub = existing[0]
    if (sub) {
      if (sub.is_active) return apiError('Already subscribed', 409)
      await updateDocument('newsletter_subscribers', sub.id, { is_active: true })
      return apiSuccess({ unsubscribeToken: unsubscribeTokenFor(cleanEmail) }, 'Resubscribed successfully')
    }

    await createDocument('newsletter_subscribers', { email: cleanEmail, is_active: true })
    return apiSuccess({ unsubscribeToken: unsubscribeTokenFor(cleanEmail) }, 'Subscribed successfully')
  } catch (error: any) {
    console.error('[newsletter] POST failed:', error)
    return apiError('Internal server error', 500)
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const email = (searchParams.get('email') || '').trim().toLowerCase()
    const token = searchParams.get('token')
    if (!email) return apiError('Email is required', 400)
    if (!tokenMatches(token, unsubscribeTokenFor(email))) {
      return apiError('Unsubscribe token is missing or invalid', 403)
    }
    const subs = await getDocuments('newsletter_subscribers', { filters: [{ field: 'email', operator: 'eq', value: email }] })
    const sub = subs[0]
    if (!sub) return apiError('Subscriber not found', 404)
    await updateDocument('newsletter_subscribers', sub.id, { is_active: false })
    return apiSuccess(null, 'Unsubscribed successfully')
  } catch (error: any) {
    console.error('[newsletter] DELETE failed:', error)
    return apiError('Internal server error', 500)
  }
}

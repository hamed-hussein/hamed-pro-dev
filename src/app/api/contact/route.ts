import { NextRequest } from 'next/server'
import { createDocument, getDocuments } from '@/lib/supabase/db'
import { requireAdmin, apiSuccess, apiError } from '@/lib/supabase/helpers'
import { sendEmail, escapeHtml } from '@/lib/email'
import { rateLimited } from '@/lib/rate-limit'
import { parseJsonBody } from '@/lib/validate'
import { contactSchema } from '@/lib/schemas'

export async function POST(req: NextRequest) {
  try {
    // 10 messages per IP per 10 minutes — enough for a real visitor, useless for spam.
    const limit = rateLimited(req, 'contact', { limit: 10, windowSeconds: 600 })
    if (!limit.ok) return apiError('Too many messages. Please try again later.', 429)

    const parsed = await parseJsonBody(req, contactSchema)
    if (!parsed.ok) return parsed.response
    const body = parsed.data

    // Honeypot tripped — pretend success, store nothing, send nothing.
    if (body.honeypot) return apiSuccess(null, 'Message sent successfully')

    // Whitelist the fields that actually exist as columns on the contacts
    // table — passing through arbitrary body keys (e.g. `reason` from the
    // contact form) would make the insert fail with a "column not found" error.
    // The reason selection is folded into the message instead.
    const reason = body.reason || ''
    const message = body.message
    const fullMessage = reason ? `Reason: ${reason}\n\n${message}` : message

    await createDocument('contacts', {
      name: body.name,
      email: body.email,
      subject: body.subject?.trim() || null,
      message: fullMessage,
    })

    // Notify the site owner (no-op when Resend isn't configured).
    const notify = process.env.CONTACT_NOTIFY_EMAIL || process.env.RESEND_FROM_EMAIL
    if (notify) {
      sendEmail({
        to: notify,
        subject: `New contact message from ${body.name}`,
        html: `<div style="font-family:Inter,system-ui,sans-serif;max-width:520px;margin:auto;padding:24px;color:#0f172a">
          <h2 style="margin:0 0 8px">New contact message</h2>
          <p style="color:#475569;line-height:1.6"><strong>From:</strong> ${escapeHtml(body.name)} &lt;${escapeHtml(body.email)}&gt;</p>
          ${body.subject ? `<p style="color:#475569"><strong>Subject:</strong> ${escapeHtml(body.subject)}</p>` : ''}
          ${reason ? `<p style="color:#475569"><strong>Reason:</strong> ${escapeHtml(reason)}</p>` : ''}
          <p style="color:#475569;white-space:pre-wrap;line-height:1.6">${escapeHtml(message)}</p>
        </div>`,
      }).catch(() => {})
    }

    return apiSuccess(null, 'Message sent successfully')
  } catch (error: any) {
    console.error('[contact] POST failed:', error)
    return apiError('Internal server error', 500)
  }
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req)
    const messages = await getDocuments('contacts', { orderBy: { field: 'created_at', direction: 'desc' } })
    return apiSuccess(messages)
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

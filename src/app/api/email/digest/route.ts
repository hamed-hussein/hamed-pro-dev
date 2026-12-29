import { NextRequest } from 'next/server'
import { getDocuments } from '@/lib/supabase/db'
import { createServiceClient } from '@/lib/supabase/server'
import { apiSuccess, apiError } from '@/lib/supabase/helpers'
import { sendEmail, weeklyDigestEmailHtml } from '@/lib/email'

// Sends the weekly "continue learning" digest to every user with active enrollments.
// Trigger via Vercel Cron (which issues a GET with `Authorization: Bearer
// $CRON_SECRET`), by POST with the same bearer token, or by an admin.
export async function POST(req: NextRequest) {
  try {
    // Fail closed: without CRON_SECRET configured, nobody may trigger a
    // mass-mail run (the previous check silently allowed anyone in).
    const secret = process.env.CRON_SECRET
    if (!secret) return apiError('Digest is not configured', 503)
    const auth = req.headers.get('authorization') || ''
    if (auth !== `Bearer ${secret}`) return apiError('Unauthorized', 401)

    const supabase = createServiceClient()
    const { data: users } = await supabase.auth.admin.listUsers({ perPage: 1000 })
    const recipients = users?.users || []
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    let sent = 0
    for (const u of recipients) {
      if (!u.email) continue
      // Respect the per-user email opt-out (profiles.email_notifications).
      const { data: profile } = await supabase.from('profiles').select('email_notifications').eq('id', u.id).maybeSingle()
      if (profile && profile.email_notifications === false) continue
      const enrollments = await getDocuments('enrollments', {
        filters: [
          { field: 'user_id', operator: 'eq', value: u.id },
          { field: 'status', operator: 'eq', value: 'active' },
        ],
      }).catch(() => [] as any[])

      if (enrollments.length === 0) continue

      const courses = await Promise.all(
        enrollments.map(async (e: any) => {
          const rows = await getDocuments('courses', { filters: [{ field: 'id', operator: 'eq', value: e.course_id }] }).catch(() => [])
          const course = rows[0]
          return {
            title: course?.title || 'Course',
            progress: e.progress || 0,
            url: `${baseUrl}/courses/${course?.slug || e.course_id}`,
          }
        })
      )

      const name = u.user_metadata?.name || u.email.split('@')[0]
      const ok = await sendEmail({
        to: u.email,
        subject: 'Your weekly learning update 📚',
        html: weeklyDigestEmailHtml(name, courses),
      })
      if (ok) sent++
    }

    return apiSuccess({ sent, recipients: recipients.length }, `Digest sent to ${sent} students`)
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

// Vercel Cron always calls GET. Schedule lives in vercel.json ("crons").
// Vercel injects `Authorization: Bearer $CRON_SECRET` automatically when the
// CRON_SECRET environment variable is set, so POST's check applies unchanged.
export async function GET(req: NextRequest) {
  return POST(req)
}

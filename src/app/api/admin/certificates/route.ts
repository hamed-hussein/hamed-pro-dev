import { NextRequest } from 'next/server'
import { getDocuments } from '@/lib/supabase/db'
import { requireAdmin, apiSuccess, apiError } from '@/lib/supabase/helpers'

// Admin: list every certificate (newest first) with optional search by
// certificate number, recipient name, or course title.
export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req)
    const q = (new URL(req.url).searchParams.get('q') || '').trim()

    const certs = await getDocuments('certificates', {
      orderBy: { field: 'created_at', direction: 'desc' },
    })

    const filtered = q
      ? certs.filter(c =>
          String(c.certificate_number || '').toLowerCase().includes(q.toLowerCase()) ||
          String(c.recipient_name || '').toLowerCase().includes(q.toLowerCase()) ||
          String(c.course_title || '').toLowerCase().includes(q.toLowerCase()),
        )
      : certs

    return apiSuccess({
      certificates: filtered.map(({ user_id, ...rest }: any) => ({ ...rest, user_id })),
      total: filtered.length,
      verified: filtered.filter((c: any) => c.is_verified).length,
      revoked: filtered.filter((c: any) => !c.is_verified).length,
    })
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

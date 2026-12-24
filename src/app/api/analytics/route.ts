import { NextRequest } from 'next/server'
import { getDocuments, createDocument } from '@/lib/supabase/db'
import { requireAdmin, apiSuccess, apiError } from '@/lib/supabase/helpers'
import { rateLimited } from '@/lib/rate-limit'
import { parseJsonBody } from '@/lib/validate'
import { analyticsEventSchema } from '@/lib/schemas'

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const data = await getDocuments('analytics', { filters: [{ field: 'created_at', operator: 'gte', value: thirtyDaysAgo.toISOString() }], orderBy: { field: 'created_at', direction: 'asc' } })
    return apiSuccess(data)
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    const limit = rateLimited(req, 'analytics', { limit: 120, windowSeconds: 60 })
    if (!limit.ok) return apiError('Too many requests', 429)

    const parsed = await parseJsonBody(req, analyticsEventSchema)
    if (!parsed.ok) return parsed.response
    const body = parsed.data
    await createDocument('analytics', {
      page: body.page,
      event: body.event || 'pageview',
      referrer: body.referrer || null,
      user_agent: req.headers.get('user-agent') || null,
      ip_address: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || null,
    })
    return apiSuccess(null, 'Tracked')
  } catch (error: any) {
    console.error('[analytics] POST failed:', error)
    return apiError('Internal server error', 500)
  }
}

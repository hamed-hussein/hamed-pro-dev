import { NextRequest } from 'next/server'
import { getDocuments, createDocument } from '@/lib/supabase/db'
import { revalidatePublic } from '@/lib/revalidate'
import { requireAdmin, apiSuccess, apiError, mapFormToDb, isAdminRequest } from '@/lib/supabase/helpers'

// All content is admin-managed: an empty database returns an empty list.
export async function GET(req: NextRequest) {
  const showAll = new URL(req.url).searchParams.get('all') === 'true'
  // ?all=true reveals drafts — admin sessions only.
  if (showAll && !(await isAdminRequest(req))) return apiError('Unauthorized', 403)
  try {
    const filters = showAll ? [] : [{ field: 'is_published', operator: 'eq' as const, value: true }]
    const achievements = await getDocuments('achievements', {
      filters,
      orderBy: { field: 'order_index', direction: 'asc' },
    })
    return apiSuccess(achievements)
  } catch {
    return apiSuccess([])
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request)
    const body = await request.json()
    const achievement = await createDocument('achievements', mapFormToDb('achievements', body))
    revalidatePublic('achievements')
    return apiSuccess(achievement, 'Achievement created')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

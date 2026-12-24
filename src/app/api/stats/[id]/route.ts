import { NextRequest } from 'next/server'
import { getDocument, updateDocument, deleteDocument } from '@/lib/supabase/db'
import { revalidatePublic } from '@/lib/revalidate'
import { requireAdmin, apiSuccess, apiError, mapFormToDb, isAdminRequest } from '@/lib/supabase/helpers'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const stat = await getDocument('site_stats', params.id)
    if (!stat) return apiError('Not found', 404)
    if (stat.is_published === false && !(await isAdminRequest(req))) return apiError('Not found', 404)
    return apiSuccess(stat)
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(req)
    const body = await req.json()
    const stat = await updateDocument('site_stats', params.id, mapFormToDb('site_stats', body))
    if (!stat) return apiError('Not found', 404)
    revalidatePublic('site_stats')
    return apiSuccess(stat, 'Stat updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(req)
    await deleteDocument('site_stats', params.id)
    revalidatePublic('site_stats')
    return apiSuccess(null, 'Stat deleted')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    if (body._method === 'DELETE') {
      await requireAdmin(req)
      await deleteDocument('site_stats', params.id)
      revalidatePublic('site_stats')
      return apiSuccess(null, 'Stat deleted')
    }
    await requireAdmin(req)
    const stat = await updateDocument('site_stats', params.id, mapFormToDb('site_stats', body))
    if (!stat) return apiError('Not found', 404)
    revalidatePublic('site_stats')
    return apiSuccess(stat, 'Stat updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

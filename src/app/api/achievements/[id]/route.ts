import { NextRequest } from 'next/server'
import { getDocument, updateDocument, deleteDocument } from '@/lib/supabase/db'
import { revalidatePublic } from '@/lib/revalidate'
import { requireAdmin, apiSuccess, apiError, mapFormToDb, isAdminRequest } from '@/lib/supabase/helpers'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const achievement = await getDocument('achievements', params.id)
    if (!achievement) return apiError('Achievement not found', 404)
    if (achievement.is_published === false && !(await isAdminRequest(request))) return apiError('Achievement not found', 404)
    return apiSuccess(achievement)
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(request)
    const body = await request.json()
    const achievement = await updateDocument('achievements', params.id, mapFormToDb('achievements', body))
    if (!achievement) return apiError('Achievement not found', 404)
    revalidatePublic('achievements')
    return apiSuccess(achievement, 'Achievement updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(request)
    await deleteDocument('achievements', params.id)
    revalidatePublic('achievements')
    return apiSuccess(null, 'Achievement deleted')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    if (body._method === 'DELETE') {
      await requireAdmin(request)
      await deleteDocument('achievements', params.id)
      revalidatePublic('achievements')
      return apiSuccess(null, 'Achievement deleted')
    }
    await requireAdmin(request)
    const achievement = await updateDocument('achievements', params.id, mapFormToDb('achievements', body))
    if (!achievement) return apiError('Achievement not found', 404)
    revalidatePublic('achievements')
    return apiSuccess(achievement, 'Achievement updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

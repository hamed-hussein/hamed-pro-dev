import { NextRequest } from 'next/server'
import { getDocument, updateDocument, deleteDocument } from '@/lib/supabase/db'
import { revalidatePublic } from '@/lib/revalidate'
import { requireAdmin, apiSuccess, apiError, mapFormToDb, isAdminRequest } from '@/lib/supabase/helpers'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const skill = await getDocument('skills', params.id)
    if (!skill) return apiError('Skill not found', 404)
    if (skill.is_published === false && !(await isAdminRequest(request))) return apiError('Skill not found', 404)
    return apiSuccess(skill)
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(request)
    const body = await request.json()
    const skill = await updateDocument('skills', params.id, mapFormToDb('skills', body))
    if (!skill) return apiError('Skill not found', 404)
    revalidatePublic('skills')
    return apiSuccess(skill, 'Skill updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(request)
    await deleteDocument('skills', params.id)
    revalidatePublic('skills')
    return apiSuccess(null, 'Skill deleted')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    if (body._method === 'DELETE') {
      await requireAdmin(request)
      await deleteDocument('skills', params.id)
      revalidatePublic('skills')
      return apiSuccess(null, 'Skill deleted')
    }
    await requireAdmin(request)
    const skill = await updateDocument('skills', params.id, mapFormToDb('skills', body))
    if (!skill) return apiError('Skill not found', 404)
    revalidatePublic('skills')
    return apiSuccess(skill, 'Skill updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

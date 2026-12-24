import { NextRequest } from 'next/server'
import { getDocument, updateDocument, deleteDocument } from '@/lib/supabase/db'
import { revalidatePublic } from '@/lib/revalidate'
import { requireAdmin, apiSuccess, apiError, mapFormToDb, isAdminRequest } from '@/lib/supabase/helpers'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const project = await getDocument('projects', params.id)
    if (!project) return apiError('Project not found', 404)
    if (project.is_published === false && !(await isAdminRequest(req))) return apiError('Project not found', 404)
    return apiSuccess(project)
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(req)
    const body = await req.json()
    const project = await updateDocument('projects', params.id, mapFormToDb('projects', body))
    if (!project) return apiError('Project not found', 404)
    revalidatePublic('projects')
    return apiSuccess(project, 'Project updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(req)
    await deleteDocument('projects', params.id)
    revalidatePublic('projects')
    return apiSuccess(null, 'Project deleted')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    if (body._method === 'DELETE') {
      await requireAdmin(req)
      await deleteDocument('projects', params.id)
      revalidatePublic('projects')
      return apiSuccess(null, 'Project deleted')
    }
    await requireAdmin(req)
    const project = await updateDocument('projects', params.id, mapFormToDb('projects', body))
    if (!project) return apiError('Project not found', 404)
    revalidatePublic('projects')
    return apiSuccess(project, 'Project updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

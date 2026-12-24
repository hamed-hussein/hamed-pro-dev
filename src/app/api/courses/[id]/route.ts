import { NextRequest } from 'next/server'
import { getDocument, updateDocument, deleteDocument, getDocuments } from '@/lib/supabase/db'
import { revalidatePublic } from '@/lib/revalidate'
import { requireAdmin, apiSuccess, apiError, mapFormToDb, isAdminRequest } from '@/lib/supabase/helpers'
import { parseJsonBody } from '@/lib/validate'
import { courseUpdateSchema } from '@/lib/schemas'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const course = await getDocument('courses', params.id)
    if (!course) return apiError('Course not found', 404)
    // Drafts are admin-only: anonymous visitors and students get a 404,
    // admins (editing / previewing) see the full row and all its lessons.
    const isAdmin = await isAdminRequest(req)
    if (!isAdmin && course.is_published === false) return apiError('Course not found', 404)
    const lessonFilters: any[] = [{ field: 'course_id', operator: 'eq', value: params.id }]
    if (!isAdmin) lessonFilters.push({ field: 'is_published', operator: 'eq', value: true })
    const lessons = await getDocuments('lessons', { filters: lessonFilters, orderBy: { field: 'order_index', direction: 'asc' } })
    return apiSuccess({ ...course, lessons })
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(req)
    const parsed = await parseJsonBody(req, courseUpdateSchema)
    if (!parsed.ok) return parsed.response
    const body = parsed.raw
    const course = await updateDocument('courses', params.id, mapFormToDb('courses', body))
    if (!course) return apiError('Course not found', 404)
    revalidatePublic('courses')
    return apiSuccess(course, 'Course updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(req)
    await deleteDocument('courses', params.id)
    revalidatePublic('courses')
    return apiSuccess(null, 'Course deleted')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const raw = await req.json().catch(() => ({}))
    if (raw._method === 'DELETE') {
      await requireAdmin(req)
      await deleteDocument('courses', params.id)
      revalidatePublic('courses')
      return apiSuccess(null, 'Course deleted')
    }
    await requireAdmin(req)
    const parsed = courseUpdateSchema.safeParse(raw)
    if (!parsed.success) return apiError(parsed.error.issues[0].message, 400)
    const body = raw
    const course = await updateDocument('courses', params.id, mapFormToDb('courses', body))
    if (!course) return apiError('Course not found', 404)
    revalidatePublic('courses')
    return apiSuccess(course, 'Course updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

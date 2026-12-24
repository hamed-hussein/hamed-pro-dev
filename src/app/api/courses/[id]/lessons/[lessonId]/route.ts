import { NextRequest } from 'next/server'
import { getDocument, updateDocument, deleteDocument } from '@/lib/supabase/db'
import { revalidatePublic } from '@/lib/revalidate'
import { requireAdmin, apiSuccess, apiError, mapFormToDb, isAdminRequest } from '@/lib/supabase/helpers'
import { validateLessonVideo } from '@/lib/utils/video'
import { parseJsonBody } from '@/lib/validate'
import { lessonUpdateSchema } from '@/lib/schemas'

// Validate + normalise a lesson update that touches its type or video URL.
// Partial updates that don't mention the video are left alone.
function withVideoValidation(body: Record<string, any>): { data: Record<string, any>; error?: string } {
  const mapped = mapFormToDb('lessons', body)
  if (!('type' in mapped) && !('video_url' in mapped)) return { data: mapped }
  const video = validateLessonVideo(mapped.type, mapped.video_url)
  if ('error' in video) return { data: mapped, error: video.error }
  mapped.video_url = video.video_url
  return { data: mapped }
}

export async function GET(req: NextRequest, { params }: { params: { id: string; lessonId: string } }) {
  try {
    const lesson = await getDocument('lessons', params.lessonId)
    if (!lesson) return apiError('Lesson not found', 404)
    // Draft lessons are admin-only.
    if (lesson.is_published === false && !(await isAdminRequest(req))) return apiError('Lesson not found', 404)
    return apiSuccess(lesson)
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string; lessonId: string } }) {
  try {
    await requireAdmin(req)
    const body = await req.json()
    const { data, error } = withVideoValidation(body)
    if (error) return apiError(error, 400)
    const lesson = await updateDocument('lessons', params.lessonId, data)
    if (!lesson) return apiError('Lesson not found', 404)
    revalidatePublic('lessons')
    return apiSuccess(lesson, 'Lesson updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string; lessonId: string } }) {
  try {
    await requireAdmin(req)
    await deleteDocument('lessons', params.lessonId)
    revalidatePublic('lessons')
    return apiSuccess(null, 'Lesson deleted')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string; lessonId: string } }) {
  try {
    // Peek at _method first; only non-DELETE updates go through schema validation.
    const raw = await req.json().catch(() => ({}))
    if (raw._method === 'DELETE') {
      await requireAdmin(req)
      await deleteDocument('lessons', params.lessonId)
      revalidatePublic('lessons')
      return apiSuccess(null, 'Lesson deleted')
    }
    await requireAdmin(req)
    const parsed = lessonUpdateSchema.safeParse(raw)
    if (!parsed.success) return apiError(parsed.error.issues[0].message, 400)
    const body = raw
    const { data, error } = withVideoValidation(body)
    if (error) return apiError(error, 400)
    const lesson = await updateDocument('lessons', params.lessonId, data)
    if (!lesson) return apiError('Lesson not found', 404)
    revalidatePublic('lessons')
    return apiSuccess(lesson, 'Lesson updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

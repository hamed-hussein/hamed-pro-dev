import { NextRequest } from 'next/server'
import { getDocuments, createDocument, uniqueSlug } from '@/lib/supabase/db'
import { revalidatePublic } from '@/lib/revalidate'
import { requireAdmin, apiSuccess, apiError, mapFormToDb, resolveCourseId, isAdminRequest } from '@/lib/supabase/helpers'
import { generateSlug } from '@/lib/utils/slug'
import { validateLessonVideo } from '@/lib/utils/video'
import { parseJsonBody } from '@/lib/validate'
import { lessonWriteSchema } from '@/lib/schemas'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    // params.id may be a course slug (public pages) or UUID (admin) — resolve first.
    const courseId = await resolveCourseId(params.id)
    if (!courseId) return apiSuccess([])
    // Public callers only ever see published lessons. Admins (and ?all=true)
    // see drafts too — ?all=true without an admin session is a 403.
    const showAll = new URL(req.url).searchParams.get('all') === 'true'
    const isAdmin = await isAdminRequest(req)
    if (showAll && !isAdmin) return apiError('Unauthorized', 403)
    const filters: any[] = [{ field: 'course_id', operator: 'eq', value: courseId }]
    if (!isAdmin) filters.push({ field: 'is_published', operator: 'eq', value: true })
    const lessons = await getDocuments('lessons', { filters, orderBy: { field: 'order_index', direction: 'asc' } })
    return apiSuccess(lessons)
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(req)
    const parsed = await parseJsonBody(req, lessonWriteSchema)
    if (!parsed.ok) return parsed.response
    const body = parsed.raw

    // Accept a course UUID or slug, but always store the real UUID — otherwise
    // the FK insert fails or lessons get orphaned under a slug "id".
    const courseId = await resolveCourseId(params.id)
    if (!courseId) return apiError('Course not found', 404)

    // Place the new lesson after the current last lesson (max, not count —
    // count collides after deletions).
    const existing = await getDocuments('lessons', {
      filters: [{ field: 'course_id', operator: 'eq', value: courseId }],
      orderBy: { field: 'order_index', direction: 'desc' },
      limit: 1,
    })
    const nextOrder = ((existing[0]?.order_index as number) || 0) + 1

    // Slugs are UNIQUE per course — dedupe repeated titles (e.g. two
    // "Introduction" lessons) instead of failing the insert.
    const slug = await uniqueSlug('lessons', body.slug || generateSlug(body.title), {
      scopeField: 'course_id',
      scopeValue: courseId,
    })

    // Reject a "video" lesson with no playable video (or an unplayable link)
    // instead of saving a lesson that shows no player to students, and store
    // the canonical embed URL so the player never has to guess the format.
    const mapped = mapFormToDb('lessons', body)
    const video = validateLessonVideo(mapped.type, mapped.video_url)
    if ('error' in video) return apiError(video.error, 400)
    mapped.video_url = video.video_url

    const lesson = await createDocument('lessons', {
      ...mapped,
      slug,
      course_id: courseId,
      order_index: nextOrder,
    })
    revalidatePublic('lessons')
    return apiSuccess(lesson, 'Lesson created')
  } catch (error: any) {
    console.error('[lessons] create failed:', error)
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

import { NextRequest } from 'next/server'
import { getDocuments, createDocument, updateDocument } from '@/lib/supabase/db'
import { getCurrentUser, requireAdmin, apiSuccess, apiError, resolveCourseId } from '@/lib/supabase/helpers'
import { parseJsonBody } from '@/lib/validate'
import { z } from 'zod'

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(3).max(2000),
})

/**
 * GET — public: approved reviews for a course + aggregate (count + average).
 * DELETE ?reviewId=… — admin moderation (reject/remove).
 */
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const courseId = await resolveCourseId(params.id)
    if (!courseId) return apiError('Course not found', 404)
    const rows = await getDocuments('course_reviews', {
      filters: [
        { field: 'course_id', operator: 'eq', value: courseId },
        { field: 'status', operator: 'eq', value: 'approved' },
      ],
      orderBy: { field: 'created_at', direction: 'desc' },
      limit: 50,
    })
    // Author display names via profiles (batch read, best effort).
    const authorIds = [...new Set(rows.map((r: any) => r.user_id))]
    const authors = authorIds.length
      ? await getDocuments('profiles', { filters: [{ field: 'id', operator: 'in', value: authorIds }], select: 'id, name, avatar_url' }).catch(() => [])
      : []
    const authorById = new Map(authors.map((a: any) => [a.id, a]))
    const reviews = rows.map((r: any) => ({
      ...r,
      author: authorById.get(r.user_id) ?? null,
    }))
    const average = reviews.length ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length : 0
    return apiSuccess({ reviews, count: reviews.length, average: Math.round(average * 10) / 10 })
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

/**
 * POST — authenticated students who are enrolled in the course may submit
 * one review (unique per user+course). New reviews start 'pending' until
 * an admin approves them.
 */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser(req)
    if (!user) return apiError('Unauthorized', 401)

    const parsed = await parseJsonBody(req, reviewSchema)
    if (!parsed.ok) return parsed.response

    const courseId = await resolveCourseId(params.id)
    if (!courseId) return apiError('Course not found', 404)

    const enrollments = await getDocuments('enrollments', {
      filters: [
        { field: 'user_id', operator: 'eq', value: user.uid },
        { field: 'course_id', operator: 'eq', value: courseId },
      ],
    })
    if (enrollments.length === 0) return apiError('Enroll in this course to leave a review', 403)

    const existing = await getDocuments('course_reviews', {
      filters: [
        { field: 'course_id', operator: 'eq', value: courseId },
        { field: 'user_id', operator: 'eq', value: user.uid },
      ],
    })
    if (existing.length > 0) return apiError('You have already reviewed this course', 409)

    const review = await createDocument('course_reviews', {
      course_id: courseId,
      user_id: user.uid,
      rating: parsed.data.rating,
      title: parsed.data.title || null,
      body: parsed.data.body,
      status: 'pending',
    })
    return apiSuccess(review, 'Review submitted — it will appear once approved')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin(req)
    const reviewId = new URL(req.url).searchParams.get('reviewId')
    if (!reviewId) return apiError('reviewId is required', 400)
    const row = await updateDocument('course_reviews', reviewId, { status: 'rejected' })
    if (!row) return apiError('Review not found', 404)
    return apiSuccess(row, 'Review rejected')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

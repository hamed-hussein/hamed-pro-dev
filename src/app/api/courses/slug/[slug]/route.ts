import { NextRequest } from 'next/server'
import { getDocuments } from '@/lib/supabase/db'
import { apiSuccess, apiError } from '@/lib/supabase/helpers'

// Public: fetch a single *published* course by its slug. Drafts 404 here —
// admins preview drafts via /api/courses/[id], never via the public slug.
export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const rows = await getDocuments('courses', {
      filters: [
        { field: 'slug', operator: 'eq', value: params.slug },
        { field: 'is_published', operator: 'eq', value: true },
      ],
      limit: 1,
    })
    if (rows && rows.length > 0) {
      // Never ship quiz answers to the browser — the final quiz is graded
      // server-side by /api/enrollments/[id]/complete. (Admin edit uses
      // /api/courses/[id], which still returns the full row.)
      const { final_quiz, ...rest } = rows[0]
      const safeFinalQuiz = Array.isArray(final_quiz)
        ? final_quiz.map(({ correctIndex, explanation, ...q }: any) => q)
        : final_quiz
      return apiSuccess({ ...rest, final_quiz: safeFinalQuiz, price: 'Free' })
    }
  } catch {
    // fall through to 404
  }
  return apiError('Course not found', 404)
}

import { NextRequest } from 'next/server'
import { getDocuments, updateDocument, getDocument } from '@/lib/supabase/db'
import { getCurrentUser, apiSuccess, apiError } from '@/lib/supabase/helpers'
import { parseJsonBody } from '@/lib/validate'
import { completeSchema } from '@/lib/schemas'
import { sendEmail, quizResultEmailHtml } from '@/lib/email'
import { awardXp, XP } from '@/lib/gamification'
import { issueCertificate } from '@/lib/certificates'

// Final assessment: grade the course final quiz and issue the certificate on pass.
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser(req)
    if (!user) return apiError('Unauthorized', 401)

    const enrollmentId = params.id
    const enrollment = await getDocument('enrollments', enrollmentId)
    if (!enrollment || enrollment.user_id !== user.uid) return apiError('Enrollment not found', 404)

    const course = await getDocument('courses', enrollment.course_id)
    const finalQuiz = course?.final_quiz || []
    if (finalQuiz.length === 0) return apiError('This course has no final assessment', 400)

    // Verify all lessons are complete before the final assessment.
    const lessons = await getDocuments('lessons', {
      filters: [
        { field: 'course_id', operator: 'eq', value: enrollment.course_id },
        { field: 'is_published', operator: 'eq', value: true },
      ],
    })
    const progress = await getDocuments('lesson_progress', {
      filters: [
        { field: 'user_id', operator: 'eq', value: user.uid },
        { field: 'course_id', operator: 'eq', value: enrollment.course_id },
        { field: 'completed', operator: 'eq', value: true },
      ],
    })
    if (progress.length < lessons.length) return apiError('Complete all lessons first', 403)

    const parsed = await parseJsonBody(req, completeSchema)
    if (!parsed.ok) return parsed.response
    const { answers } = parsed.data
    if (!Array.isArray(answers) || answers.length < finalQuiz.length) {
      return apiError('Please answer all final quiz questions', 400)
    }

    let correct = 0
    finalQuiz.forEach((q: any, i: number) => {
      if (Number(answers[i]) === Number(q.correctIndex)) correct++
    })
    const score = Math.round((correct / finalQuiz.length) * 100)
    const passed = score >= 70

    if (!passed) {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
      sendEmail({
        to: user.email || '',
        subject: `Final assessment result: ${score}%`,
        html: quizResultEmailHtml(user.name || 'Student', score, false, course?.title || 'Course', `${baseUrl}/dashboard`),
      }).catch(() => {})
      return apiSuccess({ passed: false, score }, 'Final quiz not passed yet')
    }

    await awardXp(user.uid, XP.FINAL_QUIZ_PASS, 'final_quiz_pass', { course_id: enrollment.course_id })

    const updatedEnrollment = await updateDocument('enrollments', enrollmentId, {
      progress: 100,
      status: 'completed',
      completed_at: new Date().toISOString(),
    })

    const issued = await issueCertificate({
      userId: user.uid,
      email: user.email,
      name: user.name,
      courseId: enrollment.course_id,
      courseTitle: course?.title || 'Course',
      enrollmentId,
      score,
    })
    const certificateNumber = issued.certificateNumber

    return apiSuccess({ passed: true, score, certificateNumber, enrollment: updatedEnrollment }, 'Certificate issued')
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

import { getDocuments, createDocument } from '@/lib/supabase/db'
import { sendEmail, certificateEmailHtml } from '@/lib/email'
import { awardXp, XP } from '@/lib/gamification'
import { generateCertificatePdf } from '@/lib/certificate-pdf'

export interface IssueCertificateInput {
  userId: string
  email?: string | null
  name?: string | null
  courseId: string
  courseTitle: string
  enrollmentId: string
  /** Final-quiz score, or null when the course has no final quiz. */
  score?: number | null
}

export interface IssuedCertificate {
  certificateNumber: string
  /** False when a certificate already existed (idempotent re-submission). */
  created: boolean
}

function newCertificateNumber(): string {
  return `HH-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
}

async function findExisting(userId: string, courseId: string) {
  const certs = await getDocuments('certificates', {
    filters: [
      { field: 'user_id', operator: 'eq', value: userId },
      { field: 'course_id', operator: 'eq', value: courseId },
    ],
  }).catch(() => [] as any[])
  return certs[0] ?? null
}

/**
 * Issue a certificate exactly once per (user, course).
 *
 * The check-then-insert is race-prone under double-clicks, so a unique
 * constraint on (user_id, course_id) is added in
 * supabase/migrations/0002_certificates_comments.sql; on a unique-violation
 * (Postgres 23505) we re-read and return the certificate that won the race
 * instead of failing. XP and the email are only sent for a fresh issue.
 */
export async function issueCertificate(input: IssueCertificateInput): Promise<IssuedCertificate> {
  const existing = await findExisting(input.userId, input.courseId)
  if (existing) return { certificateNumber: existing.certificate_number, created: false }

  const recipientName = input.name || input.email || 'Student'
  const issueDate = new Date().toISOString().slice(0, 10)
  const certificateNumber = newCertificateNumber()

  try {
    await createDocument('certificates', {
      certificate_number: certificateNumber,
      user_id: input.userId,
      course_id: input.courseId,
      enrollment_id: input.enrollmentId,
      recipient_name: recipientName,
      course_title: input.courseTitle,
      score: input.score ?? null,
      issue_date: issueDate,
      is_verified: true,
    })
  } catch (error: any) {
    const isUniqueViolation =
      error?.code === '23505' || /duplicate key|unique constraint/i.test(String(error?.message || ''))
    if (isUniqueViolation) {
      const winner = await findExisting(input.userId, input.courseId)
      if (winner) return { certificateNumber: winner.certificate_number, created: false }
    }
    throw error
  }

  await awardXp(input.userId, XP.COURSE_COMPLETE + XP.CERTIFICATE_EARNED, 'course_complete', { course_id: input.courseId })

  // Notify the student with the certificate PDF attached (best-effort).
  if (input.email) {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://hamedhussein.is-a.dev'
    let attachments: { filename: string; content: string; type: string }[] | undefined
    try {
      const pdf = await generateCertificatePdf({
        recipientName,
        courseTitle: input.courseTitle,
        certificateNumber,
        issueDate,
        score: input.score ?? null,
      })
      attachments = [{
        filename: `certificate-${certificateNumber}.pdf`,
        content: pdf.toString('base64'),
        type: 'application/pdf',
      }]
    } catch {
      // PDF generation failed — still send the plain notification.
    }
    sendEmail({
      to: input.email,
      subject: `Your certificate for ${input.courseTitle} is ready 🎉`,
      html: certificateEmailHtml(recipientName, input.courseTitle, `${baseUrl}/verify/${certificateNumber}`),
      attachments,
    }).catch(() => {})
  }

  return { certificateNumber, created: true }
}

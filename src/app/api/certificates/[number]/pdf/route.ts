import { NextRequest, NextResponse } from 'next/server'
import { getDocuments } from '@/lib/supabase/db'
import { apiError } from '@/lib/supabase/helpers'
import { generateCertificatePdf } from '@/lib/certificate-pdf'

// Public: download a verified certificate as a real PDF.
// Same visibility rule as GET /api/certificates/[number] — revoked
// certificates return 404, and no user_id is ever exposed.
export async function GET(req: NextRequest, { params }: { params: { number: string } }) {
  try {
    const rows = await getDocuments('certificates', {
      filters: [
        { field: 'certificate_number', operator: 'eq', value: params.number },
        { field: 'is_verified', operator: 'eq', value: true },
      ],
    })
    const cert = rows[0]
    if (!cert) return apiError('Certificate not found or revoked', 404)

    const pdf = await generateCertificatePdf({
      recipientName: cert.recipient_name,
      courseTitle: cert.course_title,
      certificateNumber: cert.certificate_number,
      issueDate: cert.issue_date,
      score: cert.score ?? null,
    })

    // ?download=1 forces a file download; otherwise open inline in the browser.
    const asAttachment = new URL(req.url).searchParams.get('download') === '1'
    return new NextResponse(Buffer.from(pdf), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${asAttachment ? 'attachment' : 'inline'}; filename="certificate-${cert.certificate_number}.pdf"`,
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch (error) {
    console.error('[certificates/pdf] failed:', error)
    return apiError('Internal server error', 500)
  }
}

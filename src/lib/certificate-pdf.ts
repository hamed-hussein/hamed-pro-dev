import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import QRCode from 'qrcode'

export interface CertificatePdfData {
  recipientName: string
  courseTitle: string
  certificateNumber: string
  issueDate: string
  score?: number | null
}

/**
 * Render a certificate as a real, downloadable PDF (A4 landscape).
 * Server-side only — used by GET /api/certificates/[number]/pdf and by the
 * certificate email. The verify link is embedded as a scannable QR code.
 */
export async function generateCertificatePdf(data: CertificatePdfData): Promise<Buffer> {
  const doc = await PDFDocument.create()
  const page = doc.addPage([842, 595]) // A4 landscape (points)
  const { width, height } = page.getSize()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const italic = await doc.embedFont(StandardFonts.HelveticaOblique)

  const violet = rgb(0.49, 0.29, 0.93)
  const dark = rgb(0.12, 0.12, 0.18)
  const muted = rgb(0.42, 0.42, 0.5)

  const innerWidth = width - 96 // inside the double border
  const maxSize = (text: string, f: typeof font, size: number) =>
    f.widthOfTextAtSize(text, size) <= innerWidth
      ? size
      : Math.max(10, Math.floor(size * (innerWidth / f.widthOfTextAtSize(text, size))))

  const centered = (
    text: string,
    y: number,
    opts: { size?: number; f?: typeof font; color?: ReturnType<typeof rgb> } = {},
  ) => {
    const size = maxSize(text, opts.f ?? font, opts.size ?? 12)
    const f = opts.f ?? font
    page.drawText(text, { x: (width - f.widthOfTextAtSize(text, size)) / 2, y, size, font: f, color: opts.color ?? dark })
  }

  // Double border, echoing the on-screen certificate.
  page.drawRectangle({ x: 24, y: 24, width: width - 48, height: height - 48, borderColor: violet, borderWidth: 2.5 })
  page.drawRectangle({ x: 34, y: 34, width: width - 68, height: height - 68, borderColor: rgb(0.85, 0.8, 1), borderWidth: 1 })

  // Parse date-only values (YYYY-MM-DD) as local dates so the day never
  // shifts with the server's timezone.
  const issued = /^\d{4}-\d{2}-\d{2}$/.test(data.issueDate)
    ? new Date(`${data.issueDate}T12:00:00`)
    : new Date(data.issueDate)
  const issuedLabel = issued.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  centered('CERTIFICATE OF COMPLETION', height - 95, { size: 13, f: bold, color: violet })
  centered('This is to certify that', height - 125, { size: 12, color: muted })
  centered(data.recipientName, height - 175, { size: 32, f: bold, color: rgb(0.42, 0.23, 0.75) })
  centered('has successfully completed the course', height - 205, { size: 12, color: muted })

  // Long course titles wrap onto a second line instead of overflowing.
  const titleWords = data.courseTitle.split(/\s+/)
  const titleLines: string[] = []
  let line = ''
  for (const word of titleWords) {
    const candidate = line ? `${line} ${word}` : word
    if (bold.widthOfTextAtSize(candidate, 20) <= innerWidth || !line) {
      line = candidate
    } else {
      titleLines.push(line)
      line = word
    }
  }
  if (line) titleLines.push(line)
  titleLines.slice(0, 2).forEach((titleLine, i) => {
    centered(titleLine, height - 240 - i * 26, { size: 20, f: bold })
  })

  const meta: string[] = [`Issued on: ${issuedLabel}`, `Certificate ID: ${data.certificateNumber}`]
  if (data.score !== null && data.score !== undefined) meta.push(`Score: ${data.score}%`)
  centered(meta.join('    ·    '), height - 300, { size: 11, color: muted })

  // QR code linking to public verification.
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://hamedhussein.is-a.dev'
  const verifyUrl = `${baseUrl.replace(/\/+$/, '')}/verify/${data.certificateNumber}`
  try {
    const qrPng = await QRCode.toBuffer(verifyUrl, { width: 110, margin: 2 })
    const qr = await doc.embedPng(qrPng)
    const qrSize = 110
    page.drawImage(qr, { x: width / 2 - qrSize / 2, y: 92, width: qrSize, height: qrSize })
    centered('Scan to verify', 78, { size: 9, color: muted })
  } catch {
    // QR is decorative — the certificate is still valid without it.
  }

  // Issuer signature block.
  page.drawLine({ start: { x: width - 220, y: 110 }, end: { x: width - 80, y: 110 }, color: rgb(0.7, 0.7, 0.75), thickness: 1 })
  page.drawText('Hamed Hussein', { x: width - 215, y: 118, size: 14, font: italic })
  page.drawText('Fullstack & AI/ML Engineer', { x: width - 215, y: 94, size: 9, font, color: muted })
  page.drawText('Verified', { x: 80, y: 118, size: 12, font: bold, color: rgb(0.09, 0.6, 0.3) })
  page.drawText(`Verify at ${verifyUrl.replace(/^https?:\/\//, '')}`, { x: 80, y: 94, size: 9, font, color: muted })

  const bytes = await doc.save()
  return Buffer.from(bytes)
}

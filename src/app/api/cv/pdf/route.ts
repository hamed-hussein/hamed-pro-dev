import { NextResponse } from 'next/server'
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import { getDocuments } from '@/lib/supabase/db'

/**
 * GET /api/cv/pdf — a real, generated CV PDF built from the admin-editable
 * settings (name, title, location, contact, bio, socials) plus the static
 * experience/education/skills content shown on /cv. Public: the CV is a
 * public-facing document, like the verify pages.
 */

const EXPERIENCE = [
  { role: 'Fullstack Developer', company: 'Kwanda Facility', period: '2021 — Present', desc: 'Building enterprise systems and digital solutions for Rwandan businesses.' },
  { role: 'Frontend Developer', company: 'TechStart Rwanda', period: '2020 — 2021', desc: 'Developed responsive web interfaces and contributed to the design system.' },
]

const EDUCATION = [
  { degree: 'Computer Science', school: 'University of Rwanda', desc: 'Focus on software engineering and AI/ML.' },
]

const SKILLS = ['React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'MongoDB', 'PostgreSQL', 'Docker', 'AI/ML', 'AWS']

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    if ((line + ' ' + word).trim().length > maxChars && line) {
      lines.push(line.trim())
      line = word
    } else {
      line += ' ' + word
    }
  }
  if (line.trim()) lines.push(line.trim())
  return lines
}

export async function GET() {
  try {
    const rows = await getDocuments('settings', { limit: 1 }).catch(() => [])
    const s: any = rows[0] || {}

    const doc = await PDFDocument.create()
    const page = doc.addPage([595, 842]) // A4
    const helvetica = await doc.embedFont(StandardFonts.Helvetica)
    const helveticaBold = await doc.embedFont(StandardFonts.HelveticaBold)
    const { width, height } = page.getSize()
    const margin = 56
    let y = height - margin

    const draw = (text: string, size: number, font = helvetica, color = rgb(0.1, 0.1, 0.15), indent = 0) => {
      page.drawText(text, { x: margin + indent, y, size, font, color })
      y -= size + 6
    }
    const heading = (text: string) => {
      y -= 8
      draw(text, 14, helveticaBold, rgb(0.42, 0.27, 0.93))
      page.drawLine({ start: { x: margin, y: y + 2 }, end: { x: width - margin, y: y + 2 }, thickness: 1, color: rgb(0.8, 0.8, 0.85) })
      y -= 4
    }

    draw(s.hero_name || 'Hamed Hussein', 26, helveticaBold)
    draw(s.hero_title || 'Fullstack & AI/ML Engineer', 13, helvetica, rgb(0.42, 0.27, 0.93))
    const contact = [s.location || 'Kigali, Rwanda', s.contact_email || 'hello@hamedpro.rw']
      .filter(Boolean).join('  •  ')
    draw(contact, 10, helvetica, rgb(0.4, 0.42, 0.5))
    const socials: Record<string, string> = s.social_links || {}
    const socialLine = Object.entries(socials).filter(([, v]) => typeof v === 'string' && v.trim()).map(([, v]) => v).join('  •  ')
    if (socialLine) draw(socialLine, 9, helvetica, rgb(0.4, 0.42, 0.5))

    heading('Profile')
    for (const line of wrapText(s.description || 'I build modern web applications, mobile apps, and AI-powered solutions. Passionate about creating technology that makes a difference in Africa and beyond.', 95)) {
      draw(line, 10)
    }

    heading('Experience')
    for (const job of EXPERIENCE) {
      draw(`${job.role} — ${job.company}`, 11, helveticaBold)
      draw(job.period, 9, helvetica, rgb(0.4, 0.42, 0.5))
      for (const line of wrapText(job.desc, 95)) draw(line, 10, helvetica, rgb(0.25, 0.25, 0.3))
    }

    heading('Skills')
    draw(SKILLS.join('  •  '), 10)

    heading('Education')
    for (const edu of EDUCATION) {
      draw(edu.degree, 11, helveticaBold)
      draw(`${edu.school} — ${edu.desc}`, 10, helvetica, rgb(0.25, 0.25, 0.3))
    }

    const bytes = await doc.save()
    return new NextResponse(Buffer.from(bytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="Hamed-Hussein-CV.pdf"',
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch (error: any) {
    console.error('[cv/pdf] failed:', error)
    return NextResponse.json({ success: false, error: 'Could not generate CV' }, { status: 500 })
  }
}

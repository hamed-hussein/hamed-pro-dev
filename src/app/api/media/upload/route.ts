import { NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { getCurrentUser, apiSuccess, apiError } from '@/lib/supabase/helpers'

const MAX_BYTES = 10 * 1024 * 1024

interface DetectedType {
  extension: string
  contentType: string
}

/**
 * Detect the real file type from magic bytes — never trust the client-sent
 * `file.type` or the filename extension. SVG/HTML/JS are deliberately
 * rejected: public storage URLs would serve them inline and scriptable.
 */
function detectFileType(buffer: Buffer): DetectedType | null {
  const startsWith = (bytes: number[]) => bytes.every((b, i) => buffer[i] === b)
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { extension: 'png', contentType: 'image/png' }
  if (startsWith([0xff, 0xd8, 0xff])) return { extension: 'jpg', contentType: 'image/jpeg' }
  if (startsWith([0x47, 0x49, 0x46, 0x38])) return { extension: 'gif', contentType: 'image/gif' }
  if (startsWith([0x25, 0x50, 0x44, 0x46, 0x2d])) return { extension: 'pdf', contentType: 'application/pdf' }
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return { extension: 'webp', contentType: 'image/webp' }
  }
  if (startsWith([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70])) return { extension: 'mp4', contentType: 'video/mp4' }
  if (startsWith([0x1a, 0x45, 0xdf, 0xa3])) return { extension: 'webm', contentType: 'video/webm' }
  return null
}

/** Only safe folder segments; admin-supplied folders are sanitised, not trusted. */
function sanitizeFolder(raw: unknown): string {
  const segments = String(raw || 'general')
    .split('/')
    .map(s => s.trim().toLowerCase().replace(/[^a-z0-9_-]/g, ''))
    .filter(Boolean)
    .slice(0, 4)
  return segments.length > 0 ? segments.join('/') : 'general'
}

export async function POST(req: NextRequest) {
  try {
    // Authenticated users may upload (admins anywhere; users only to their own folder).
    const user = await getCurrentUser(req)
    if (!user) return apiError('Unauthorized', 401)

    const formData = await req.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return apiError('No file provided', 400)
    }

    if (file.size === 0) return apiError('File is empty', 400)
    if (file.size > MAX_BYTES) {
      return apiError('File too large. Max 10MB', 400)
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const detected = detectFileType(buffer)
    if (!detected) {
      return apiError('Only PNG, JPEG, GIF, WebP, PDF, MP4, or WebM files are allowed', 400)
    }

    const fileName = `${crypto.randomUUID()}.${detected.extension}`

    const isAdmin = user.role === 'admin'
    const folder = isAdmin ? sanitizeFolder(formData.get('folder')) : `users/${user.uid}`

    const supabase = createServiceClient()
    const { error } = await supabase.storage
      .from('uploads')
      .upload(`${folder}/${fileName}`, buffer, {
        contentType: detected.contentType,
        upsert: false,
      })

    if (error) {
      return apiError('Upload failed', 500)
    }

    const { data: { publicUrl } } = supabase.storage
      .from('uploads')
      .getPublicUrl(`${folder}/${fileName}`)

    return apiSuccess({ url: publicUrl, filename: file.name })
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

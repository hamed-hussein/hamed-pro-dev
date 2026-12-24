// Single source of truth for lesson video URLs.
//
// Admins paste links from many places (YouTube watch pages, youtu.be short
// links, Shorts, already-embedded URLs, Vimeo, or a direct .mp4 file). The old
// lesson player did `url.replace('watch?v=', 'embed/')`, which silently broke
// every other form. Everything that renders or saves a video goes through
// `parseVideoUrl` here, so a link that parses in the admin form is a link
// that plays for the student.

export type VideoKind = 'youtube' | 'vimeo' | 'file'

export interface ParsedVideo {
  kind: VideoKind
  /** Canonical URL to store in `lessons.video_url` (embed URL for hosts). */
  embedUrl: string
  /** Host video id (YouTube / Vimeo), when applicable. */
  id?: string
  /** Poster/thumbnail URL, when we can derive one. */
  thumbnailUrl?: string
}

const FILE_EXTENSIONS = ['mp4', 'webm', 'mov', 'ogg', 'm4v']

function youtubeIdFrom(url: URL): string | null {
  // https://www.youtube.com/watch?v=ID  (+ extra query params)
  const v = url.searchParams.get('v')
  if (v) return v
  // https://www.youtube.com/embed/ID, /shorts/ID, /live/ID, /v/ID
  const m = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?#]+)/)
  if (m) return m[1]
  return null
}

function vimeoIdFrom(url: URL): string | null {
  const m = url.pathname.match(/\/(\d{6,})(?:[/?#]|$)/)
  return m ? m[1] : null
}

/**
 * Parse any supported video URL. Returns null for empty / unrecognised input.
 * Accepts bare `youtu.be/ID` links and relative Supabase Storage paths for
 * direct files (e.g. `/uploads/.../lesson.mp4`).
 */
export function parseVideoUrl(raw: unknown): ParsedVideo | null {
  if (typeof raw !== 'string') return null
  const input = raw.trim()
  if (!input) return null

  // Relative path — only meaningful for direct video files.
  if (input.startsWith('/')) {
    const ext = input.split('.').pop()?.toLowerCase().split(/[?#]/)[0] || ''
    if (FILE_EXTENSIONS.includes(ext)) return { kind: 'file', embedUrl: input }
    return null
  }

  let url: URL
  try {
    url = new URL(input)
  } catch {
    return null
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null

  const host = url.hostname.toLowerCase().replace(/^www\./, '')

  if (host === 'youtu.be') {
    const id = url.pathname.replace(/^\//, '').split(/[/?#]/)[0]
    if (id) {
      return {
        kind: 'youtube',
        id,
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
        thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      }
    }
    return null
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    const id = youtubeIdFrom(url)
    if (!id) return null
    return {
      kind: 'youtube',
      id,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    }
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com' || host.endsWith('.vimeo.com')) {
    const id = vimeoIdFrom(url)
    if (!id) return null
    return { kind: 'vimeo', id, embedUrl: `https://player.vimeo.com/video/${id}` }
  }

  // Direct video file (Supabase Storage public URL, CDN, …)
  const ext = url.pathname.split('.').pop()?.toLowerCase() || ''
  if (FILE_EXTENSIONS.includes(ext)) {
    return { kind: 'file', embedUrl: input }
  }

  return null
}

/** True when `raw` is a video link the player can actually play. */
export function isValidVideoUrl(raw: unknown): boolean {
  return parseVideoUrl(raw) !== null
}

/** The URL to store — canonical embed URL for hosts, original for files. */
export function normalizeVideoUrl(raw: unknown): string | null {
  return parseVideoUrl(raw)?.embedUrl ?? null
}

/**
 * Server-side guard for lesson writes (create + update).
 *
 * Returns `{ error }` when a video lesson has no video, or when a video URL
 * was supplied but cannot be played. Otherwise returns the normalised
 * `video_url` to store (null when the lesson has no video at all).
 */
export function validateLessonVideo(
  type: unknown,
  videoUrl: unknown,
): { error: string } | { video_url: string | null } {
  const parsed = parseVideoUrl(videoUrl)
  if (type === 'video' && !parsed) {
    return {
      error: 'A video lesson needs a video URL — paste a YouTube, Vimeo, or direct video file (.mp4/.webm) link.',
    }
  }
  if (videoUrl && typeof videoUrl === 'string' && videoUrl.trim() && !parsed) {
    return {
      error: 'That video URL is not playable. Paste a YouTube, Vimeo, or direct video file (.mp4/.webm) link.',
    }
  }
  return { video_url: parsed?.embedUrl ?? null }
}

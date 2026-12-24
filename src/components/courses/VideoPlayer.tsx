'use client'

import { parseVideoUrl } from '@/lib/utils/video'

interface VideoPlayerProps {
  /** Raw `lessons.video_url` value (YouTube, Vimeo, or direct file URL). */
  url?: string | null
  title: string
  /** When true and no playable video is stored, explain instead of showing nothing. */
  isVideoLesson?: boolean
}

/**
 * Renders a stored lesson video. Hosted videos (YouTube/Vimeo) become lazy
 * embed iframes; direct files (.mp4/.webm) use the native <video> player so
 * they work from Supabase Storage without an external host.
 */
export function VideoPlayer({ url, title, isVideoLesson = false }: VideoPlayerProps) {
  const parsed = parseVideoUrl(url)

  if (!parsed) {
    if (!isVideoLesson) return null
    return (
      <div className="aspect-video rounded-2xl mb-8 flex flex-col items-center justify-center gap-2 bg-surface-card border border-dashed border-border-primary text-center px-6">
        <p className="font-medium text-text-primary">No video added yet</p>
        <p className="text-sm text-text-muted">
          This lesson was saved without a video link. The admin can add a YouTube, Vimeo, or
          direct video file URL from the lesson editor.
        </p>
      </div>
    )
  }

  if (parsed.kind === 'file') {
    return (
      <div className="aspect-video rounded-2xl overflow-hidden mb-8 bg-black border border-border-primary">
        <video
          src={parsed.embedUrl}
          controls
          playsInline
          preload="metadata"
          className="w-full h-full"
          aria-label={title}
        />
      </div>
    )
  }

  return (
    <div className="aspect-video rounded-2xl overflow-hidden mb-8 bg-surface-card border border-border-primary">
      <iframe
        src={parsed.embedUrl}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="w-full h-full"
      />
    </div>
  )
}

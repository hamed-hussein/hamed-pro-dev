'use client'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { VideoPlayer } from './VideoPlayer'

interface LessonContentProps {
  content: string
  type: string
  youtubeUrl?: string
  /** Alias for `youtubeUrl` — the DB column is `video_url`. */
  videoUrl?: string
}

export function LessonContent({ content, type, youtubeUrl, videoUrl }: LessonContentProps) {
  const url = videoUrl || youtubeUrl
  return (
    <div className="space-y-6">
      {(type === 'video' || type === 'mixed' || url) && (
        <VideoPlayer url={url} title="Lesson video" isVideoLesson={type === 'video'} />
      )}
      {content && (
        <div className="prose prose-invert prose-headings:text-text-primary prose-p:text-text-secondary max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>{content}</ReactMarkdown>
        </div>
      )}
    </div>
  )
}

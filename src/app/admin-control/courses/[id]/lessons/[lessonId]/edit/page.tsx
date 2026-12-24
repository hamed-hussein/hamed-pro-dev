'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { LessonForm, type LessonFormInitial } from '@/components/admin/LessonForm'

export default function EditLessonPage() {
  const params = useParams()
  const courseId = params?.id as string
  const lessonId = params?.lessonId as string
  const [loading, setLoading] = useState(true)
  const [courseTitle, setCourseTitle] = useState('')
  const [initial, setInitial] = useState<LessonFormInitial | null>(null)

  useEffect(() => {
    if (!courseId || !lessonId) return
    Promise.all([
      fetch(`/api/courses/${courseId}`).then(r => r.json()),
      fetch(`/api/courses/${courseId}/lessons/${lessonId}`).then(r => r.json()),
    ]).then(([courseData, lessonData]) => {
      if (courseData.success) setCourseTitle(courseData.data?.title || '')
      if (lessonData.success && lessonData.data) {
        const l = lessonData.data
        setInitial({
          title: l.title || '',
          type: l.type || 'text',
          content: l.content || '',
          youtubeUrl: l.video_url || '',
          videoDuration: l.duration ? String(l.duration) : '',
          isFree: l.is_free || false,
          isPublished: l.is_published ?? true,
          resources: l.resources || [],
          quiz: l.quiz || [],
        })
      }
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [courseId, lessonId])

  if (loading || !initial) {
    return <div className="flex justify-center py-12"><div className="h-8 w-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" /></div>
  }

  return <LessonForm courseId={courseId} lessonId={lessonId} initial={initial} courseTitle={courseTitle} />
}

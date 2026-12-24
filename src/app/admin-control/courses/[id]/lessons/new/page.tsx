'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { LessonForm } from '@/components/admin/LessonForm'

export default function NewLessonPage() {
  const params = useParams()
  const courseId = params?.id as string
  const [courseTitle, setCourseTitle] = useState('')

  useEffect(() => {
    if (courseId) {
      fetch(`/api/courses/${courseId}`).then(r => r.json()).then(d => {
        if (d.success) setCourseTitle(d.data?.title || '')
      }).catch(() => {})
    }
  }, [courseId])

  return <LessonForm courseId={courseId} courseTitle={courseTitle} />
}

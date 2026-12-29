import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPublicCourseBySlug, getPublishedLessonsByCourse } from '@/lib/data/public'
import { LessonPlayer } from '@/components/courses/LessonPlayer'
import { absoluteUrl } from '@/lib/utils/seo'

interface Props {
  params: { slug: string; lessonId: string }
}

/**
 * Lesson page — server rendered.
 *
 * Course + lessons are fetched here so the lesson body, video and navigation
 * exist in the HTML; the interactive parts (quiz, mark-complete, comments, time
 * tracking) hydrate on top. Previously this page fetched everything in the
 * browser and showed a spinner until two API calls finished.
 *
 * Progress-dependent locking still happens in the client island, because it
 * needs the signed-in session.
 */
async function resolve(params: Props['params']) {
  const course = await getPublicCourseBySlug(params.slug)
  if (!course) return { course: null, lessons: [], lesson: null }
  const lessons = await getPublishedLessonsByCourse(String(course.id))
  const lesson =
    lessons.find((l: any) => l.id === params.lessonId || l.slug === params.lessonId) ?? null
  return { course, lessons, lesson }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { course, lesson } = await resolve(params)
  if (!course) return { title: 'Lesson not found' }

  const title = lesson ? `${lesson.title} · ${course.title}` : String(course.title || 'Course')
  const description = String(
    lesson?.description || lesson?.content || course.description || ''
  )
    .replace(/[#>*_`]/g, ' ')
    .slice(0, 160)

  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(`/courses/${params.slug}/lessons/${params.lessonId}`) },
    openGraph: { title, description, type: 'article' },
  }
}

export default async function LessonPage({ params }: Props) {
  const { course, lessons, lesson } = await resolve(params)
  if (!course) notFound()
  if (!lesson) notFound()

  return (
    <LessonPlayer
      slug={params.slug}
      lessonId={params.lessonId}
      initialCourse={course}
      initialLessons={lessons}
    />
  )
}

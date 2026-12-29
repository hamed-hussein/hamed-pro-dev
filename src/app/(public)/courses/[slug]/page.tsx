import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPublicCourseBySlug, getPublishedLessonsByCourse } from '@/lib/data/public'
import { CourseDetailClient } from '@/components/courses/CourseDetailClient'
import { absoluteUrl } from '@/lib/utils/seo'

interface Props {
  params: { slug: string }
}

/**
 * Course page — server rendered.
 *
 * The course and its lessons are fetched here, on the server, and handed to the
 * interactive island as props. Previously everything was fetched in the
 * browser, so the first paint was a spinner and the content only appeared once
 * JavaScript had run and two API calls had completed — unacceptable on a slow
 * or unstable connection.
 *
 * Only published courses are visible; drafts 404 for anonymous visitors (the
 * admin previews them through /admin-control, which stays client-side).
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getPublicCourseBySlug(params.slug)
  if (!course) return { title: 'Course not found' }

  const title = String(course.title || 'Course')
  const description = String(course.description || '').slice(0, 160)
  const url = `/courses/${params.slug}`

  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(url) },
    openGraph: {
      title,
      description,
      url: absoluteUrl(url),
      type: 'article',
      images: course.image_url ? [{ url: course.image_url }] : undefined,
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function CourseDetailPage({ params }: Props) {
  const course = await getPublicCourseBySlug(params.slug)
  if (!course) notFound()

  const lessons = await getPublishedLessonsByCourse(String(course.id))

  return <CourseDetailClient slug={params.slug} initialCourse={course} initialLessons={lessons} />
}

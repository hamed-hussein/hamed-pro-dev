import { unstable_cache } from 'next/cache'
import { createServiceClient } from '@/lib/supabase/server'
import { getDocuments } from '@/lib/supabase/db'

/**
 * Server-side reads for public pages. Direct service-client queries (no HTTP
 * round-trip), cached for 60 seconds and revalidated by tag from the admin
 * write routes (see src/lib/revalidate.ts). Anonymous visitors only ever
 * see published rows.
 */

const published = { field: 'is_published', operator: 'eq' as const, value: true }

export const getSettingsCached = unstable_cache(
  async () => {
    const rows = await getDocuments('settings', { limit: 1 }).catch(() => [])
    return (rows[0] ?? {}) as Record<string, any>
  },
  ['public-settings'],
  { revalidate: 60, tags: ['settings'] },
)

export const getPublishedSkills = unstable_cache(
  async () =>
    getDocuments('skills', {
      filters: [published],
      orderBy: { field: 'order_index', direction: 'asc' },
    }).catch(() => [] as any[]),
  ['public-skills'],
  { revalidate: 60, tags: ['skills'] },
)

export const getPublishedStats = unstable_cache(
  async () =>
    getDocuments('site_stats', {
      filters: [published],
      orderBy: { field: 'order_index', direction: 'asc' },
    }).catch(() => [] as any[]),
  ['public-stats'],
  { revalidate: 60, tags: ['stats'] },
)

export const getPublishedTestimonials = unstable_cache(
  async () =>
    getDocuments('testimonials', {
      filters: [published],
      orderBy: { field: 'order_index', direction: 'asc' },
    }).catch(() => [] as any[]),
  ['public-testimonials'],
  { revalidate: 60, tags: ['testimonials'] },
)

export const getFeaturedProjects = unstable_cache(
  async () =>
    getDocuments('projects', {
      filters: [published, { field: 'featured', operator: 'eq', value: true }],
      orderBy: { field: 'order_index', direction: 'asc' },
      limit: 3,
    }).catch(() => [] as any[]),
  ['public-featured-projects'],
  { revalidate: 60, tags: ['projects'] },
)

export const getPublishedAchievements = unstable_cache(
  async () =>
    getDocuments('achievements', {
      filters: [published],
      orderBy: { field: 'order_index', direction: 'asc' },
    }).catch(() => [] as any[]),
  ['public-achievements'],
  { revalidate: 60, tags: ['achievements'] },
)

export const getPublicProjects = unstable_cache(
  async (category: string, search: string) => {
    const filters: any[] = [published]
    if (category && category !== 'All') filters.push({ field: 'category', operator: 'eq', value: category })
    if (search) filters.push({ field: 'search_vector', operator: 'fts', value: search })
    return getDocuments('projects', {
      filters,
      orderBy: { field: 'order_index', direction: 'asc' },
      limit: 50,
    }).catch(() => [] as any[])
  },
  ['public-projects'],
  { revalidate: 60, tags: ['projects'] },
)

export const getPublicCoursesList = unstable_cache(
  async () => {
    const courses = await getDocuments('courses', {
      filters: [published],
      orderBy: { field: 'created_at', direction: 'desc' },
      limit: 50,
    }).catch(() => [] as any[])
    if (courses.length === 0) return []
    const courseIds = courses.map((c: any) => c.id)
    let enrollCounts: Record<string, number> = {}
    let lessonCounts: Record<string, number> = {}
    try {
      const enrollments = await getDocuments('enrollments', {
        filters: [{ field: 'course_id', operator: 'in', value: courseIds }],
        select: 'course_id',
      })
      for (const e of enrollments) enrollCounts[e.course_id] = (enrollCounts[e.course_id] || 0) + 1
      const lessons = await getDocuments('lessons', {
        filters: [
          { field: 'course_id', operator: 'in', value: courseIds },
          { field: 'is_published', operator: 'eq', value: true },
        ],
        select: 'course_id',
      })
      for (const l of lessons) lessonCounts[l.course_id] = (lessonCounts[l.course_id] || 0) + 1
    } catch {
      // counts are non-critical
    }
    return courses.map((c: any) => ({
      ...c,
      price: 'Free',
      enrolled: enrollCounts[c.id] ?? c.enrolled ?? 0,
      lessons_count: lessonCounts[c.id] ?? 0,
    }))
  },
  ['public-courses-list'],
  { revalidate: 60, tags: ['courses'] },
)

/**
 * Single published course by slug, plus its published lessons.
 *
 * Used by the course and lesson pages so the content is in the server-rendered
 * HTML instead of arriving after a client-side fetch (which left the page on a
 * spinner until JavaScript ran — very visible on a slow connection).
 *
 * Same published-only rules as the API: drafts never reach anonymous visitors.
 */
export const getPublicCourseBySlug = unstable_cache(
  async (slug: string) => {
    if (!slug) return null
    const rows = await getDocuments('courses', {
      filters: [
        { field: 'slug', operator: 'eq', value: slug },
        { field: 'is_published', operator: 'eq', value: true },
      ],
      limit: 1,
    }).catch(() => [] as any[])
    return (rows[0] ?? null) as Record<string, any> | null
  },
  ['public-course-by-slug'],
  { revalidate: 60, tags: ['courses'] },
)

export const getPublishedLessonsByCourse = unstable_cache(
  async (courseId: string) => {
    if (!courseId) return []
    return getDocuments('lessons', {
      filters: [
        { field: 'course_id', operator: 'eq', value: courseId },
        { field: 'is_published', operator: 'eq', value: true },
      ],
      orderBy: { field: 'order_index', direction: 'asc' },
    }).catch(() => [] as any[])
  },
  ['public-lessons-by-course'],
  { revalidate: 60, tags: ['lessons'] },
)

export function serviceClient() {
  return createServiceClient()
}

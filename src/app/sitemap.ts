import { MetadataRoute } from 'next'
import { getDocuments } from '@/lib/supabase/db'

/**
 * Sitemap.
 *
 * Deliberate choices:
 *  - Static pages carry **no** lastModified. It used to be `new Date()` on every
 *    request, which told crawlers all 15 pages changed every single time —
 *    meaningless data, and Google ignores a lastModified it cannot trust.
 *  - Database rows keep their real `updated_at`.
 *  - Published lessons are included (they are public content) so course material
 *    becomes a long-tail entry point, not just the course landing page.
 */
// Deliberately rendered per request: a statically generated sitemap baked at
// build time came out without the database rows (same prerender problem that
// made the homepage blank under ISR), which would hide every project and course
// from crawlers. Correct URLs beat a cached response.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://hamedhussein.is-a.dev').replace(/\/$/, '')

  const page = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
  ): MetadataRoute.Sitemap[number] => ({ url: `${baseUrl}${path}`, changeFrequency, priority })

  const staticPages: MetadataRoute.Sitemap = [
    page('', 1.0, 'weekly'),
    page('/about', 0.8, 'monthly'),
    page('/projects', 0.9, 'weekly'),
    page('/courses', 0.9, 'weekly'),
    page('/skills', 0.7, 'monthly'),
    page('/achievements', 0.6, 'monthly'),
    page('/contact', 0.5, 'monthly'),
    page('/hire', 0.7, 'monthly'),
    page('/tools', 0.5, 'monthly'),
    page('/community', 0.5, 'monthly'),
    page('/newsletter', 0.4, 'monthly'),
    page('/cv', 0.4, 'monthly'),
    page('/docs', 0.5, 'monthly'),
    page('/privacy', 0.2, 'yearly'),
    page('/terms', 0.2, 'yearly'),
  ]

  try {
    const [projects, courses] = await Promise.all([
      getDocuments('projects', { filters: [{ field: 'is_published', operator: 'eq', value: true }] }),
      getDocuments('courses', { filters: [{ field: 'is_published', operator: 'eq', value: true }] }),
    ])

    const projectPages: MetadataRoute.Sitemap = projects
      .filter((p: any) => p.slug)
      .map((p: any) => ({
        url: `${baseUrl}/projects/${p.slug}`,
        lastModified: p.updated_at || undefined,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      }))

    const coursePages: MetadataRoute.Sitemap = courses
      .filter((c: any) => c.slug)
      .map((c: any) => ({
        url: `${baseUrl}/courses/${c.slug}`,
        lastModified: c.updated_at || undefined,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      }))

    // Lessons: only from published courses, and only published lessons — draft
    // material must never leak into the index. The lesson route accepts either
    // id or slug, so the slug is preferred for a readable URL.
    let lessonPages: MetadataRoute.Sitemap = []
    try {
      const publishedCourses = courses.filter((c: any) => c.id && c.slug)
      if (publishedCourses.length > 0) {
        const lessons = await getDocuments('lessons', {
          filters: [
            { field: 'course_id', operator: 'in', value: publishedCourses.map((c: any) => c.id) },
            { field: 'is_published', operator: 'eq', value: true },
          ],
        })
        const slugById = new Map(publishedCourses.map((c: any) => [c.id, c.slug]))
        lessonPages = lessons
          .filter((l: any) => l.course_id && slugById.has(l.course_id))
          .map((l: any) => ({
            url: `${baseUrl}/courses/${slugById.get(l.course_id)}/lessons/${l.slug || l.id}`,
            lastModified: l.updated_at || undefined,
            changeFrequency: 'monthly' as const,
            priority: 0.5,
          }))
      }
    } catch {
      // Lessons are an enhancement; never fail the whole sitemap for them.
    }

    return [...staticPages, ...projectPages, ...coursePages, ...lessonPages]
  } catch {
    return staticPages
  }
}

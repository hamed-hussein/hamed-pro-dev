import { revalidateTag, revalidatePath } from 'next/cache'

/**
 * Invalidate the cached public reads after an admin write. Each content
 * type has a cache tag (src/lib/data/public.ts) plus a page path; clearing
 * both guarantees the public site reflects edits within one request.
 */

const TAGS: Record<string, { tags: string[]; paths: string[] }> = {
  projects: { tags: ['projects'], paths: ['/', '/projects'] },
  courses: { tags: ['courses'], paths: ['/', '/courses'] },
  lessons: { tags: ['courses'], paths: ['/courses'] },
  skills: { tags: ['skills'], paths: ['/', '/skills'] },
  achievements: { tags: ['achievements'], paths: ['/achievements'] },
  testimonials: { tags: ['testimonials'], paths: ['/'] },
  site_stats: { tags: ['stats'], paths: ['/'] },
  settings: { tags: ['settings'], paths: ['/', '/about', '/hire'] },
}

export function revalidatePublic(...tables: string[]) {
  const seenTags = new Set<string>()
  const seenPaths = new Set<string>()
  try {
    for (const table of tables) {
      const entry = TAGS[table]
      if (!entry) continue
      for (const tag of entry.tags) if (!seenTags.has(tag)) { revalidateTag(tag); seenTags.add(tag) }
      for (const path of entry.paths) if (!seenPaths.has(path)) { revalidatePath(path); seenPaths.add(path) }
    }
  } catch {
    // Outside a request store (tests, scripts) revalidation is unavailable —
    // the write itself already succeeded; the 60s cache TTL covers staleness.
  }
}

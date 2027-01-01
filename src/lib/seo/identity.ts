/**
 * One place for the identity links published as schema.org `sameAs`.
 *
 * Rules that matter for SEO:
 *  - Only URLs that actually resolve belong here. A `sameAs` pointing at a 404
 *    is worse than no `sameAs`: it weakens the entity Google builds for the
 *    person. Run `.github/workflows/link-audit.yml` before changing this list.
 *  - Canonical host only (no `www.`) so the profile graph does not split between
 *    two hosts that serve the same page.
 */
export const SOCIAL_PROFILES = [
  'https://github.com/hamed-hussein',
  'https://www.linkedin.com/in/hamedhussein',
  'https://huggingface.co/Hamed-PRO',
  'https://orcid.org/0009-0009-6911-2127',
  'https://www.youtube.com/@ITwithHamed',
  'https://www.instagram.com/HamedProDev',
] as const

/** Alternative names the same person is known by. */
export const ALTERNATE_NAMES = ['HamedProDev', 'hamedprodev'] as const

/**
 * Merge the configured profiles with whatever the admin put in
 * settings.social_links, normalising duplicates and the www/canonical host
 * split. Anything that is not an absolute URL is dropped rather than emitted
 * half-formed.
 */
export function collectSameAs(
  extra: Array<string | undefined | null> = [],
  canonicalHost = 'hamedhussein.is-a.dev'
): string[] {
  const normalise = (raw: string) => {
    const trimmed = raw.trim()
    if (!/^https?:\/\//i.test(trimmed)) return null
    try {
      const url = new URL(trimmed)
      // Strip a `www.` that only duplicates the canonical host.
      const host = url.hostname.replace(/^www\./i, '')
      if (host === canonicalHost.replace(/^www\./i, '')) {
        return `https://${host}${url.pathname === '/' ? '' : url.pathname}`
      }
      return url.toString().replace(/\/$/, '')
    } catch {
      return null
    }
  }

  const all = [...SOCIAL_PROFILES, ...extra].map(v => (v ? normalise(String(v)) : null))
  return Array.from(new Set(all.filter((v): v is string => !!v)))
}

/**
 * Stats strip content used only while the database has no published rows.
 *
 * Provenance: these are the four numbers Hamed supplied directly for the
 * homepage ("5+ years of coding", "86 GitHub repositories", "20 certificates",
 * "4.5k subscribers on IT HAHU") and they mirror the table in
 * docs/STATS_AND_CV.md. Nothing here is inferred.
 *
 * The database stays authoritative: as soon as he adds published rows in
 * /admin-control/stats these are ignored entirely. They exist so the strip is
 * never silently missing from the homepage for want of four rows, and so a
 * database hiccup degrades to real content instead of an empty gap.
 */
export interface HomeStat {
  icon: string
  value: number | string
  label: string
  suffix?: string
}

export const DEFAULT_HOME_STATS: HomeStat[] = [
  { icon: 'Code', value: 5, suffix: '+', label: 'Years of coding' },
  { icon: 'Github', value: 86, label: 'GitHub repositories' },
  { icon: 'Award', value: 20, label: 'Certificates' },
  { icon: 'Youtube', value: '4.5k', label: 'IT HAHU subscribers' },
]

/** Published database rows win; the defaults only fill a genuinely empty strip. */
export function resolveHomeStats<T>(published: T[]): T[] | HomeStat[] {
  return published.length > 0 ? published : DEFAULT_HOME_STATS
}

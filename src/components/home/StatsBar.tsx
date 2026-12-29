import Link from 'next/link'
import {
  FolderOpen, Star, BookOpen, Calendar, ThumbsUp, Users, Code, Rocket, Award, Globe,
  Github, Youtube, ArrowUpRight,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const iconMap: Record<string, any> = {
  FolderOpen, Star, BookOpen, Calendar, ThumbsUp, Users, Code, Rocket, Award, Globe,
  Github, Youtube,
}

const iconColors = [
  { color: 'text-violet-500', bg: 'bg-violet-500/10' },
  { color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  { color: 'text-fuchsia-500', bg: 'bg-fuchsia-500/10' },
  { color: 'text-violet-400', bg: 'bg-violet-400/10' },
  { color: 'text-teal-500', bg: 'bg-teal-500/10' },
]

interface Stat {
  icon: string
  value: number | string
  label: string
  suffix?: string
}

interface StatMeta {
  /** Where the number can be checked. Omitted when there is nothing to link. */
  href?: string
  /** One line saying what the number counts. */
  description: string
}

/**
 * What each statistic means, and where it can be verified.
 *
 * Keyed by a keyword found in the stat's label, so the admin stays in control of
 * the rows (and the numbers): nothing here invents a value, it only explains
 * one and points at the page that backs it up. Unknown labels fall through to a
 * plain description built from the label itself.
 */
const STAT_META: { match: RegExp; href?: string; description: string }[] = [
  {
    match: /year|experience|coding/i,
    href: '/about',
    description: 'Building software since 2020 — see the timeline',
  },
  {
    match: /repositor|github|repo/i,
    href: 'https://github.com/hamedProDev',
    description: 'Public and private work on GitHub',
  },
  {
    match: /certificat/i,
    href: '/achievements',
    description: 'Verified certificates and awards',
  },
  {
    // No hard-coded channel URL: the link only appears when the YouTube URL is
    // set in site settings, so the stats strip never points at a wrong handle.
    match: /subscriber|youtube|hahu/i,
    description: 'IT HAHU — tutorials and tech explainers',
  },
  {
    match: /student|learner/i,
    href: '/courses',
    description: 'Students learning on the platform',
  },
  {
    match: /project/i,
    href: '/projects',
    description: 'Shipped projects in the portfolio',
  },
  {
    match: /skill|technolog/i,
    href: '/skills',
    description: 'Technologies I work with daily',
  },
  {
    match: /course|lesson/i,
    href: '/courses',
    description: 'Free courses available here',
  },
]

function metaFor(stat: Stat, settings?: Record<string, any>): StatMeta {
  const hit = STAT_META.find(m => m.match.test(stat.label || ''))
  if (!hit) {
    return { description: `${stat.value}${stat.suffix || ''} ${String(stat.label || '').toLowerCase()}` }
  }
  // Prefer the real profile URLs configured in settings over the defaults; for
  // YouTube there is no default, so the tile simply carries no link until the
  // channel URL is set in site settings.
  const override = /repositor|github|repo/i.test(stat.label)
    ? settings?.github_url
    : /subscriber|youtube|hahu/i.test(stat.label)
      ? settings?.youtube_url
      : undefined
  return { href: override || hit.href, description: hit.description }
}

/**
 * Stats strip. Numbers render immediately instead of counting up from zero:
 * on a slow connection the previous version showed "0" until JavaScript loaded
 * and scrolled it into view, which read as broken content.
 *
 * Each tile now says what the number counts and links to the page that proves
 * it, so a visitor can check the claim instead of taking it on trust.
 */
export function StatsBar({
  stats = [],
  settings,
}: {
  stats?: Stat[]
  settings?: Record<string, any>
}) {
  if (stats.length === 0) return null

  return (
    <section className="border-y border-border-primary bg-surface-secondary/40 py-8 md:py-10">
      <div className="container-wide">
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-5 md:gap-6">
          {stats.map((stat, i) => {
            const IconComp = iconMap[stat.icon] || FolderOpen
            const colorSet = iconColors[i % iconColors.length]
            const meta = metaFor(stat, settings)

            const body = (
              <>
                <div
                  className={cn(
                    'mb-2.5 inline-flex h-10 w-10 items-center justify-center rounded-xl',
                    colorSet.bg,
                    colorSet.color
                  )}
                >
                  <IconComp className="h-[18px] w-[18px]" aria-hidden />
                </div>
                <div className="text-xl font-bold text-text-primary md:text-2xl">
                  {stat.value}
                  {stat.suffix || ''}
                </div>
                <div className="mt-0.5 text-xs text-text-secondary md:text-xs">{stat.label}</div>
                <div className="mt-1 text-xs leading-snug text-text-muted">
                  {meta.description}
                </div>
                {meta.href && (
                  <span className="mt-1.5 inline-flex items-center gap-0.5 text-xs font-medium text-brand-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 max-md:opacity-100">
                    View <ArrowUpRight className="h-3 w-3" aria-hidden />
                  </span>
                )}
              </>
            )

            const shared = 'group block h-full rounded-xl px-1 py-1 text-center'

            const className = cn(shared, 'transition-colors hover:bg-surface-tertiary/40')
            const label = `${stat.value}${stat.suffix || ''} ${stat.label} — ${meta.description}`
            const external = !!meta.href && meta.href.startsWith('http')

            if (meta.href && external) {
              return (
                <a
                  key={`${stat.label}-${i}`}
                  href={meta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={className}
                  aria-label={label}
                >
                  {body}
                </a>
              )
            }

            return meta.href ? (
              <Link
                key={`${stat.label}-${i}`}
                href={meta.href}
                className={className}
                aria-label={label}
              >
                {body}
              </Link>
            ) : (
              <div key={`${stat.label}-${i}`} className={shared}>
                {body}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

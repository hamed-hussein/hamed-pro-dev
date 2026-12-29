import Link from 'next/link'
import { ArrowRight, ExternalLink, Github } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { SafeImage } from '@/components/shared/SafeImage'
import { cn } from '@/lib/utils/cn'

/**
 * Bento layout: the first project takes the wide cell, the rest fill the
 * column beside it. Server component — no animation library, so the cards are
 * in the HTML and paint before any JavaScript runs.
 *
 * Images go through SafeImage, so a dead or slow cover falls back to a tinted
 * tile with the project initials instead of an empty frame.
 */
const BENTO = [
  'md:col-span-4 md:row-span-2',
  'md:col-span-2',
  'md:col-span-2',
  'md:col-span-3',
  'md:col-span-3',
]

export function FeaturedProjects({ projects = [] }: { projects?: any[] }) {
  if (projects.length === 0) return null

  return (
    <section className="section-padding">
      <div className="container-wide">
        <div className="mb-7 flex items-end justify-between gap-4 md:mb-10">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-primary">
              Selected work
            </p>
            <h2 className="text-2xl font-bold md:text-3xl">Featured projects</h2>
            <p className="mt-1.5 text-sm text-text-secondary md:text-base">
              Some of my best work
            </p>
          </div>
          <Button variant="ghost" asChild className="hidden shrink-0 sm:inline-flex">
            <Link href="/projects">
              View all <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-6 md:gap-5">
          {projects.slice(0, BENTO.length).map((p, i) => {
            const tech = (p.tech_stack || []) as string[]
            const isHeroCard = i === 0
            return (
              <Card
                key={p.id}
                className={cn(
                  'group relative h-full overflow-hidden border-border-primary transition-colors duration-300 hover:border-violet-400/40',
                  BENTO[i]
                )}
              >
                {/* The card has always looked clickable (hover lift + arrow) but
                    was not. The overlay link makes the whole tile navigate to the
                    project page while the demo/GitHub links stay clickable. */}
                <Link
                  href={`/projects/${p.slug}`}
                  className="absolute inset-0 z-10 rounded-xl"
                  aria-label={`View ${p.title}`}
                />
                <div
                  className={cn(
                    'relative overflow-hidden',
                    isHeroCard ? 'aspect-[16/10] md:aspect-[16/9]' : 'aspect-[16/10]'
                  )}
                >
                  <SafeImage
                    src={p.image_url}
                    alt={`${p.title} project cover`}
                    sizes={isHeroCard ? '(max-width: 768px) 100vw, 60vw' : '(max-width: 768px) 100vw, 33vw'}
                    className="h-full w-full"
                    fallbackText={String(p.title || '')
                      .split(' ')
                      .map((word: string) => word[0])
                      .join('')
                      .slice(0, 2)}
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                  />
                  <Badge className="absolute left-3 top-3 z-10 border-0 bg-emerald-500 text-[10px] font-semibold uppercase tracking-wide text-white">
                    Featured
                  </Badge>
                </div>

                <CardContent className="flex h-full flex-col p-4 md:p-5">
                  <h3 className="mb-1.5 text-base font-semibold transition-colors group-hover:text-violet-400 md:text-lg">
                    {p.title}
                  </h3>
                  <p className="line-clamp-3 mb-3 text-sm leading-relaxed text-text-secondary">
                    {p.description}
                  </p>

                  {tech.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {tech.slice(0, isHeroCard ? 5 : 3).map(t => (
                        <Badge
                          key={t}
                          className="border-violet-500/20 bg-violet-500/10 text-[11px] font-medium text-violet-400"
                        >
                          {t}
                        </Badge>
                      ))}
                      {tech.length > (isHeroCard ? 5 : 3) && (
                        <Badge className="border-border-primary bg-surface-tertiary text-[11px] text-text-muted">
                          +{tech.length - (isHeroCard ? 5 : 3)}
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="relative z-20 mt-auto flex items-center gap-4 border-t border-border-primary pt-3">
                    {p.demo_url && (
                      <a
                        href={p.demo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs text-text-secondary transition-colors hover:text-violet-400 md:text-sm"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Live demo
                      </a>
                    )}
                    {p.github_url && (
                      <a
                        href={p.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs text-text-secondary transition-colors hover:text-violet-400 md:text-sm"
                      >
                        <Github className="h-3.5 w-3.5" /> GitHub
                      </a>
                    )}
                    <ArrowRight className="ml-auto h-4 w-4 text-text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-violet-400" />
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Button variant="outline" asChild className="mt-6 w-full sm:hidden">
          <Link href="/projects">
            View all projects <ArrowRight className="ml-1.5 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  )
}

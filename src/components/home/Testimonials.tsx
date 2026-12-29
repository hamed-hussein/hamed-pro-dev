import { Star } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface Testimonial {
  name: string
  role: string
  company: string
  content: string
  rating: number
}

/**
 * Even-height testimonial cards.
 *
 * Previously the cards were `h-full` inside a 3-column grid while the quotes
 * ran to wildly different lengths, so the author rows landed at different
 * heights and the section looked ragged. Now: equal-height flex columns, the
 * quote clamped to three lines, and the author block pinned to the bottom with
 * `mt-auto`, so every card has the same silhouette regardless of copy length.
 */
export function Testimonials({ testimonials = [] }: { testimonials?: Testimonial[] }) {
  if (testimonials.length === 0) return null

  return (
    <section className="section-padding">
      <div className="container-wide">
        <div className="mb-7 text-center md:mb-10">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-primary">
            Testimonials
          </p>
          <h2 className="text-2xl font-bold md:text-3xl">What people say</h2>
          <p className="mt-1.5 text-sm text-text-secondary md:text-base">
            From clients and collaborators
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <Card
              key={`${t.name}-${i}`}
              className="flex h-full flex-col border-border-primary transition-colors duration-300 hover:border-violet-400/30"
            >
              <CardContent className="flex h-full flex-col p-5 md:p-6">
                <div className="mb-3 flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: Math.max(0, Math.min(5, t.rating || 0)) }).map((_, j) => (
                    <Star key={j} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                <p className="line-clamp-3 text-sm leading-relaxed text-text-primary">
                  &ldquo;{t.content}&rdquo;
                </p>

                <div className="mt-auto flex items-center gap-3 border-t border-border-primary pt-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[11px] font-bold text-white">
                    {t.name
                      .split(' ')
                      .map(n => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text-primary">{t.name}</p>
                    <p className="truncate text-xs text-text-muted">
                      {t.role}
                      {t.company ? ` at ${t.company}` : ''}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

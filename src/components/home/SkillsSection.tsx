import { Card, CardContent } from '@/components/ui/card'
import { TechIcon } from '@/components/shared/TechIcon'
import { techBrandColor, techIsDark } from '@/components/shared/tech-brand'
import { SectionHeading } from '@/components/shared/SectionHeading'
import { cn } from '@/lib/utils/cn'

interface Skill {
  id: string
  name: string
  category: string
  proficiency: number
  color?: string
}

/**
 * Bento grid of skills by category.
 *
 * Two fixes from the old version:
 *  - the same skill tagged in two categories used to be rendered twice; the
 *    first category wins here (presentation only — the rows are untouched),
 *  - names were `truncate`d inside a 5-column desktop grid, which clipped
 *    "React Native" and friends on a phone. They now wrap instead.
 */
export function SkillsSection({ skills = [] }: { skills?: Skill[] }) {
  if (skills.length === 0) return null

  const seen = new Set<string>()
  const unique = skills.filter(skill => {
    const key = (skill.name || '').trim().toLowerCase()
    if (!key || seen.has(key)) return false
    seen.add(key)
    return true
  })

  const categories = Array.from(new Set(unique.map(s => s.category || 'Other'))).sort(
    (a, b) =>
      unique.filter(s => (s.category || 'Other') === b).length -
      unique.filter(s => (s.category || 'Other') === a).length
  )

  return (
    <section className="section-padding">
      <div className="container-wide">
        <SectionHeading
          eyebrow="My toolbox"
          title="Tech"
          highlight="Stack"
          description="Full-stack development, AI and machine learning, and cybersecurity, from web and mobile apps to security testing."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 md:gap-5">
          {categories.map(cat => {
            const items = unique.filter(s => (s.category || 'Other') === cat)
            return (
              <Card
                key={cat}
                className={cn(
                  'h-full border-border-primary transition-colors duration-300 hover:border-violet-400/30',
                  items.length >= 5 ? 'md:col-span-2' : 'md:col-span-1'
                )}
              >
                <CardContent className="p-4 md:p-5">
                  <div className="mb-3.5 flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-text-muted">
                      {cat}
                    </h3>
                    <span className="text-[10px] font-medium text-text-muted/70">{items.length}</span>
                  </div>

                  <div className={cn('grid gap-2.5', items.length >= 5 && 'sm:grid-cols-2')}>
                    {items.map(skill => {
                      const brand = techBrandColor(skill.name)
                      const dark = techIsDark(skill.name)
                      const chipBg = dark ? 'rgba(226, 232, 240, 0.92)' : `${brand}1a`
                      const chipBorder = dark ? 'rgba(15, 23, 42, 0.1)' : `${brand}40`
                      const level = Math.max(0, Math.min(100, skill.proficiency || 0))

                      return (
                        <div key={skill.id} className="flex items-center gap-2.5">
                          <span
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                            style={{ backgroundColor: chipBg, borderColor: chipBorder }}
                          >
                            <TechIcon name={skill.name} size={16} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <span className="block break-words text-[13px] leading-snug text-text-primary">
                              {skill.name}
                            </span>
                            <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-tertiary">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${level}%`, background: brand }}
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}

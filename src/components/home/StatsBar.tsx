import {
  FolderOpen, Star, BookOpen, Calendar, ThumbsUp, Users, Code, Rocket, Award, Globe,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const iconMap: Record<string, any> = {
  FolderOpen, Star, BookOpen, Calendar, ThumbsUp, Users, Code, Rocket, Award, Globe,
}

const iconColors = [
  { color: 'text-violet-500', bg: 'bg-violet-500/10' },
  { color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  { color: 'text-fuchsia-500', bg: 'bg-fuchsia-500/10' },
  { color: 'text-violet-400', bg: 'bg-violet-400/10' },
  { color: 'text-teal-500', bg: 'bg-teal-500/10' },
]

/**
 * Stats strip. Numbers render immediately instead of counting up from zero:
 * on a slow connection the previous version showed "0" until JavaScript loaded
 * and scrolled it into view, which read as broken content.
 */
export function StatsBar({ stats = [] }: { stats?: { icon: string; value: number | string; label: string; suffix?: string }[] }) {
  if (stats.length === 0) return null

  return (
    <section className="border-y border-border-primary bg-surface-secondary/40 py-8 md:py-10">
      <div className="container-wide">
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-5 md:gap-6">
          {stats.map((stat, i) => {
            const IconComp = iconMap[stat.icon] || FolderOpen
            const colorSet = iconColors[i % iconColors.length]
            return (
              <div key={`${stat.label}-${i}`} className="text-center">
                <div
                  className={cn(
                    'mb-2.5 inline-flex h-10 w-10 items-center justify-center rounded-xl',
                    colorSet.bg,
                    colorSet.color
                  )}
                >
                  <IconComp className="h-[18px] w-[18px]" />
                </div>
                <div className="text-xl font-bold text-text-primary md:text-2xl">
                  {stat.value}
                  {stat.suffix || ''}
                </div>
                <div className="mt-0.5 text-[11px] text-text-secondary md:text-xs">{stat.label}</div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

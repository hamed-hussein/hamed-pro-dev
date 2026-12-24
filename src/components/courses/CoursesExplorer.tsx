'use client'
import { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Search, Clock, BarChart3, ArrowRight, BookOpen, Users, Star, PlayCircle, Award } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils/cn'
import { SectionHeading } from '@/components/shared/SectionHeading'
import { FAQJsonLd, ItemListJsonLd } from '@/components/shared/JsonLd'
import { useAuth } from '@/lib/hooks/useAuth'

const categories = ['All Courses', 'Frontend', 'Backend', 'AI / ML', 'Mobile', 'DevOps', 'Game Dev']
const levels = ['All Levels', 'beginner', 'intermediate', 'advanced']

const levelLabels: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

const sorts = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most enrolled' },
  { value: 'rated', label: 'Highest rated' },
  { value: 'shortest', label: 'Fewest lessons' },
] as const

type SortValue = (typeof sorts)[number]['value']

interface Course {
  id: string
  title: string
  slug: string
  description: string
  category: string
  level: string
  duration: string
  image_url?: string
  enrolled?: number
  rating?: number
  lessons_count?: number
}

interface MyEnrollment {
  course_id: string
  slug: string
  progress: number
  status: string
  unlockedLessonId: string | null
  isCertificateIssued: boolean
}

export function CoursesExplorer({ initialCourses }: { initialCourses: Course[] }) {
  const { user } = useAuth()
  const [courses, setCourses] = useState<Course[]>(initialCourses)
  const [loading, setLoading] = useState(initialCourses.length === 0)
  const [activeCategory, setActiveCategory] = useState('All Courses')
  const [activeLevel, setActiveLevel] = useState('All Levels')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortValue>('newest')
  const [mine, setMine] = useState<Record<string, MyEnrollment>>({})

  // Debounced server-side search (Postgres FTS) — filtering stays on the
  // server so pagination and counts are correct; only sort is local.
  const [debouncedSearch, setDebouncedSearch] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  const firstFetch = useRef(true)
  useEffect(() => {
    // Initial paint is server-rendered; only refetch on filter/search changes.
    if (firstFetch.current) {
      firstFetch.current = false
      setLoading(false)
      return
    }
    const params = new URLSearchParams()
    if (activeCategory !== 'All Courses') params.set('category', activeCategory)
    if (activeLevel !== 'All Levels') params.set('level', activeLevel)
    if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim())
    params.set('limit', '50')

    fetch(`/api/courses?${params}`)
      .then(r => r.json())
      .then(d => { setCourses(d.data || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [activeCategory, activeLevel, debouncedSearch])

  // "Continue learning" state for signed-in students.
  useEffect(() => {
    if (!user) { setMine({}); return }
    fetch('/api/enrollments/me')
      .then(r => r.json())
      .then(d => {
        if (!d.success) return
        setMine(Object.fromEntries((d.data || []).map((e: MyEnrollment) => [e.course_id, e])))
      })
      .catch(() => {})
  }, [user])

  const filtered = useMemo(() => {
    const list = courses
    switch (sort) {
      case 'popular': return [...list].sort((a, b) => (b.enrolled || 0) - (a.enrolled || 0))
      case 'rated': return [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0))
      case 'shortest': return [...list].sort((a, b) => (a.lessons_count || 0) - (b.lessons_count || 0))
      default: return list // newest = API order (created_at desc)
    }
  }, [courses, sort])

  return (
    <>
        <ItemListJsonLd
          type="Course"
          name="Free Courses by Hamed Hussein"
          items={filtered.map(c => ({ name: c.title, url: `/courses/${c.slug}`, description: c.description }))}
        />
        <FAQJsonLd
          items={[
            { question: 'Are Hamed Hussein’s courses really free?', answer: 'Yes. Every course is 100% free — no paywalls and no credit card required.' },
            { question: 'Do I get a certificate after finishing a course?', answer: 'Yes. Complete every lesson in order and pass the final quiz to earn a verifiable, downloadable certificate.' },
            { question: 'Do I need experience to start?', answer: 'No. Courses range from beginner to advanced, and progress unlocks sequentially so you always know what to learn next.' },
          ]}
        />

        <SectionHeading
          eyebrow="Free learning library"
          title="Courses for"
          highlight="Developers & Builders"
          description="Practical, project-based courses to help you master in-demand skills. Every course is 100% free, and you earn a verifiable certificate on completion."
        />

        {/* Search */}
        <div className="relative max-w-xl mx-auto mb-10">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted" />
          <Input placeholder="Search courses, topics or skills..." value={search} onChange={e => setSearch(e.target.value)} className="pl-12 h-12 text-base bg-surface-tertiary border-border-primary" />
        </div>

        {/* Category + level + sort filters */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 mb-10">
          <div className="flex flex-wrap justify-center gap-2">
            {categories.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)} className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
                activeCategory === cat ? 'bg-brand-primary text-white' : 'bg-surface-card text-text-secondary hover:text-text-primary border border-border-primary'
              )}>{cat}</button>
            ))}
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {levels.map(l => (
              <button key={l} onClick={() => setActiveLevel(l)} className={cn(
                'px-3.5 py-2 rounded-full text-xs font-medium transition-all duration-200',
                activeLevel === l ? 'bg-brand-primary text-white' : 'bg-surface-card text-text-secondary hover:text-text-primary border border-border-primary'
              )}>{l === 'All Levels' ? l : levelLabels[l] || l}</button>
            ))}
            <select aria-label="Sort courses" value={sort} onChange={e => setSort(e.target.value as SortValue)} className="px-3 py-2 rounded-full text-xs font-medium bg-surface-card text-text-secondary border border-border-primary">
              {sorts.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>

        {/* Course grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-border-primary bg-surface-card overflow-hidden animate-pulse">
                <div className="h-44 bg-surface-tertiary" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-3/4 rounded bg-surface-tertiary" />
                  <div className="h-3 w-full rounded bg-surface-tertiary" />
                  <div className="h-3 w-2/3 rounded bg-surface-tertiary" />
                  <div className="h-10 rounded-xl bg-surface-tertiary" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((c, i) => {
              const enrollment = mine[c.id]
              const done = enrollment?.isCertificateIssued
              const href = enrollment?.unlockedLessonId
                ? `/courses/${c.slug}/lessons/${enrollment.unlockedLessonId}`
                : `/courses/${c.slug}`
              return (
              <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <Link href={done ? '/certification' : href} className="block h-full">
                  <Card className="h-full card-hover group overflow-hidden">
                    <div className="h-44 relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-violet-600 via-fuchsia-600 to-purple-500">
                      {c.image_url ? (
                        <Image src={c.image_url} alt={`${c.title} course cover`} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" unoptimized />
                      ) : (
                        <div className="text-center px-6">
                          <span className="block text-4xl font-extrabold text-white/90">{c.title.split(' ').slice(0, 3).map(w => w[0]).join('').toUpperCase() || '📚'}</span>
                          <span className="mt-2 block text-xs font-medium uppercase tracking-widest text-white/70">{c.category}</span>
                        </div>
                      )}
                      <Badge className="absolute top-3 left-3 bg-brand-primary text-white border-0 text-xs z-10">{c.category}</Badge>
                      {done ? (
                        <Badge className="absolute top-3 right-3 bg-green-500/90 text-white border-0 text-xs z-10"><Award className="h-3 w-3 mr-1" /> Certified</Badge>
                      ) : (
                        <Badge className="absolute top-3 right-3 bg-green-500/90 text-white border-0 text-xs z-10">Free</Badge>
                      )}
                      {enrollment && !done && (
                        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/30 z-10">
                          <div className="h-full bg-green-400 transition-all" style={{ width: `${Math.min(100, Math.max(0, enrollment.progress || 0))}%` }} />
                        </div>
                      )}
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-semibold mb-1.5 group-hover:text-brand-primary transition-colors">{c.title}</h3>
                      <p className="text-xs text-text-secondary mb-4 line-clamp-2">{c.description}</p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                        {(c.lessons_count ?? 0) > 0 && <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> {c.lessons_count} lessons</span>}
                        {(c.enrolled ?? 0) > 0 && <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {c.enrolled} enrolled</span>}
                        {(c.rating || 0) > 0 && <span className="flex items-center gap-1"><Star className="h-3 w-3 fill-yellow-400 text-yellow-400" /> {(c.rating || 0).toFixed(1)}</span>}
                        {c.duration && <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {c.duration}</span>}
                        <span className="flex items-center gap-1 capitalize"><BarChart3 className="h-3 w-3" /> {levelLabels[c.level] || c.level}</span>
                      </div>
                      <div className={cn(
                        'mt-4 flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-sm font-semibold transition-colors group-hover:bg-brand-primary group-hover:text-white',
                        done ? 'border-green-500/25 bg-green-500/10 text-green-500' : 'border-brand-primary/25 bg-brand-primary/10 text-brand-primary',
                      )}>
                        {done ? (<><Award className="h-4 w-4" /> View Certificate</>)
                          : enrollment ? (<>{enrollment.progress > 0 ? 'Continue Learning' : 'Start Learning'} <PlayCircle className="h-4 w-4" /></>)
                          : (<>View Course <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></>)}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
              )
            })}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-16">
            <p className="text-text-muted mb-4">No courses match your search.</p>
            <button onClick={() => { setSearch(''); setActiveCategory('All Courses'); setActiveLevel('All Levels') }} className="text-brand-primary hover:underline text-sm">Clear filters</button>
          </div>
        )}

        {/* Benefits strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 py-8 border-y border-border-primary">
          {[
            { icon: '🎯', title: 'Project-Based', desc: 'Learn by building real projects.' },
            { icon: '♾️', title: 'Lifetime Access', desc: 'All content and updates, forever.' },
            { icon: '🏆', title: 'Certificate', desc: 'Earn a verifiable certificate.' },
            { icon: '🎁', title: 'Always Free', desc: 'No paywalls, no credit card.' },
          ].map(f => (
            <div key={f.title} className="text-center">
              <div className="text-2xl mb-2">{f.icon}</div>
              <h4 className="text-sm font-semibold mb-1">{f.title}</h4>
              <p className="text-xs text-text-muted">{f.desc}</p>
            </div>
          ))}
        </div>
    </>
  )
}

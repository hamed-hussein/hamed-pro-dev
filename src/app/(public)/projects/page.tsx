import type { Metadata } from 'next'
import { absoluteUrl } from '@/lib/utils/seo'
import { Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { SearchX, ExternalLink, Github, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils/cn'
import { Breadcrumbs } from '@/components/shared/Breadcrumbs'
import { ProjectsSearch } from '@/components/projects/ProjectsSearch'
import { getPublicProjects } from '@/lib/data/public'

const categories = ['All', 'large', 'mini', 'school', 'ai', 'mobile', 'saas']

const categoryLabels: Record<string, string> = {
  large: 'Web App',
  mini: 'Mini Project',
  school: 'School Project',
  ai: 'AI / ML',
  mobile: 'Mobile App',
  saas: 'SaaS',
}

const gradients = [
  'from-green-600/30 via-surface-card to-surface-secondary',
  'from-violet-600/30 via-purple-700/20 to-surface-secondary',
  'from-purple-600/30 via-pink-700/20 to-surface-secondary',
  'from-teal-600/30 via-violet-700/20 to-surface-secondary',
  'from-amber-600/30 via-orange-700/20 to-surface-secondary',
  'from-teal-600/30 via-emerald-700/20 to-surface-secondary',
]

interface Project {
  id: string
  title: string
  slug: string
  description: string
  category: string
  tech_stack: string[]
  featured: boolean
  demo_url?: string
  github_url?: string
  image_url?: string
}

// Server-rendered: category/search come from the URL and filtering happens
// in Postgres (FTS index) via the cached data layer.
export const metadata: Metadata = {
  title: 'Projects',
  description: 'Explore my portfolio of web applications, mobile apps, and AI/ML projects built by Hamed Hussein.',
  alternates: { canonical: absoluteUrl('/projects') },
  openGraph: { title: 'Projects', description: 'Explore my portfolio of web applications, mobile apps, and AI/ML projects built by Hamed Hussein.', url: absoluteUrl('/projects'), type: 'website' },
}

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: { category?: string; search?: string }
}) {
  const category = searchParams.category || 'All'
  const query = (searchParams.search || '').trim()
  const projects = (await getPublicProjects(category, query)) as Project[]

  const hrefFor = (cat: string) => {
    const params = new URLSearchParams()
    if (cat !== 'All') params.set('category', cat)
    if (query) params.set('search', query)
    const qs = params.toString()
    return qs ? `/projects?${qs}` : '/projects'
  }

  return (
    <main id="main-content" className="section-padding">
      <div className="container-wide">
        <Breadcrumbs items={[{ label: 'Projects' }]} />
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-2">Featured <span className="gradient-text">Projects</span></h1>
            <p className="text-text-secondary">Explore my portfolio of web applications, mobile apps, and AI/ML projects.</p>
          </div>
          <Suspense fallback={<div className="w-full md:w-72 h-10" />}>
            <ProjectsSearch initialQuery={query} />
          </Suspense>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map(cat => (
            <Link key={cat} href={hrefFor(cat)} className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
              category === cat ? 'bg-brand-primary text-white' : 'bg-surface-card text-text-secondary hover:text-text-primary border border-border-primary'
            )}>{cat === 'All' ? 'All' : categoryLabels[cat] || cat}</Link>
          ))}
        </div>

        {projects.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((p, i) => (
              <div key={p.id} className="h-full">
                <Card className="relative h-full card-hover group overflow-hidden">
                  {/* Overlay link instead of wrapping the card in one: the
                      Previous markup nested the Live Demo / GitHub anchors
                      inside this link, which is invalid HTML and made the two
                      small links unreliable. */}
                  <Link
                    href={`/projects/${p.slug}`}
                    className="absolute inset-0 z-10 rounded-xl"
                    aria-label={`View ${p.title}`}
                  />
                  <div className={cn('h-48 rounded-t-xl bg-gradient-to-br relative', gradients[i % gradients.length])}>
                    {p.image_url ? (
                      <Image src={p.image_url} alt={`${p.title} project screenshot`} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" unoptimized />
                    ) : (
                      <div className="absolute inset-4 rounded-lg bg-dark-900/20 border border-border-primary p-3">
                        <div className="h-2 w-16 bg-surface-tertiary/60 rounded mb-2" />
                        <div className="grid grid-cols-2 gap-2"><div className="h-10 bg-surface-tertiary/30 rounded" /><div className="h-10 bg-surface-tertiary/30 rounded" /></div>
                      </div>
                    )}
                    {p.featured && <Badge className="absolute top-4 left-4 bg-green-500 text-white border-0 text-xs z-10">Featured</Badge>}
                  </div>
                  <CardContent className="p-6">
                    <Badge variant="outline" className="mb-3 text-xs">{categoryLabels[p.category] || p.category}</Badge>
                    <h3 className="text-lg font-semibold mb-2 group-hover:text-brand-primary transition-colors">{p.title}</h3>
                    <p className="text-sm text-text-secondary mb-4 line-clamp-2">{p.description}</p>
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {(p.tech_stack || []).slice(0, 4).map((t: string) => <Badge key={t} className="text-xs bg-brand-primary/10 text-brand-primary border-brand-primary/20">{t}</Badge>)}
                    </div>
                    <div className="relative z-20 flex items-center gap-4 pt-4 border-t border-border-primary">
                      {p.demo_url && <a href={p.demo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-brand-primary transition-colors"><ExternalLink className="h-3.5 w-3.5" /> Live Demo</a>}
                      {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-brand-primary transition-colors"><Github className="h-3.5 w-3.5" /> GitHub</a>}
                      <ArrowRight className="h-4 w-4 text-text-muted ml-auto group-hover:text-brand-primary group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <SearchX className="h-10 w-10 mx-auto text-text-muted mb-4" />
            <p className="text-text-muted mb-2">No projects match your search.</p>
            <p className="text-sm text-text-muted mb-6">Projects appear here once added from the admin panel.</p>
            <Button variant="outline" asChild>
              <Link href="/projects">Clear filters</Link>
            </Button>
          </div>
        )}
      </div>
    </main>
  )
}

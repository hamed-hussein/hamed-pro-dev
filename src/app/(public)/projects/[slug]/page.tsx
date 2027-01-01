import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import ReactMarkdown from 'react-markdown'
import { ExternalLink, Github, Tag, Building2, Calendar, User, Layers, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Breadcrumbs } from '@/components/shared/Breadcrumbs'
import { getDocuments } from '@/lib/supabase/db'
import { absoluteUrl } from '@/lib/utils/seo'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const rows = await getDocuments('projects', {
    filters: [
      { field: 'slug', operator: 'eq', value: params.slug },
      { field: 'is_published', operator: 'eq', value: true },
    ],
    limit: 1,
  }).catch(() => [] as any[])
  const project = rows[0]
  if (!project) return { title: 'Project not found', robots: { index: false, follow: false } }

  const title = String(project.title || 'Project')
  const description = String(project.description || '').slice(0, 160)
  const url = `/projects/${params.slug}`
  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(url) },
    openGraph: {
      title,
      description,
      url: absoluteUrl(url),
      type: 'article',
      images: project.image_url ? [{ url: project.image_url }] : undefined,
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}

// Server-rendered: one published row by slug (drafts 404), no client fetch.
export default async function ProjectDetailPage({ params }: { params: { slug: string } }) {
  const rows = await getDocuments('projects', {
    filters: [
      { field: 'slug', operator: 'eq', value: params.slug },
      { field: 'is_published', operator: 'eq', value: true },
    ],
    limit: 1,
  }).catch(() => [])
  const project = rows[0]
  if (!project) notFound()

  const techStack = project.tech_stack || project.tags || []
  const screenshots: string[] = Array.isArray(project.screenshots) ? project.screenshots.filter(Boolean) : []
  const demoUrl = project.demo_url || ''
  const sourceUrl = project.github_url || ''

  const meta = [
    { icon: Building2, label: 'Client', value: project.client },
    { icon: Calendar, label: 'Year', value: project.year },
    { icon: User, label: 'My Role', value: project.role },
    { icon: Layers, label: 'Status', value: project.status },
  ].filter(m => m.value)

  return (
    <main id="main-content" className="section-padding pt-24">
      <div className="container-wide max-w-4xl">
        <Breadcrumbs items={[{ label: 'Projects', href: '/projects' }, { label: project.title }]} />

        {project.image_url && (
          <Image src={project.image_url} alt={`${project.title} cover`} width={1200} height={500} className="w-full h-64 md:h-96 object-cover rounded-3xl mb-8" unoptimized priority />
        )}

        <div className="flex flex-wrap items-center gap-2 mb-4">
          <Badge className="bg-brand-primary/10 text-brand-primary border-brand-primary/20">{project.category}</Badge>
          {project.featured && <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Featured</Badge>}
          {project.status && <Badge className="bg-teal-500/10 text-teal-500 border-teal-500/20">{project.status}</Badge>}
        </div>

        <h1 className="display text-4xl md:text-5xl mb-4">{project.title}</h1>
        <p className="text-lg text-text-secondary mb-8">{project.description}</p>

        {meta.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            {meta.map(m => (
              <div key={m.label} className="rounded-2xl border border-border-primary bg-surface-card/60 p-4">
                <m.icon className="h-4 w-4 text-brand-primary mb-2" />
                <p className="text-xs text-text-muted uppercase tracking-wide">{m.label}</p>
                <p className="text-sm font-medium text-text-primary">{m.value}</p>
              </div>
            ))}
          </div>
        )}

        {project.content && (
          <div className="prose prose-slate dark:prose-invert max-w-none mb-8">
            <ReactMarkdown>{project.content}</ReactMarkdown>
          </div>
        )}

        {techStack.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-3">Tech Stack</h2>
            <div className="flex flex-wrap gap-2">
              {techStack.map((t: string) => (
                <Badge key={t} variant="outline" className="text-xs px-3 py-1"><Tag className="h-3 w-3 mr-1" />{t}</Badge>
              ))}
            </div>
          </div>
        )}

        {screenshots.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-3">Screenshots</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {screenshots.map((s, i) => (
                <Image key={i} src={s} alt={`${project.title} screenshot ${i + 1}`} width={800} height={450} className="w-full h-52 object-cover rounded-2xl border border-border-primary" unoptimized />
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <Button asChild className="gradient-bg text-white"><Link href="/projects"><ArrowLeft className="h-4 w-4 mr-2" /> All Projects</Link></Button>
          {demoUrl && <Button asChild><a href={demoUrl} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4 mr-2" /> Live Demo</a></Button>}
          {sourceUrl && <Button asChild variant="outline"><a href={sourceUrl} target="_blank" rel="noopener noreferrer"><Github className="h-4 w-4 mr-2" /> Source Code</a></Button>}
        </div>
      </div>
    </main>
  )
}

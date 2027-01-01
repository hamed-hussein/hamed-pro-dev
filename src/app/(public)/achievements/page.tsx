import type { Metadata } from 'next'
import { absoluteUrl } from '@/lib/utils/seo'
import { Breadcrumbs } from '@/components/shared/Breadcrumbs'
import { SectionHeading } from '@/components/shared/SectionHeading'
import { AchievementsView } from '@/components/achievements/AchievementsView'
import { MyCertificates } from '@/components/achievements/MyCertificates'
import { getPublishedAchievements, getSettingsCached } from '@/lib/data/public'

// Server-rendered: achievements + resume URL come from the cached data
// layer. Only the scroll animations (view) and the logged-in student's
// own certificates stay client-side.
export const metadata: Metadata = {
  title: 'Achievements',
  description: "Milestones, awards, certificates, and recognitions along Hamed Hussein's journey as a developer.",
  alternates: { canonical: absoluteUrl('/achievements') },
  openGraph: { title: 'Achievements', description: "Milestones, awards, certificates, and recognitions along Hamed Hussein's journey as a developer.", url: absoluteUrl('/achievements'), type: 'website' },
}

export default async function AchievementsPage() {
  const [rows, settings] = await Promise.all([getPublishedAchievements(), getSettingsCached()])

  const achievements = rows
    .map((a: any) => ({
      _id: a.id,
      title: a.title,
      description: a.description,
      year: String(a.date || '').slice(0, 4),
      type: (a.category || 'milestone') as any,
      link: a.certificate_url || '',
      image: a.image_url || '',
      issuer: a.issuer || '',
      order: a.order_index || 0,
      featured: a.is_published || false,
    }))
    .sort((a: any, b: any) => Number(b.year) - Number(a.year))

  return (
    <main id="main-content" className="min-h-screen bg-surface-primary py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Achievements' }]} />

        <SectionHeading
          eyebrow="Recognition & Milestones"
          title="Achievements"
          highlight="& Certificates"
          description="Milestones, awards, and credentials earned along the journey."
        />

        <AchievementsView achievements={achievements} resumeUrl={settings.resume_url || ''} />
        <MyCertificates />
      </div>
    </main>
  )
}

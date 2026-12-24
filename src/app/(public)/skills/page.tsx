import { MetadataInjector } from '@/components/shared/MetadataInjector'
import { Breadcrumbs } from '@/components/shared/Breadcrumbs'
import { SectionHeading } from '@/components/shared/SectionHeading'
import { SkillsTabs } from '@/components/skills/SkillsTabs'
import { getPublishedSkills } from '@/lib/data/public'

// Server-rendered: skills come from the cached data layer; only the
// category tabs are interactive (client island).
export default async function SkillsPage() {
  const skills = await getPublishedSkills()

  return (
    <main id="main-content" className="min-h-screen bg-surface-primary py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <MetadataInjector title="Skills & Expertise" description="Hamed Hussein (hamedprodev) — full stack developer & AI/ML engineer. React, Next.js, TypeScript, Node.js, Python, and more." url="/skills" />
        <Breadcrumbs items={[{ label: 'Skills' }]} />

        <SectionHeading
          eyebrow="Technologies & Tools"
          title="Skills &"
          highlight="Expertise"
          description="The stack I use daily to design, build, and ship full-stack and AI/ML products."
        />

        <SkillsTabs skills={skills} />
      </div>
    </main>
  )
}

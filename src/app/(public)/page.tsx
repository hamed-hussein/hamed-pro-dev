import { HeroSection } from '@/components/home/HeroSection'
import { StatsBar } from '@/components/home/StatsBar'
import { FeaturedProjects } from '@/components/home/FeaturedProjects'
import { SkillsSection } from '@/components/home/SkillsSection'
import { Testimonials } from '@/components/home/Testimonials'
import { CTASection } from '@/components/home/CTASection'
import { NewsletterSignup } from '@/components/home/NewsletterSignup'
import {
  getSettingsCached,
  getPublishedSkills,
  getPublishedStats,
  getPublishedTestimonials,
  getFeaturedProjects,
} from '@/lib/data/public'

// Server-rendered: content is fetched once on the server (cached, tag-
// revalidated by admin writes) instead of five client waterfalls.
export default async function HomePage() {
  const [settings, skills, stats, testimonials, projects] = await Promise.all([
    getSettingsCached(),
    getPublishedSkills(),
    getPublishedStats(),
    getPublishedTestimonials(),
    getFeaturedProjects(),
  ])

  return (
    <>
      <HeroSection settings={settings} />
      <StatsBar stats={stats} settings={settings} />
      <FeaturedProjects projects={projects} />
      <SkillsSection skills={skills} />
      <Testimonials testimonials={testimonials} />
      <CTASection />
      <NewsletterSignup />
    </>
  )
}

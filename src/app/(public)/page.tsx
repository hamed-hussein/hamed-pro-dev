import { HeroSection } from '@/components/home/HeroSection'
import { StatsBar } from '@/components/home/StatsBar'
import { FeaturedProjects } from '@/components/home/FeaturedProjects'
import { SkillsSection } from '@/components/home/SkillsSection'
import { Testimonials } from '@/components/home/Testimonials'
import { CTASection } from '@/components/home/CTASection'
import { NewsletterSignup } from '@/components/home/NewsletterSignup'
import { PersonJsonLd, ProfessionalServiceJsonLd } from '@/components/shared/JsonLd'
import { absoluteUrl } from '@/lib/utils/seo'
import { ALTERNATE_NAMES, collectSameAs } from '@/lib/seo/identity'
import { resolveHomeStats } from '@/lib/content/home-stats'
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

  // Person schema on the homepage: the identity signal search engines use to
  // build a profile/knowledge panel. `sameAs` comes from the verified list in
  // lib/seo/identity plus anything configured in settings — deduped and
  // normalised to the canonical host, so the graph never splits between www and
  // non-www. Image falls back to the OG card rather than a path that 404s.
  const socialLinks: Record<string, string> = (settings as any)?.social_links || {}
  const sameAs = collectSameAs([
    ...Object.values(socialLinks),
    (settings as any)?.github_url,
    (settings as any)?.youtube_url,
    (settings as any)?.twitter_url,
    (settings as any)?.linkedin_url,
  ])
  const portrait: string | undefined =
    (settings as any)?.profile_photo && /^https?:\/\//.test((settings as any).profile_photo)
      ? (settings as any).profile_photo
      : absoluteUrl('/og/default.png')

  return (
    <>
      <PersonJsonLd
        name="Hamed Hussein"
        alternateName={[...ALTERNATE_NAMES]}
        jobTitle="Full Stack Developer & AI/ML Engineer"
        url={absoluteUrl('/')}
        image={portrait}
        email={(settings as any)?.contact_email || 'hamussein01@gmail.com'}
        address={{ street: 'Remera', locality: 'Kigali', region: 'Kigali', country: 'RW' }}
        knowsAbout={['Full-stack development', 'Artificial intelligence', 'Machine learning', 'Cybersecurity']}
        sameAs={sameAs.length > 0 ? sameAs : undefined}
      />
      {/* Matches the Google Business Profile listing: same name, address and
          phone as /contact and the footer. */}
      <ProfessionalServiceJsonLd
        url={absoluteUrl('/')}
        email={(settings as any)?.contact_email || 'hamussein01@gmail.com'}
        phone={(settings as any)?.contact_phone || '+250 793 553 492'}
        sameAs={sameAs.length > 0 ? sameAs : undefined}
      />
      <HeroSection settings={settings} />
      <StatsBar stats={resolveHomeStats(stats)} settings={settings} />
      <FeaturedProjects projects={projects} />
      <SkillsSection skills={skills} />
      <Testimonials testimonials={testimonials} />
      <CTASection />
      <NewsletterSignup />
    </>
  )
}

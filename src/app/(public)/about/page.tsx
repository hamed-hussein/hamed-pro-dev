import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Calendar, Briefcase, Award, Users, Code2, ArrowRight, Star, Download, Github, Linkedin, Twitter, Youtube, Instagram, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Breadcrumbs } from '@/components/shared/Breadcrumbs'
import { PersonJsonLd, ProfilePageJsonLd } from '@/components/shared/JsonLd'
import { Logo } from '@/components/shared/Logo'
import { absoluteUrl } from '@/lib/utils/seo'
import { getSettingsCached } from '@/lib/data/public'
import { AboutTabs } from '@/components/about/AboutTabs'

const iconMap: Record<string, any> = {
  github: Github, twitter: Twitter, linkedin: Linkedin, youtube: Youtube,
  instagram: Instagram, facebook: Send, discord: Send, whatsapp: Send, telegram: Send, tiktok: Send,
}

// Server-rendered: settings come from the cached data layer; only the
// tab switcher is a client island.
export const metadata: Metadata = {
  title: 'About Me',
  description: 'About Hamed Hussein — full stack developer & AI/ML engineer based in Kigali, Rwanda.',
  alternates: { canonical: absoluteUrl('/about') },
  openGraph: { title: 'About Me', description: 'About Hamed Hussein — full stack developer & AI/ML engineer based in Kigali, Rwanda.', url: absoluteUrl('/about'), type: 'website' },
}

export default async function AboutPage() {
  const settings = await getSettingsCached()

  const socialLinks: Record<string, string> = settings.social_links || {}
  const activeSocials = Object.entries(socialLinks).filter(([, url]) => url && typeof url === 'string' && url.trim())
  const socialUrls = activeSocials.map(([, url]) => url as string)

  const stats = [
    { value: '5+', label: 'Years Experience', icon: Briefcase },
    { value: '30+', label: 'Projects Completed', icon: Code2 },
    { value: '15+', label: 'Happy Clients', icon: Users },
    { value: '10+', label: 'Technologies', icon: Award },
  ]

  return (
    <main id="main-content" className="section-padding pt-24">
      <div className="container-wide">
        <Breadcrumbs items={[{ label: 'About' }]} />
        <PersonJsonLd name={settings.hero_name || 'Hamed Hussein'} jobTitle={settings.hero_title || 'Fullstack & AI/ML Engineer'} url={absoluteUrl('/about')} image={settings.profile_photo} sameAs={socialUrls.length > 0 ? socialUrls : undefined} />
        <ProfilePageJsonLd name={settings.hero_name || 'Hamed Hussein'} jobTitle={settings.hero_title || 'Fullstack & AI/ML Engineer'} url={absoluteUrl('/about')} image={settings.about_image || settings.profile_photo} sameAs={socialUrls.length > 0 ? socialUrls : undefined} />
        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          <div>
            <Badge className="mb-4 bg-brand-primary/10 text-brand-primary border-brand-primary/20">👋 About Me</Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Hi, I&apos;m <span className="gradient-text">{settings.hero_name || 'Hamed Hussein'}</span></h1>
            <p className="text-lg text-text-secondary mb-4">{settings.hero_title || 'Senior Fullstack Developer from Kigali, Rwanda'}</p>
            <p className="text-text-secondary mb-6">{settings.description || 'I build modern web applications, mobile apps, and AI-powered solutions. Passionate about creating technology that makes a difference in Africa and beyond. You can find me online as @hamedprodev.'}</p>
            <div className="flex flex-wrap items-center gap-4 text-sm text-text-muted mb-6">
              <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {settings.location || 'Kigali, Rwanda'}</span>
              <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Available for work</span>
              <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /> 5.0 Client Rating</span>
            </div>
            <div className="flex flex-wrap gap-3 mb-6">
              {activeSocials.map(([key, url]) => {
                const Icon = iconMap[key] || Send
                return (
                  <a key={key} href={url as string} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${key}`} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-tertiary/50 text-text-secondary hover:bg-brand-primary/20 hover:text-brand-primary transition-all text-sm capitalize">
                    <Icon className="h-4 w-4" /> {key}
                  </a>
                )
              })}
            </div>
            <div className="flex gap-3">
              <Button asChild className="gradient-bg text-white"><Link href="/contact">Contact Me <ArrowRight className="h-4 w-4 ml-1" /></Link></Button>
              <Button asChild variant="outline"><Link href="/cv"><Download className="h-4 w-4 mr-1" /> Download CV</Link></Button>
            </div>
          </div>
          <div className="relative flex justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/20 via-brand-secondary/10 to-transparent rounded-3xl blur-3xl" />
            <div className="relative w-72 h-72 rounded-2xl bg-gradient-to-br from-surface-card to-surface-secondary border border-border-primary flex items-center justify-center overflow-hidden">
              {(settings.about_image || settings.profile_photo) ? (
                  <Image src={settings.about_image || settings.profile_photo || 'https://i.ibb.co/3YP4yps3/hamedai.jpg'} alt="Hamed Hussein" fill sizes="288px" className="object-cover" unoptimized />
              ) : (
                <div className="text-center">
                  <Logo className="h-24 w-24 mx-auto mb-4" />
                  <p className="text-sm text-text-muted">Senior Fullstack Developer</p>
                  <p className="text-xs text-text-muted">Kigali, Rwanda</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {stats.map((s) => (
            <Card key={s.label} className="card-hover text-center"><CardContent className="p-6">
              <s.icon className="h-6 w-6 text-brand-primary mx-auto mb-2" />
              <div className="text-2xl font-bold mb-1">{s.value}</div>
              <div className="text-xs text-text-muted">{s.label}</div>
            </CardContent></Card>
          ))}
        </div>

        <AboutTabs settings={settings} />

        <div className="mt-16 rounded-2xl border border-border-primary bg-gradient-to-r from-surface-card to-surface-secondary p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div><h3 className="text-2xl font-bold mb-2">Let&apos;s work together</h3><p className="text-text-secondary">Have a project in mind? Let&apos;s build something amazing.</p></div>
          <Button asChild className="gradient-bg text-white shrink-0"><Link href="/contact">Start a Project <ArrowRight className="h-4 w-4 ml-1" /></Link></Button>
        </div>
      </div>
    </main>
  )
}

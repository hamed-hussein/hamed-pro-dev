import type { Metadata } from 'next'
import { absoluteUrl } from '@/lib/utils/seo'
import Link from 'next/link'
import { MessageCircle, Users, Calendar, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Breadcrumbs } from '@/components/shared/Breadcrumbs'
import { getSettingsCached } from '@/lib/data/public'

// Server-rendered: social links come from the cached settings layer.
export const metadata: Metadata = {
  title: 'Community',
  description: 'Join the Hamed Hussein developer community — meetups, forums, and collaboration.',
  alternates: { canonical: absoluteUrl('/community') },
  openGraph: { title: 'Community', description: 'Join the Hamed Hussein developer community — meetups, forums, and collaboration.', url: absoluteUrl('/community'), type: 'website' },
}

export default async function CommunityPage() {
  const settings = await getSettingsCached()
  const socials: Record<string, string> = settings.social_links || {}

  const channels = [
    { key: 'discord', icon: MessageCircle, title: 'Discord', desc: 'Join the developer community server' },
    { key: 'whatsapp', icon: Users, title: 'WhatsApp Group', desc: 'Rwanda developer community chat' },
    { key: 'telegram', icon: Send, title: 'Telegram', desc: 'Announcements and quick updates' },
    { key: 'youtube', icon: Calendar, title: 'YouTube', desc: 'Free tutorials and course previews' },
  ]

  return (
    <main id="main-content" className="section-padding pt-24">
      <div className="container-wide">
        <Breadcrumbs items={[{ label: 'Community' }]} />
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-4xl font-bold mb-4">Join the <span className="gradient-text">Community</span></h1>
          <p className="text-text-secondary">Learn together, share projects, and connect with developers in Rwanda and beyond.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {channels.map(ch => {
            const url = socials[ch.key]?.trim()
            return (
              <Card key={ch.key} className="card-hover">
                <CardContent className="p-6 flex flex-col items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-brand-primary/10 flex items-center justify-center">
                    <ch.icon className="h-6 w-6 text-brand-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-1">{ch.title}</h3>
                    <p className="text-sm text-text-secondary">{ch.desc}</p>
                  </div>
                  {url ? (
                    <Button asChild className="gradient-bg text-white">
                      <a href={url} target="_blank" rel="noopener noreferrer">Join {ch.title}</a>
                    </Button>
                  ) : (
                    <Button variant="outline" asChild>
                      <Link href="/contact">Coming Soon</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="mt-12 rounded-2xl glass-card p-8 text-center">
          <h3 className="text-xl font-semibold mb-2">Prefer email?</h3>
          <p className="text-text-secondary mb-4">Get weekly insights straight to your inbox.</p>
          <Button asChild className="gradient-bg text-white"><Link href="/newsletter">Subscribe to the Newsletter</Link></Button>
        </div>
      </div>
    </main>
  )
}

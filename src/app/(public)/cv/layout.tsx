import type { Metadata } from 'next'
import { absoluteUrl } from '@/lib/utils/seo'

/**
 * Server-side metadata for a client page. Injected from the browser it was
 * invisible to crawlers that do not run JavaScript (Bing, social bots).
 */
export const metadata: Metadata = {
  title: 'Resume / CV',
  description: 'Hamed Hussein — Fullstack & AI/ML Engineer. Resume with experience, education, skills, and achievements.',
  alternates: { canonical: absoluteUrl('/cv') },
  openGraph: { title: 'Resume / CV', description: 'Hamed Hussein — Fullstack & AI/ML Engineer. Resume with experience, education, skills, and achievements.', url: absoluteUrl('/cv'), type: 'website' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

import type { Metadata } from 'next'
import { absoluteUrl } from '@/lib/utils/seo'

/**
 * Server-side metadata for a client page. Injected from the browser it was
 * invisible to crawlers that do not run JavaScript (Bing, social bots).
 */
export const metadata: Metadata = {
  title: 'Search',
  description: 'Search projects, courses and pages across hamedhussein.is-a.dev.',
  alternates: { canonical: absoluteUrl('/search') },
  openGraph: { title: 'Search', description: 'Search projects, courses and pages across hamedhussein.is-a.dev.', url: absoluteUrl('/search'), type: 'website' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

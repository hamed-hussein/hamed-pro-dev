import type { Metadata } from 'next'
import { absoluteUrl } from '@/lib/utils/seo'

/**
 * Server-side metadata for a client page. Injected from the browser it was
 * invisible to crawlers that do not run JavaScript (Bing, social bots).
 */
export const metadata: Metadata = {
  title: 'Tools',
  description: 'Free developer tools and utilities built by Hamed Hussein.',
  alternates: { canonical: absoluteUrl('/tools') },
  openGraph: { title: 'Tools', description: 'Free developer tools and utilities built by Hamed Hussein.', url: absoluteUrl('/tools'), type: 'website' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

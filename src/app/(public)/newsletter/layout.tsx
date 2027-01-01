import type { Metadata } from 'next'
import { absoluteUrl } from '@/lib/utils/seo'

/**
 * Server-side metadata for a client page. Injected from the browser it was
 * invisible to crawlers that do not run JavaScript (Bing, social bots).
 */
export const metadata: Metadata = {
  title: 'Newsletter',
  description: 'Subscribe to the Hamed Hussein newsletter — practical notes on full-stack development, AI/ML and security.',
  alternates: { canonical: absoluteUrl('/newsletter') },
  openGraph: { title: 'Newsletter', description: 'Subscribe to the Hamed Hussein newsletter — practical notes on full-stack development, AI/ML and security.', url: absoluteUrl('/newsletter'), type: 'website' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

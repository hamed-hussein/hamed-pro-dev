import type { Metadata } from 'next'
import { absoluteUrl } from '@/lib/utils/seo'

/**
 * Server-side metadata for a client page. Injected from the browser it was
 * invisible to crawlers that do not run JavaScript (Bing, social bots).
 */
export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with Hamed Hussein — web development, mobile apps, AI/ML and consulting enquiries from Kigali, Rwanda.',
  alternates: { canonical: absoluteUrl('/contact') },
  openGraph: { title: 'Contact', description: 'Get in touch with Hamed Hussein — web development, mobile apps, AI/ML and consulting enquiries from Kigali, Rwanda.', url: absoluteUrl('/contact'), type: 'website' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

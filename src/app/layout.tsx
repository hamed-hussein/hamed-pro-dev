import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Providers } from '@/components/providers'
import { Toaster } from 'sonner'
import { ScrollToTop } from '@/components/shared/ScrollToTop'
import { ServiceWorkerRegister } from '@/components/shared/ServiceWorkerRegister'
import { WebSiteJsonLd } from '@/components/shared/JsonLd'
import { getDocuments } from '@/lib/supabase/db'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

// Kept dynamic on purpose. Switching to ISR (`revalidate = 60`) prerendered the
// homepage at build time with EMPTY data — every DB-driven section (stats,
// projects, skills, testimonials) rendered blank because unstable_cache returns
// nothing during static generation here. A faster TTFB is not worth shipping a
// possibly-blank homepage. Revisit only with a verified prerender fix.
export const dynamic = 'force-dynamic'

const inter = localFont({
  src: [
    { path: '../../public/fonts/Inter-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/Inter-Medium.woff2', weight: '500', style: 'normal' },
    { path: '../../public/fonts/Inter-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: '../../public/fonts/Inter-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-inter',
  fallback: ['system-ui', 'sans-serif'],
})

const defaultMetadata: Metadata = {
  title: { default: 'Hamed Hussein (AKA hamedprodev) — Full Stack Developer & AI/ML Engineer', template: '%s | Hamed Hussein' },
  description: 'Hamed Hussein, AKA hamedprodev, is a full stack developer and AI/ML engineer based in Kigali, Rwanda — building modern web apps, AI-powered solutions, free courses, and verifiable certificates.',
  keywords: ['Hamed Hussein', 'hamedprodev', 'Full Stack Developer', 'AI/ML Engineer', 'Rwanda', 'Kigali', 'React', 'Next.js', 'Python', 'Machine Learning'],
  authors: [{ name: 'Hamed Hussein' }],
  creator: 'Hamed Hussein',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://hamedhussein.is-a.dev'),
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Hamed Hussein',
    title: 'Hamed Hussein (AKA hamedprodev) — Full Stack Developer & AI/ML Engineer',
    description: 'Full stack developer & AI/ML engineer from Kigali, Rwanda. Free courses, verifiable certificates, and innovative products.',
    images: [{ url: '/og/default.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hamed Hussein (AKA hamedprodev) — Full Stack Developer & AI/ML Engineer',
    description: 'Full stack developer & AI/ML engineer from Kigali, Rwanda. Free courses and verifiable certificates.',
    creator: '@hamedProDev',
    images: ['/og/default.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  // Google verification is rendered as a list of tags (see GSC_TOKENS below),
  // because Search Console issues one token per property and an old property
  // keeps demanding its own token. Bing and Yandex are single-token.
  verification: {
    other: {
      ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : {}),
      ...(process.env.NEXT_PUBLIC_YANDEX_VERIFICATION
        ? { 'yandex-verification': process.env.NEXT_PUBLIC_YANDEX_VERIFICATION }
        : {}),
    },
  },
  icons: { icon: '/logo.svg', shortcut: '/logo.svg', apple: '/logo.svg' },
}

// Override the static defaults with the admin's SEO settings when present
// (safe: falls back to the defaults if Supabase or settings aren't available).
export async function generateMetadata(): Promise<Metadata> {
  try {
    const docs = await getDocuments('settings', { limit: 1 })
    const seo = docs[0]?.seo_defaults
    if (!seo) return defaultMetadata

    const title = seo.metaTitle || (defaultMetadata.title as any)?.default
    const description = seo.metaDescription || defaultMetadata.description
    const keywords = Array.isArray(seo.keywords) && seo.keywords.length > 0 ? seo.keywords : defaultMetadata.keywords
    const ogImage = seo.ogImage || '/og/default.png'

    return {
      ...defaultMetadata,
      title: { default: title, template: '%s | Hamed Hussein' },
      description,
      keywords,
      openGraph: {
        ...defaultMetadata.openGraph,
        title,
        description,
        images: [{ url: ogImage, width: 1200, height: 630 }],
      },
      twitter: {
        ...defaultMetadata.twitter,
        title,
        description,
        images: [ogImage],
      },
    }
  } catch {
    return defaultMetadata
  }
}

/**
 * Every Google Search Console property that points at this site needs its own
 * `google-site-verification` meta tag. Tokens are public by design — they ship
 * in the page HTML — so keeping them here is safe, and serving several at once
 * means verifying a second property never breaks the first.
 *
 * Add new ones via NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION (primary) or by
 * appending to this list.
 */
const GSC_TOKENS: string[] = Array.from(
  new Set(
    [
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
      'Ck4qldG5tD5R2SxUMCeprccrDNwaKU3C8Z1rkDf1Wcw',
      'aFMAiWBs7VOzUCHW-SK5xiuZgD7hc6IZLXLtMCKsWhk',
    ].filter((t): t is string => typeof t === 'string' && t.length > 10)
  )
)

export const viewport: Viewport = {
  themeColor: '#7c3aed',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {GSC_TOKENS.map(token => (
          <meta key={token} name="google-site-verification" content={token} />
        ))}
      </head>
      <body className={inter.variable}>
        <Providers>
          <WebSiteJsonLd />
          <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-brand-primary focus:text-white focus:rounded-lg">Skip to main content</a>
          {children}
          <Toaster position="bottom-right" theme="dark" richColors />
          <ScrollToTop />
          <ServiceWorkerRegister />
        </Providers>
        <Analytics />
      </body>
    </html>
  )
}

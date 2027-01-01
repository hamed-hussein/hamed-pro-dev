export function WebSiteJsonLd() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://hamedhussein.is-a.dev'
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Hamed Hussein',
    url: baseUrl,
    description: 'Personal developer ecosystem of Hamed Hussein — Fullstack & AI/ML Engineer',
    author: { '@type': 'Person', name: 'Hamed Hussein' },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${baseUrl}/search?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}

export function ProfilePageJsonLd({ name, jobTitle, url, image, sameAs }: {
  name: string; jobTitle: string; url: string; image?: string; sameAs?: string[]
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: `About ${name}`,
    mainEntity: {
      '@type': 'Person',
      name,
      jobTitle,
      url,
      image,
      sameAs,
    },
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}

export function FAQJsonLd({ items }: { items: { question: string; answer: string }[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(i => ({
      '@type': 'Question',
      name: i.question,
      acceptedAnswer: { '@type': 'Answer', text: i.answer },
    })),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}

export function ItemListJsonLd({ items, type, name }: {
  items: { name: string; url: string; description?: string }[]
  type: string
  name: string
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: items.map((i, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: { '@type': type, name: i.name, url: i.url, description: i.description },
    })),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}

export function PersonJsonLd({
  name,
  alternateName,
  jobTitle,
  url,
  image,
  sameAs,
  address,
  email,
  knowsAbout,
}: {
  name: string
  alternateName?: string | string[]
  jobTitle: string
  url: string
  image?: string
  sameAs?: string[]
  address?: { locality?: string; region?: string; country?: string; street?: string }
  email?: string
  knowsAbout?: string[]
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    ...(alternateName ? { alternateName } : {}),
    jobTitle,
    url,
    ...(image ? { image } : {}),
    ...(email ? { email } : {}),
    ...(address
      ? {
          address: {
            '@type': 'PostalAddress',
            ...(address.street ? { streetAddress: address.street } : {}),
            ...(address.locality ? { addressLocality: address.locality } : {}),
            ...(address.region ? { addressRegion: address.region } : {}),
            ...(address.country ? { addressCountry: address.country } : {}),
          },
        }
      : {}),
    ...(knowsAbout && knowsAbout.length > 0 ? { knowsAbout } : {}),
    ...(sameAs && sameAs.length > 0 ? { sameAs } : {}),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}

export function CourseJsonLd({ name, description, provider, url }: {
  name: string; description: string; provider: string; url: string
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name,
    description,
    provider: { '@type': 'Person', name: provider },
    url,
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}

export function BreadcrumbJsonLd({ items }: { items: { name: string; url: string }[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}

/**
 * Local business schema for the Google Business Profile / Maps listing.
 *
 * Google cross-checks name, address and phone against the website before it
 * will verify a profile, so these values must match exactly what /contact and
 * the footer show. Everything is overridable from admin settings; the fallbacks
 * are the same ones /contact already uses.
 */
export function ProfessionalServiceJsonLd({
  url,
  email,
  phone,
  locality = 'Kigali',
  region = 'Kigali',
  country = 'RW',
  street = 'Remera',
  sameAs,
}: {
  url: string
  email?: string
  phone?: string
  locality?: string
  region?: string
  country?: string
  street?: string
  sameAs?: string[]
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Hamed Hussein — Full Stack Developer & AI/ML Engineer',
    url,
    image: `${url.replace(/\/$/, '')}/og/default.png`,
    description:
      'Full-stack development, AI and machine learning, and cybersecurity — from web and mobile apps to security testing. Based in Kigali, Rwanda; working remotely worldwide.',
    ...(email ? { email } : {}),
    ...(phone ? { telephone: phone } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: street,
      addressLocality: locality,
      addressRegion: region,
      addressCountry: country,
    },
    areaServed: [
      { '@type': 'City', name: 'Kigali' },
      { '@type': 'Country', name: 'Rwanda' },
    ],
    knowsAbout: ['Full-stack development', 'AI and machine learning', 'Cybersecurity'],
    ...(sameAs && sameAs.length > 0 ? { sameAs } : {}),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}

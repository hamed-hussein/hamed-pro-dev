'use client'

import { useState } from 'react'
import { MapPin } from 'lucide-react'

/**
 * Map that loads only when tapped.
 *
 * The footer used to embed OpenStreetMap in an iframe on every page view: a
 * third-party connection competing with the page itself on a slow link, and an
 * empty white box when it failed. Now the iframe is only mounted after the
 * visitor asks for it; until then they see a lightweight tile they can tap.
 */
const EMBED_SRC =
  'https://www.openstreetmap.org/export/embed.html?bbox=30.0984%2C-1.9567%2C30.1284%2C-1.9267&layer=mapnik&marker=-1.9417%2C30.1134'
const EXTERNAL_URL = 'https://www.openstreetmap.org/?mlat=-1.9417&mlon=30.1134#map=15/-1.9417/30.1134'

export function MapCard({ label }: { label: string }) {
  const [loaded, setLoaded] = useState(false)

  if (loaded) {
    return (
      <div className="h-32 w-full overflow-hidden rounded-lg border border-border-primary bg-surface-card">
        <iframe
          title={`${label} — map`}
          src={EMBED_SRC}
          className="pointer-events-none h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setLoaded(true)}
      className="group relative flex h-32 w-full flex-col items-center justify-center gap-1.5 overflow-hidden rounded-lg border border-border-primary bg-surface-card text-center transition-colors hover:border-violet-400/40"
      aria-label={`Load map of ${label}`}
    >
      <span aria-hidden className="tech-grid absolute inset-0 opacity-60" />
      <MapPin className="relative h-5 w-5 text-brand-primary transition-transform duration-300 group-hover:-translate-y-0.5" />
      <span className="relative text-xs font-medium text-text-secondary">{label}</span>
      <span className="relative text-[10px] uppercase tracking-wider text-text-muted">
        Tap to load map
      </span>
    </button>
  )
}

export function MapExternalLink({ children }: { children: React.ReactNode }) {
  return (
    <a
      href={EXTERNAL_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-1.5 inline-block text-[11px] text-text-muted transition-colors hover:text-brand-primary"
    >
      {children}
    </a>
  )
}

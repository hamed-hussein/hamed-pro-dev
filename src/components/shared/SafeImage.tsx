'use client'

import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils/cn'

interface SafeImageProps {
  src?: string | null
  alt: string
  /** Tailwind classes for the wrapper (position/size/rounded). */
  className?: string
  /** Tailwind classes for the <img> itself. */
  imageClassName?: string
  sizes?: string
  priority?: boolean
  /** Short label shown in the placeholder when the image fails. */
  fallbackLabel?: string
  /** Letters shown in the placeholder (e.g. initials). */
  fallbackText?: string
}

/**
 * next/image with a graceful failure state.
 *
 * Project covers and the hero portrait are remote URLs; on an unreliable
 * connection they can simply never arrive. Without this, the frame stays blank
 * (the "blank project image" bug). Here a failed or missing source falls back
 * to a gradient tile with initials, so the layout always looks intentional.
 *
 * UI only — no data, routing or fetch behaviour is involved.
 */
export function SafeImage({
  src,
  alt,
  className,
  imageClassName,
  sizes = '(max-width: 768px) 100vw, 33vw',
  priority = false,
  fallbackLabel,
  fallbackText,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false)
  const hasSource = typeof src === 'string' && src.trim().length > 0

  if (!hasSource || failed) {
    return (
      <div
        className={cn(
          'relative flex items-center justify-center overflow-hidden',
          'bg-gradient-to-br from-violet-500/20 via-fuchsia-500/10 to-surface-secondary',
          className
        )}
        role="img"
        aria-label={alt}
      >
        <div className="tech-grid absolute inset-0 opacity-70" aria-hidden />
        <span className="relative z-10 rounded-xl bg-black/25 px-3 py-1.5 text-xs font-semibold tracking-wide text-white/90 backdrop-blur-sm">
          {fallbackText || fallbackLabel || 'Preview'}
        </span>
      </div>
    )
  }

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <Image
        src={src as string}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        loading={priority ? undefined : 'lazy'}
        onError={() => setFailed(true)}
        className={cn('object-cover', imageClassName)}
      />
    </div>
  )
}

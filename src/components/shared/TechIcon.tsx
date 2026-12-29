"use client"

import { ICONS, fallbackColor, type TechIconProps } from './tech-brand'
import { cn } from '@/lib/utils/cn'

/** Brand-colored technology icon with a monogram fallback for unknown names. */
export function TechIcon({ name, className, size = 22 }: TechIconProps) {
  const key = name.trim().toLowerCase()
  const icon = ICONS[key]

  if (!icon) {
    const color = fallbackColor(key)
    const monogram = name
      .split(/[\s._-]+/)
      .map(w => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
    return (
      <span
        className={cn('inline-flex items-center justify-center rounded-md font-bold text-white shrink-0', className)}
        style={{ width: size, height: size, backgroundColor: color, fontSize: Math.max(9, size * 0.42) }}
        aria-hidden="true"
      >
        {monogram}
      </span>
    )
  }

  const fill = icon.dark ? '#111827' : `#${icon.hex}`
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={cn('shrink-0', className)}
      fill={fill}
      role="img"
      aria-label={name}
    >
      <path d={icon.path} />
    </svg>
  )
}



'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, LayoutGrid, Mail, Menu } from 'lucide-react'
import { MobileNav } from './MobileNav'
import { cn } from '@/lib/utils/cn'

/**
 * Phone-only bottom navigation: the three destinations that matter daily, with
 * everything else one tap away in the existing slide-over menu.
 *
 * Fixed to the bottom, padded for the iOS home indicator, and hidden from
 * `md` upwards where the header nav takes over.
 */
const tabs = [
  { href: '/', label: 'Home', Icon: Home },
  { href: '/projects', label: 'Projects', Icon: LayoutGrid },
  { href: '/contact', label: 'Contact', Icon: Mail },
]

export function MobileTabBar() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/')

  return (
    <>
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border-primary bg-surface-primary/95 backdrop-blur-xl safe-bottom md:hidden"
      >
        <div className="grid grid-cols-4">
          {tabs.map(({ href, label, Icon }) => {
            const active = isActive(href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium transition-colors',
                  active ? 'text-brand-primary' : 'text-text-muted hover:text-text-secondary'
                )}
              >
                <Icon className={cn('h-5 w-5', active && 'drop-shadow-[0_0_6px_rgba(124,58,237,0.45)]')} />
                {label}
              </Link>
            )
          })}

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium text-text-muted transition-colors hover:text-text-secondary"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
            Menu
          </button>
        </div>
      </nav>

      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}

'use client'

import { useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/hooks/useAuth'

/**
 * UX gate for /admin-control — the real security boundary is
 * `requireAdmin()` on every API route plus Supabase Auth middleware.
 * The old PIN/password gate kept its credentials in the browser bundle
 * and protected nothing; it is gone. This only keeps non-admins out of
 * the admin UI (signed-in non-admins go to their dashboard, guests to
 * /login, which middleware would have done anyway).
 */
export function AdminRoleGate({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (isLoading) return
    if (!user) router.replace('/login?redirect=/admin-control')
    else if (user.role !== 'admin') router.replace('/dashboard')
  }, [isLoading, user, router])

  if (isLoading || !user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-primary">
        <div className="h-8 w-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return <>{children}</>
}

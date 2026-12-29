'use client'

import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'

/**
 * Route-level error state. The previous version printed `error.message` to the
 * visitor, which exposed internal messages (and Supabase errors verbatim). The
 * digest is shown instead so a report can be matched to the server log.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h2 className="mb-2 text-xl font-bold text-text-primary md:text-2xl">This page didn&apos;t load</h2>
      <p className="mb-6 max-w-md text-sm text-text-secondary">
        Something went wrong on our side. Your connection may have dropped — try again.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button onClick={reset} className="gradient-bg text-white">
          Try again
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">Go home</Link>
        </Button>
      </div>
      {error.digest && (
        <p className="mt-6 font-mono text-[11px] text-text-muted">Reference: {error.digest}</p>
      )}
    </div>
  )
}

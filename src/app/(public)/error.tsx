'use client'

import Link from 'next/link'
import { WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'

/**
 * Public-site error boundary. Same resilience rule as the rest of the UI:
 * tell the visitor what happened in plain language, offer a retry, never leak
 * the raw error message.
 */
export default function PublicError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-wide flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500">
        <WifiOff className="h-5 w-5" />
      </div>
      <h1 className="mb-2 text-xl font-bold text-text-primary md:text-2xl">Couldn&apos;t load this page</h1>
      <p className="mb-6 max-w-md text-sm text-text-secondary">
        On a slow or unstable connection this usually fixes itself. Try again, or head back home.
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

import Link from 'next/link'
import { ArrowRight, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'

/**
 * Closing call to action. Server-rendered with a static gradient wash (the
 * previous version ran three infinite motion loops for the same effect).
 */
export function CTASection() {
  return (
    <section className="section-padding">
      <div className="container-wide">
        <div className="relative overflow-hidden rounded-2xl border border-border-primary bg-gradient-to-br from-surface-card to-surface-secondary p-6 text-center md:p-14">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,var(--glow-a),transparent_65%)]"
          />
          <div aria-hidden className="tech-grid pointer-events-none absolute inset-0 opacity-50" />

          <div className="relative z-10">
            <h2 className="mb-3 text-2xl font-bold md:mb-4 md:text-4xl">
              Let&apos;s build something amazing together
            </h2>
            <p className="mx-auto mb-6 max-w-2xl text-sm text-text-secondary md:mb-8 md:text-base">
              Whether you need a web app, mobile app, AI solution, or consultation — I&apos;m here to help.
            </p>
            <div className="flex flex-col items-center justify-center gap-2.5 sm:flex-row sm:gap-3">
              <Button size="lg" asChild className="gradient-bg w-full text-white sm:w-auto">
                <Link href="/contact">
                  Start a project <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
                <Link href="/hire">
                  <Phone className="mr-2 h-4 w-4" /> Schedule a call
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'
import { useState } from 'react'
import { Send, Mail, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

/**
 * Newsletter form. The request is unchanged (POST /api/newsletter with
 * `{ email }`); only the presentation moved off framer-motion, and the
 * error state now offers an explicit retry instead of a bare message.
 */
export function NewsletterSignup() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    try {
      const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) })
      if (res.ok) { setStatus('success'); setEmail('') } else { setStatus('error') }
    } catch { setStatus('error') }
  }

  return (
    <section className="section-padding border-t border-border-primary">
      <div className="container-wide">
        <div className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
          <div>
            <div className="mb-3.5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="mb-1.5 text-xl font-bold md:text-2xl">Stay updated</h2>
            <p className="text-sm text-text-secondary md:text-base">
              Get the latest posts, courses, and opportunities delivered to your inbox. No spam, ever.
            </p>
          </div>

          <div>
            {status === 'success' ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
                <CheckCircle className="h-4 w-4 shrink-0" />
                Thanks for subscribing! Check your inbox.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <Input
                  id="newsletter-email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="flex-1"
                />
                <Button
                  type="submit"
                  disabled={status === 'loading'}
                  className="gradient-bg whitespace-nowrap text-white"
                >
                  <Send className="mr-2 h-4 w-4" />
                  {status === 'loading' ? 'Subscribing…' : 'Subscribe'}
                </Button>
              </form>
            )}

            {status === 'error' && (
              <p className="mt-2 flex items-center gap-2 text-sm text-red-400">
                Something went wrong.
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="underline underline-offset-2 hover:text-red-300"
                >
                  Try again
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

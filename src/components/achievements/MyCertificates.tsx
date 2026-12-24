'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BadgeCheck } from 'lucide-react'
import { FadeIn } from '@/components/shared/Animations'
import { useAuth } from '@/lib/hooks/useAuth'

interface Certificate {
  id: string
  certificate_number: string
  course_title: string
  recipient_name: string
  issue_date: string
  score: number | null
}

/** Logged-in students' own earned certificates — the only user-specific
 *  data on this page, so it stays a client island. */
export function MyCertificates() {
  const { user } = useAuth()
  const [certificates, setCertificates] = useState<Certificate[]>([])

  useEffect(() => {
    if (!user) return
    fetch('/api/certificates/me')
      .then(r => r.json())
      .then(d => { if (d.success) setCertificates(d.data || []) })
      .catch(() => {})
  }, [user])

  if (certificates.length === 0) return null

  return (
    <FadeIn className="mt-20">
      <div className="text-center mb-8">
        <span className="eyebrow mb-4">My Credentials</span>
        <h2 className="display text-3xl md:text-4xl text-text-primary">
          My <span className="gradient-text">Certificates</span>
        </h2>
        <p className="text-text-secondary mt-3 max-w-xl mx-auto">Every course you complete earns a verifiable certificate — all in one place.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {certificates.map(c => (
          <Link key={c.id} href={`/verify/${c.certificate_number}`} className="group flex items-center gap-4 rounded-2xl border border-border-primary bg-surface-card/60 p-5 card-hover">
            <div className="h-12 w-12 rounded-xl bg-green-500/10 border border-green-500/30 flex items-center justify-center shrink-0">
              <BadgeCheck className="h-6 w-6 text-green-500" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-text-primary truncate group-hover:text-brand-primary transition-colors">{c.course_title}</h3>
              <p className="text-xs text-text-muted">
                {new Date(c.issue_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                {c.score !== null && c.score !== undefined ? ` · ${c.score}%` : ''}
              </p>
              <p className="text-[11px] font-mono text-text-muted truncate">{c.certificate_number}</p>
            </div>
          </Link>
        ))}
      </div>
    </FadeIn>
  )
}

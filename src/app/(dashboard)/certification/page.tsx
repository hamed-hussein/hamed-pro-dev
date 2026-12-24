'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/hooks/useAuth'
import { Award, Loader2, Download, BadgeCheck, GraduationCap, Link2, Check, PlayCircle, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { MetadataInjector } from '@/components/shared/MetadataInjector'
import { cn } from '@/lib/utils/cn'

interface Certificate {
  id: string
  certificate_number: string
  course_title: string
  recipient_name: string
  issue_date: string
  score: number | null
  is_verified: boolean
}

interface InProgress {
  course_id: string
  slug: string
  title: string
  status: string
  progress: number
  completedCount: number
  totalCount: number
  unlockedLessonId: string | null
  needsFinalQuiz: boolean
  isCertificateIssued: boolean
}

export default function CertificationPage() {
  const { user, isLoading } = useAuth()
  const [certs, setCerts] = useState<Certificate[]>([])
  const [inProgress, setInProgress] = useState<InProgress[]>([])
  const [fetching, setFetching] = useState(true)
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    if (!user) { setFetching(false); return }
    let cancelled = false
    Promise.all([
      fetch('/api/certificates/me').then(r => r.json()).catch(() => ({ success: false, data: [] })),
      fetch('/api/enrollments/me').then(r => r.json()).catch(() => ({ success: false, data: [] })),
    ]).then(([certData, enrollData]) => {
      if (cancelled) return
      if (certData.success) setCerts(certData.data || [])
      if (enrollData.success) {
        setInProgress(
          (enrollData.data || []).filter((e: InProgress) => !e.isCertificateIssued && e.status === 'active'),
        )
      }
    }).finally(() => { if (!cancelled) setFetching(false) })
    return () => { cancelled = true }
  }, [user])

  const copyVerifyLink = async (number: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/verify/${number}`)
      setCopied(number)
      setTimeout(() => setCopied(null), 2000)
    } catch {}
  }

  if (isLoading || fetching) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand-primary" /></div>
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Award className="h-12 w-12 text-text-muted mb-4" />
        <h1 className="text-3xl font-bold mb-2">Certification</h1>
        <p className="text-text-muted mb-6">Sign in to view certificates you&apos;ve earned.</p>
        <Button asChild className="gradient-bg text-white"><Link href="/login">Sign In</Link></Button>
      </div>
    )
  }

  const hasAnything = certs.length > 0 || inProgress.length > 0

  return (
    <div>
      <MetadataInjector title="Certification" description="Certificates earned by completing free courses." url="/certification" />
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Certification</h1>
        <p className="text-text-secondary">Complete courses to earn verifiable certificates. Each one has a unique ID anyone can verify — share it on LinkedIn or your CV.</p>
      </div>

      {!hasAnything ? (
        <Card className="card-hover">
          <CardContent className="p-12 text-center">
            <GraduationCap className="h-12 w-12 text-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No certificates yet</h3>
            <p className="text-sm text-text-secondary mb-4">Complete a free course to earn your first certificate.</p>
            <Button asChild className="gradient-bg text-white"><Link href="/courses">Browse Courses</Link></Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {inProgress.length > 0 && (
            <section className="mb-10">
              <h2 className="text-lg font-semibold mb-3">In progress — keep going</h2>
              <div className="grid gap-4">
                {inProgress.map(e => (
                  <Card key={e.course_id} className="card-hover">
                    <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="h-11 w-11 shrink-0 rounded-xl bg-brand-primary/10 flex items-center justify-center">
                        <BookOpen className="h-5 w-5 text-brand-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate">{e.title}</h3>
                        <p className="text-xs text-text-muted mb-2">
                          {e.needsFinalQuiz ? 'All lessons done — take the final quiz to earn your certificate.' : `${e.completedCount} of ${e.totalCount} lessons complete`}
                        </p>
                        <div className="h-2 rounded-full bg-surface-tertiary overflow-hidden">
                          <div className="h-full rounded-full gradient-bg transition-all" style={{ width: `${Math.min(100, Math.max(0, e.progress || 0))}%` }} />
                        </div>
                      </div>
                      <Button asChild size="sm" className={cn('shrink-0 gradient-bg text-white', e.needsFinalQuiz && 'ring-2 ring-amber-400/60')}>
                        <Link href={e.unlockedLessonId ? `/courses/${e.slug}/lessons/${e.unlockedLessonId}` : `/courses/${e.slug}`}>
                          <PlayCircle className="h-4 w-4 mr-1" /> {e.needsFinalQuiz ? 'Final Quiz' : 'Continue'}
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {certs.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-3">Your certificates</h2>
              <div className="grid gap-6">
                {certs.map(cert => (
                  <Card key={cert.id} className="card-hover overflow-hidden">
                    <CardContent className="p-0">
                      <div className="p-6 sm:p-8 relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-fuchsia-500/10 pointer-events-none" />
                        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                          <div className="flex items-center gap-4">
                            <div className="h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-purple-400 flex items-center justify-center text-white shadow-sm">
                              <Award className="h-7 w-7" />
                            </div>
                            <div>
                              <p className="text-xs text-text-muted uppercase tracking-wider">Certificate of Completion</p>
                              <h3 className="text-xl font-bold text-text-primary">{cert.course_title}</h3>
                              <p className="text-sm text-text-secondary">
                                Awarded to <span className="font-medium text-text-primary">{cert.recipient_name}</span> · {new Date(cert.issue_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                                {cert.score !== null && cert.score !== undefined && <> · Score <span className="font-medium text-text-primary">{cert.score}%</span></>}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col sm:items-end gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs text-green-500 bg-green-500/10 border border-green-500/30 rounded-full px-3 py-1">
                              <BadgeCheck className="h-3.5 w-3.5" /> Verified
                            </span>
                            <span className="font-mono text-xs text-text-muted">{cert.certificate_number}</span>
                          </div>
                        </div>
                        <div className="relative flex flex-wrap gap-2 mt-6">
                          <Button size="sm" className="gradient-bg text-white" asChild>
                            <Link href={`/verify/${cert.certificate_number}`}><Download className="h-3.5 w-3.5 mr-1" /> View</Link>
                          </Button>
                          <Button size="sm" variant="outline" asChild>
                            <a href={`/api/certificates/${encodeURIComponent(cert.certificate_number)}/pdf?download=1`} rel="noopener noreferrer"><Download className="h-3.5 w-3.5 mr-1" /> Download PDF</a>
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => copyVerifyLink(cert.certificate_number)}>
                            {copied === cert.certificate_number ? <><Check className="h-3.5 w-3.5 mr-1" /> Link Copied</> : <><Link2 className="h-3.5 w-3.5 mr-1" /> Copy Verify Link</>}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}

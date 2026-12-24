'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Search, Loader2, Award, BadgeCheck, Ban, RotateCcw, Trash2, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

interface AdminCertificate {
  id: string
  certificate_number: string
  recipient_name: string
  course_title: string
  issue_date: string
  score: number | null
  is_verified: boolean
}

export default function AdminCertificatesPage() {
  const [certs, setCerts] = useState<AdminCertificate[]>([])
  const [total, setTotal] = useState(0)
  const [verified, setVerified] = useState(0)
  const [revoked, setRevoked] = useState(0)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async (q: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/certificates${q ? `?q=${encodeURIComponent(q)}` : ''}`)
      const data = await res.json()
      if (data.success) {
        setCerts(data.data.certificates || [])
        setTotal(data.data.total ?? 0)
        setVerified(data.data.verified ?? 0)
        setRevoked(data.data.revoked ?? 0)
        setError('')
      } else {
        setError(data.error || 'Failed to load certificates')
      }
    } catch {
      setError('Failed to load certificates')
    }
    setLoading(false)
  }, [])

  useEffect(() => { load('') }, [load])

  const runAction = async (cert: AdminCertificate, action: 'revoke' | 'restore' | 'delete') => {
    if (action === 'delete' && !window.confirm(`Permanently delete certificate ${cert.certificate_number}?`)) return
    setBusyId(cert.id)
    try {
      const res = await fetch(`/api/admin/certificates/${encodeURIComponent(cert.certificate_number)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      const data = await res.json()
      if (data.success) await load(query)
      else setError(data.error || 'Action failed')
    } catch {
      setError('Action failed')
    }
    setBusyId(null)
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Certificates</h1>
      <p className="text-text-muted text-sm mb-6">Every issued certificate. Revoking makes its public verify page and PDF return 404 immediately.</p>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-56 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <Input
            placeholder="Search by number, recipient, or course…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') load(query) }}
            className="pl-9"
          />
        </div>
        <Button size="sm" variant="outline" onClick={() => load(query)}>Search</Button>
        <span className="text-xs text-text-muted ml-auto">{total} total · {verified} verified · {revoked} revoked</span>
      </div>

      {error && <p className="text-red-400 text-sm mb-4" role="alert">{error}</p>}

      {loading ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-brand-primary" /></div>
      ) : certs.length === 0 ? (
        <Card><CardContent className="p-12 text-center">
          <Award className="h-10 w-10 text-text-muted mx-auto mb-3" />
          <p className="text-text-muted">No certificates found.</p>
        </CardContent></Card>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-text-muted border-b border-border-primary">
                  <th className="px-4 py-3 font-medium">Certificate</th>
                  <th className="px-4 py-3 font-medium">Recipient</th>
                  <th className="px-4 py-3 font-medium">Course</th>
                  <th className="px-4 py-3 font-medium">Issued</th>
                  <th className="px-4 py-3 font-medium">Score</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {certs.map(cert => (
                  <tr key={cert.id} className="border-b border-border-primary/60 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs">{cert.certificate_number}</td>
                    <td className="px-4 py-3">{cert.recipient_name}</td>
                    <td className="px-4 py-3">{cert.course_title}</td>
                    <td className="px-4 py-3 text-text-muted">{new Date(cert.issue_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                    <td className="px-4 py-3">{cert.score !== null && cert.score !== undefined ? `${cert.score}%` : '—'}</td>
                    <td className="px-4 py-3">
                      {cert.is_verified
                        ? <Badge className="bg-green-500/10 text-green-500 border-green-500/30"><BadgeCheck className="h-3 w-3 mr-1" /> Verified</Badge>
                        : <Badge variant="outline" className="text-red-400 border-red-500/30"><Ban className="h-3 w-3 mr-1" /> Revoked</Badge>}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button asChild size="sm" variant="ghost" title="Open public verification page">
                          <Link href={`/verify/${cert.certificate_number}`} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /></Link>
                        </Button>
                        {cert.is_verified ? (
                          <Button size="sm" variant="ghost" disabled={busyId === cert.id} onClick={() => runAction(cert, 'revoke')} title="Revoke certificate">
                            <Ban className="h-4 w-4" />
                          </Button>
                        ) : (
                          <Button size="sm" variant="ghost" disabled={busyId === cert.id} onClick={() => runAction(cert, 'restore')} title="Restore certificate">
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" disabled={busyId === cert.id} onClick={() => runAction(cert, 'delete')} title="Delete certificate">
                          <Trash2 className="h-4 w-4 text-red-400" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

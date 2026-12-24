'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Star, StarHalf, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils/cn'
import { useAuth } from '@/lib/hooks/useAuth'

interface Review {
  id: string
  rating: number
  title: string | null
  body: string
  created_at: string
  author: { name?: string; avatar_url?: string } | null
}

function Stars({ rating, size = 'h-4 w-4' }: { rating: number; size?: string }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={cn(size, i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-text-muted')} />
      ))}
    </span>
  )
}

/** Approved reviews + aggregate, plus a submission form for enrolled students. */
export function CourseReviews({ courseId, enrolled }: { courseId: string; enrolled: boolean }) {
  const { user } = useAuth()
  const [reviews, setReviews] = useState<Review[]>([])
  const [count, setCount] = useState(0)
  const [average, setAverage] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`/api/courses/${courseId}/reviews`)
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          setReviews(d.data.reviews || [])
          setCount(d.data.count ?? 0)
          setAverage(d.data.average ?? 0)
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true))
  }, [courseId])

  const submit = async () => {
    setError('')
    if (!body.trim() || body.trim().length < 3) return setError('Write a short review first.')
    setSaving(true)
    const res = await fetch(`/api/courses/${courseId}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating, title: title.trim() || undefined, body: body.trim() }),
    })
      .catch(() => null)
    setSaving(false)
    if (res && res.ok) setSubmitted(true)
    else setError(res ? 'Could not submit your review. Please try again.' : 'Network error — please try again.')
  }

  return (
    <section className="mt-12" aria-label="Course reviews">
      <h2 className="text-2xl font-bold mb-2">Student Reviews</h2>
      {loaded && count > 0 && (
        <p className="flex items-center gap-2 text-sm text-text-secondary mb-6">
          <Stars rating={average} /> <strong className="text-text-primary">{average.toFixed(1)}</strong> · {count} review{count === 1 ? '' : 's'}
        </p>
      )}

      <div className="space-y-4 mb-8">
        {reviews.map(r => (
          <Card key={r.id}>
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-2">
                <Stars rating={r.rating} />
                {r.title && <span className="font-medium text-text-primary">{r.title}</span>}
                <span className="ml-auto text-xs text-text-muted">{new Date(r.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-sm text-text-secondary leading-relaxed">{r.body}</p>
              {r.author?.name && <p className="text-xs text-text-muted mt-2">— {r.author.name}</p>}
            </CardContent>
          </Card>
        ))}
        {loaded && count === 0 && <p className="text-text-muted text-sm">No reviews yet — be the first to share what you learned.</p>}
      </div>

      {submitted ? (
        <Card>
          <CardContent className="p-5 text-sm text-text-secondary">
            Thanks! Your review was submitted and will appear here once approved.
          </CardContent>
        </Card>
      ) : !user ? (
        <p className="text-sm text-text-secondary">
          <Link href="/login" className="text-brand-primary hover:underline">Log in</Link> to leave a review.
        </p>
      ) : !enrolled ? (
        <p className="text-sm text-text-secondary">Enroll in this course to leave a review.</p>
      ) : (
        <Card>
          <CardContent className="p-5">
            <h3 className="font-semibold mb-3">Write a review</h3>
            <div className="flex items-center gap-1 mb-4" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map(i => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setRating(i)}
                  aria-label={`${i} star${i > 1 ? 's' : ''}`}
                  className={cn('p-1', i <= rating ? 'text-amber-400' : 'text-text-muted hover:text-amber-400')}
                >
                  <Star className={cn('h-6 w-6', i <= rating && 'fill-amber-400')} />
                </button>
              ))}
              <span className="ml-2 text-sm text-text-secondary">{rating} / 5</span>
            </div>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Review title (optional)"
              className="w-full mb-3 px-3 py-2 rounded-lg border border-border-primary bg-surface-secondary text-sm"
              maxLength={120}
            />
            <textarea
              value={body}
              onChange={e => setBody(e.target.value)}
              placeholder="What did you learn? What worked well, and what could be better?"
              rows={4}
              maxLength={2000}
              className="w-full px-3 py-2 rounded-lg border border-border-primary bg-surface-secondary text-sm"
            />
            {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
            <Button className="gradient-bg text-white mt-4" onClick={submit} disabled={saving}>
              <Send className="h-4 w-4 mr-2" /> {saving ? 'Submitting…' : 'Submit review'}
            </Button>
          </CardContent>
        </Card>
      )}
    </section>
  )
}

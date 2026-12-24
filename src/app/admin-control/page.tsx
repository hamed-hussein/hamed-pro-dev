'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FolderOpen, GraduationCap, Users, Settings, Zap, Trophy, TrendingUp, Eye, BarChart3, MessageSquare } from 'lucide-react'
import { AnalyticsChart } from '@/components/admin/AnalyticsChart'

interface Stats {
  projects: number
  courses: number
  users: number
  skills: number
  achievements: number
  siteStats: number
  testimonials: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({ projects: 0, courses: 0, users: 0, skills: 0, achievements: 0, siteStats: 0, testimonials: 0 })
  const [viewsByDay, setViewsByDay] = useState<{ name: string; views: number }[]>([])
  const [totalViews, setTotalViews] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/projects?all=true').then(r => r.json()),
      fetch('/api/courses?all=true').then(r => r.json()),
      fetch('/api/skills?all=true').then(r => r.json()),
      fetch('/api/achievements').then(r => r.json()),
      fetch('/api/users').then(r => r.json()),
      fetch('/api/stats?all=true').then(r => r.json()),
      fetch('/api/testimonials?all=true').then(r => r.json()),
      fetch('/api/analytics').then(r => r.json()).catch(() => ({ data: [] })),
    ]).then(([p, c, s, a, u, st, t, analytics]) => {
      setStats({
        projects: p.data?.length || 0,
        courses: c.data?.length || 0,
        skills: s.data?.length || 0,
        achievements: a.data?.length || 0,
        users: u.data?.length || 0,
        siteStats: st.data?.length || 0,
        testimonials: t.data?.length || 0,
      })
      // Aggregate real pageview events (last 30 days from the API) by day.
      const events: { page?: string; event?: string; created_at?: string }[] = Array.isArray(analytics.data) ? analytics.data : []
      const pageviews = events.filter(e => (e.event || 'pageview') === 'pageview' && e.created_at)
      setTotalViews(pageviews.length)
      const byDay = new Map<string, number>()
      for (const e of pageviews) {
        const day = e.created_at!.slice(0, 10)
        byDay.set(day, (byDay.get(day) || 0) + 1)
      }
      const days = Array.from({ length: 14 }, (_, i) => {
        const d = new Date()
        d.setDate(d.getDate() - (13 - i))
        return d.toISOString().slice(0, 10)
      })
      setViewsByDay(days.map(day => ({
        name: new Date(day + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        views: byDay.get(day) || 0,
      })))
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const cards = [
    { label: 'Projects', value: stats.projects, icon: FolderOpen, href: '/admin-control/projects', color: 'text-violet-500', bg: 'bg-violet-500/10' },
    { label: 'Courses', value: stats.courses, icon: GraduationCap, href: '/admin-control/courses', color: 'text-green-500', bg: 'bg-green-500/10' },
    { label: 'Skills', value: stats.skills, icon: Zap, href: '/admin-control/skills', color: 'text-teal-500', bg: 'bg-teal-500/10' },
    { label: 'Achievements', value: stats.achievements, icon: Trophy, href: '/admin-control/achievements', color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'Stats', value: stats.siteStats, icon: BarChart3, href: '/admin-control/stats', color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'Testimonials', value: stats.testimonials, icon: MessageSquare, href: '/admin-control/testimonials', color: 'text-teal-500', bg: 'bg-teal-500/10' },
    { label: 'Users', value: stats.users, icon: Users, href: '/admin-control/users', color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { label: 'Settings', value: null, icon: Settings, href: '/admin-control/settings', color: 'text-gray-500', bg: 'bg-gray-500/10' },
  ]

  const quickActions = [
    { label: 'New Project', href: '/admin-control/projects/new' },
    { label: 'New Course', href: '/admin-control/courses/new' },
    { label: 'New Skill', href: '/admin-control/skills/new' },
    { label: 'New Achievement', href: '/admin-control/achievements/new' },
    { label: 'New Stat', href: '/admin-control/stats/new' },
    { label: 'New Testimonial', href: '/admin-control/testimonials/new' },
    { label: 'Site Settings', href: '/admin-control/settings' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text-primary mb-1">Admin Dashboard</h1>
        <p className="text-text-muted">Manage your entire platform from here</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link href={s.href} className="block admin-card hover:shadow-sm transition-all duration-200 group">
              <s.icon className={`h-5 w-5 mb-2 ${s.color} group-hover:scale-110 transition-transform`} />
              <p className="text-2xl font-bold text-text-primary">{loading ? '...' : s.value ?? '—'}</p>
              <p className="text-sm text-text-muted">{s.label}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      {viewsByDay.length > 0 && (
        <div className="mb-8">
          <AnalyticsChart data={viewsByDay} title={`Page views — last 14 days (${totalViews.toLocaleString()} total)`} />
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="admin-card">
          <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-violet-500" />
            Quick Actions
          </h2>
          <div className="flex flex-wrap gap-2">
            {quickActions.map(a => (
              <Link key={a.href} href={a.href} className="px-3 py-1.5 rounded-lg bg-violet-500/10 text-violet-500 text-sm hover:bg-violet-500/20 transition-colors">
                {a.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="admin-card">
          <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Eye className="h-5 w-5 text-green-500" />
            Platform Overview
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-text-muted">Total Content</span><span className="text-text-primary font-medium">{stats.projects + stats.courses + stats.skills + stats.achievements} items</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Total Users</span><span className="text-text-primary font-medium">{stats.users}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Skills</span><span className="text-text-primary font-medium">{stats.skills}</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}

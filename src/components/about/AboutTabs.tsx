'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { GraduationCap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils/cn'

const tabs = ['About', 'Experience', 'Education']

const experiences = [
  { role: 'Senior Fullstack Developer', company: 'NovaSoft Solutions', period: '2023 - Present', desc: 'Leading development of enterprise web applications using Next.js, TypeScript, and cloud technologies.', tech: ['Next.js', 'TypeScript', 'AWS', 'MongoDB'] },
  { role: 'Fullstack Developer', company: 'Kwanda Facility', period: '2021 - 2023', desc: 'Built and maintained multiple client projects including e-commerce platforms and management systems.', tech: ['React', 'Node.js', 'PostgreSQL', 'Docker'] },
  { role: 'Frontend Developer', company: 'TechStart Rwanda', period: '2020 - 2021', desc: 'Developed responsive web interfaces and contributed to the design system.', tech: ['React', 'TypeScript', 'Tailwind CSS'] },
]

const educationData = [
  { degree: 'B.Sc. Computer Science', school: 'University of Rwanda', period: '2016 - 2020', desc: 'Specialized in software engineering and distributed systems.' },
  { degree: 'Fullstack Web Development', school: 'Andela Learning Program', period: '2019', desc: 'Intensive bootcamp covering React, Node.js, and agile methodologies.' },
]

const defaultSkills = [
  { name: 'React / Next.js', level: 95 },
  { name: 'TypeScript', level: 92 },
  { name: 'Node.js / Express', level: 90 },
  { name: 'Python / Django', level: 85 },
  { name: 'MongoDB / PostgreSQL', level: 88 },
  { name: 'AWS / Cloud', level: 80 },
  { name: 'Docker / DevOps', level: 78 },
  { name: 'UI/UX Design', level: 75 },
]

export function AboutTabs({ settings }: { settings: Record<string, any> }) {
  const [activeTab, setActiveTab] = useState('About')
  const skills = settings.skills || defaultSkills

  return (
    <>
      <div className="flex gap-4 border-b border-border-primary mb-8">
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={cn('pb-3 px-1 text-sm font-medium transition-all border-b-2 -mb-px', activeTab === tab ? 'border-brand-primary text-brand-primary' : 'border-transparent text-text-muted hover:text-text-secondary')}>{tab}</button>
        ))}
      </div>

      {activeTab === 'About' && (
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h2 className="text-xl font-semibold mb-4">My Journey</h2>
            <div className="space-y-4 text-text-secondary">
              <p>{settings.description || 'I started my programming journey in university, building simple websites and falling in love with the power of code. Over the past 5+ years, I\'ve evolved into a fullstack developer with expertise spanning frontend frameworks, backend systems, cloud infrastructure, and AI/ML. You can find me online as @hamedprodev.'}</p>
              <p>Based in {settings.location || 'Kigali, Rwanda'}, I&apos;m passionate about building technology that solves real problems in Africa. From agricultural marketplaces to enterprise management systems, I focus on creating solutions that are both technically excellent and impactful.</p>
            </div>
            {(settings.about_image || settings.profile_photo) && (
              <div className="mt-6 relative h-56 rounded-2xl overflow-hidden border border-border-primary">
                <Image src={settings.about_image || settings.profile_photo} alt="Hamed Hussein — about" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" unoptimized />
              </div>
            )}
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-4">Technical Skills</h2>
            <div className="space-y-4">
              {skills.map((s: any, i: number) => (
                <div key={s.name}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-text-muted">{s.level}%</span>
                  </div>
                  <div className="h-2 bg-surface-card rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${s.level}%` }} transition={{ duration: 1, delay: i * 0.1 }} className="h-full rounded-full gradient-bg" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Experience' && (
        <div className="space-y-6">
          {experiences.map((e, i) => (
            <motion.div key={e.role} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="card-hover"><CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div><h3 className="text-lg font-semibold">{e.role}</h3><p className="text-brand-primary text-sm">{e.company}</p></div>
                  <Badge variant="outline" className="w-fit text-xs">{e.period}</Badge>
                </div>
                <p className="text-sm text-text-secondary mb-4">{e.desc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {e.tech.map(t => <Badge key={t} className="text-xs bg-brand-primary/10 text-brand-primary border-brand-primary/20">{t}</Badge>)}
                </div>
              </CardContent></Card>
            </motion.div>
          ))}
        </div>
      )}

      {activeTab === 'Education' && (
        <div className="space-y-6">
          {educationData.map((e, i) => (
            <motion.div key={e.degree} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="card-hover"><CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                  <div><h3 className="text-lg font-semibold flex items-center gap-2"><GraduationCap className="h-5 w-5 text-brand-primary" /> {e.degree}</h3><p className="text-brand-primary text-sm">{e.school}</p></div>
                  <Badge variant="outline" className="w-fit text-xs">{e.period}</Badge>
                </div>
                <p className="text-sm text-text-secondary">{e.desc}</p>
              </CardContent></Card>
            </motion.div>
          ))}
        </div>
      )}
    </>
  )
}

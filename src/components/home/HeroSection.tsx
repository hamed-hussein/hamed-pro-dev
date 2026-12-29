import Link from 'next/link'
import { Github, Linkedin, Twitter, Instagram, Send, Briefcase, GraduationCap, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CV_PATH, CV_FILENAME } from '@/lib/cv'
import { SafeImage } from '@/components/shared/SafeImage'

const iconMap: Record<string, any> = {
  github: Github, twitter: Twitter, linkedin: Linkedin, youtube: Send,
  instagram: Instagram, facebook: Send, discord: Send, whatsapp: Send, telegram: Send, tiktok: Send,
}

// Hardcoded hero portrait (fallback when no profile photo is set in settings).
const HERO_IMAGE = 'https://i.ibb.co/3YP4yps3/hamedai.jpg'

// Rendered under the portrait on desktop instead of floating over the face.
const techChips = ['Next.js', 'TypeScript', 'Python', 'Tailwind CSS']

const terminalLines: { cmd: string; out: string; accent?: boolean }[] = [
  { cmd: 'whoami', out: 'Hamed Hussein — Full Stack Developer & AI Engineer' },
  { cmd: 'stack', out: 'TypeScript · Next.js · Node · Python · Postgres' },
  { cmd: 'location', out: 'Kigali, Rwanda (UTC+2) · remote-friendly' },
  { cmd: 'status', out: 'Available for work — replies within 24h', accent: true },
]

interface Settings {
  hero_name?: string
  hero_title?: string
  hero_subtitle?: string
  profile_photo?: string
  social_links?: Record<string, string>
}

/**
 * Homepage hero.
 *
 * Server component: nothing here waits on JavaScript, so the name, role and
 * portrait paint with the HTML. Motion is CSS only (`.rise`, caret blink) and
 * is disabled by the global prefers-reduced-motion guard.
 *
 * Phone layout: the portrait is the first paint, with the name/role set small
 * over a scrim at its base; everything else follows underneath. Desktop: text
 * column on the left, portrait on the right, tech chips beneath the portrait
 * (they used to float over the face), terminal card in the text column.
 */
export function HeroSection({ settings = {} }: { settings?: Settings }) {
  const socialLinks: Record<string, string> = settings.social_links || {}
  const socialEntries = Object.entries(socialLinks)
    .filter(([, url]) => url && typeof url === 'string' && url.trim())
    .slice(0, 5)

  const name = settings.hero_name || 'Hamed Hussein'
  const role = settings.hero_title || 'Full Stack Developer & AI Engineer'

  return (
    <section className="relative overflow-hidden">
      {/* Faint grid + glow, no DOM cost beyond two divs */}
      <div aria-hidden className="tech-grid pointer-events-none absolute inset-0 opacity-70" />
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-32 h-[26rem] w-[26rem] rounded-full bg-violet-500/20 blur-[110px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-20 h-[20rem] w-[20rem] rounded-full bg-fuchsia-500/10 blur-[100px]" />

      <div className="container-wide relative">
        <div className="relative grid gap-7 pb-14 pt-5 md:grid-cols-[1.04fr_0.96fr] md:items-center md:gap-14 md:pb-24 md:pt-12">
          {/* ----------------------------------------------------------------  portrait */}
          <div className="rise relative col-start-1 row-start-1 md:col-start-2 md:row-start-1 md:row-span-2 md:self-center">
            <div className="relative overflow-hidden rounded-[1.6rem] border border-border-primary bg-surface-tertiary shadow-glow md:rounded-[2rem]">
              <SafeImage
                src={settings.profile_photo || HERO_IMAGE}
                alt={`${name} — ${role}`}
                priority
                sizes="(max-width: 768px) 100vw, 46vw"
                className="aspect-[4/5] w-full md:aspect-[4/5]"
                imageClassName="object-cover object-top"
                fallbackText={name
                  .split(' ')
                  .map(part => part[0])
                  .join('')
                  .slice(0, 2)}
              />
              {/* Legibility scrim for the overlaid caption (phone only) */}
              <div aria-hidden className="hero-scrim pointer-events-none absolute inset-x-0 bottom-0 h-2/3 md:hidden" />
            </div>

            {/* Tech chips: beneath the portrait, never on the face */}
            <div className="mt-4 hidden flex-wrap items-center justify-center gap-2 md:flex">
              {techChips.map(chip => (
                <span
                  key={chip}
                  className="rounded-full border border-border-primary bg-surface-card px-3 py-1 text-xs font-medium text-text-secondary"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          {/* -------------------------------------------------  name block (over the photo on phones) */}
          <div className="z-20 col-start-1 row-start-1 self-end p-5 md:col-start-1 md:row-start-1 md:self-end md:p-0">
            <div className="rise flex flex-col items-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-emerald-300 backdrop-blur-sm md:text-[11px]">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                Available for work
              </span>

              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/70 md:text-sm md:normal-case md:tracking-normal md:text-text-muted">
                Hi, I&apos;m
              </p>

              <h1 className="text-[1.7rem] font-bold leading-[1.1] text-white md:text-5xl md:leading-tight md:text-text-primary lg:text-6xl">
                {name}
              </h1>

              <p className="text-[0.95rem] font-medium text-white/85 md:text-lg md:text-text-secondary">
                {role}
              </p>
            </div>
          </div>

          {/* -------------------------------------------------------------  actions */}
          <div className="rise rise-2 col-start-1 row-start-2 md:col-start-1 md:row-start-2 md:self-start">
            <p className="mb-5 max-w-md text-sm text-text-secondary md:mt-4 md:text-base">
              {settings.hero_subtitle || 'Building scalable solutions that make an impact.'}
            </p>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <Button size="lg" asChild className="gradient-bg w-full text-white sm:w-auto">
                <Link href="/hire">
                  <Briefcase className="mr-2 h-4 w-4" /> Hire Me
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
                <Link href="/register">
                  <GraduationCap className="mr-2 h-4 w-4" /> Learn free &amp; get certified
                </Link>
              </Button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <Link href="/projects" className="inline-flex items-center gap-1.5 text-text-secondary transition-colors hover:text-brand-primary">
                View my work <span aria-hidden>→</span>
              </Link>
              <span className="text-text-muted" aria-hidden>·</span>
              <a
                href={CV_PATH}
                download={CV_FILENAME}
                className="inline-flex items-center gap-1.5 text-text-secondary transition-colors hover:text-brand-primary"
              >
                Download CV <span aria-hidden>→</span>
              </a>
            </div>

            {/* ------------------------------------------------------  terminal card */}
            <div className="terminal mt-7 rounded-xl p-3.5 md:mt-8 md:p-4">
              <div className="mb-2.5 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-400/70" />
                <span className="h-2 w-2 rounded-full bg-amber-400/70" />
                <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
                <span className="ml-2 font-mono text-[10px] text-white/40">hamed@kigali — zsh</span>
              </div>
              <div className="space-y-1.5 font-mono text-[11px] leading-relaxed md:text-xs">
                {terminalLines.map(line => (
                  <div key={line.cmd}>
                    <p className="text-white/45">
                      <span className="text-fuchsia-400">~/hamed</span> <span className="text-violet-300">$</span> {line.cmd}
                    </p>
                    <p className={line.accent ? 'text-emerald-300' : 'text-white/80'}>{line.out}</p>
                  </div>
                ))}
                <p className="text-white/45">
                  <span className="text-fuchsia-400">~/hamed</span> <span className="text-violet-300">$</span>{' '}
                  <span className="terminal-caret inline-block h-3 w-1.5 translate-y-0.5 bg-violet-300 align-middle" aria-hidden />
                </p>
              </div>
            </div>

            {socialEntries.length > 0 && (
              <div className="mt-6">
                <p className="mb-2.5 text-xs uppercase tracking-wider text-text-muted">Let&apos;s connect</p>
                <div className="flex items-center gap-2.5">
                  {socialEntries.map(([key, url]) => {
                    const Icon = iconMap[key] || Send
                    return (
                      <a
                        key={key}
                        href={url as string}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={key.charAt(0).toUpperCase() + key.slice(1)}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-border-primary bg-surface-card text-text-secondary transition-colors hover:border-violet-400/40 hover:text-violet-400"
                      >
                        <Icon className="h-4 w-4" />
                      </a>
                    )
                  })}
                </div>
              </div>
            )}

            <p className="mt-6 inline-flex items-center gap-1.5 text-xs text-text-muted">
              <MapPin className="h-3.5 w-3.5" /> Kigali, Rwanda · UTC+2
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

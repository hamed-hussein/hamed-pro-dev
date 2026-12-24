# Audit & Roadmap — Completion Status (2026-12-22)

All phases below were implemented on branch `arena/40e68e62-hamed-pro-dev`:

- **Certificates first** — server-side PDF generation + QR verify link,
  idempotent issuance, admin certificate management, PDF-attached emails.
- **Phase 0** — rate limiting, draft-leak fixes, fail-closed endpoints,
  upload magic-byte hardening, security headers + CSP, dead-stack removal.
- **Phase 1** — `supabase/migrations/` baseline (0001–0004), RLS decision
  documented (service-role as boundary), schema-drift check in CI.
- **Phase 2** — zod validation on write routes, XP via atomic RPC only,
  Postgres FTS search, `test:api` + unit tests in CI.
- **Phase 3** — public pages server-rendered with cached data layer +
  `revalidateTag` on admin writes (home, projects, skills, about,
  achievements, courses, hire, community, project detail).
- **Phase 4** — course reviews, LinkedIn share, generated CV PDF,
  admin analytics chart, PWA manifest + service worker.

Remaining owner actions (not code): rotate any credentials that ever
touched git history, enable Supabase MFA for the admin account, set up
database backups, and do the Next 15 / React 19 upgrade on its own
branch (14.2.35 applied; remaining audit findings only clear on 15.x).

Verification: `type-check` ✅, `lint` ✅, `build` ✅, `test:api` 119/119 ✅,
`test:unit` 15/15 ✅, `test:video` 13/13 ✅, `check:schema` ✅.

---

# Audit & Roadmap — Hamed Hussein (hamed-pro-dev)

> **Date:** 2026-12-22 · **Branch audited:** `arena/40e68e62-hamed-pro-dev` @ `f110db1` (= `main`)
> **Supersedes:** `ANALYSIS.md` (2026-09-08). Many of its findings were fixed after it was
> written; this document re-verifies everything against the current code, remote branches,
> PRs, commits and a live `npm` run. **No application code was changed to produce this
> document** — it is the plan for what to change, in what order, and why.

---

## 0. Verdict in one paragraph

This is a real, working product, not a skeleton: a Next.js 14 portfolio + CMS +
free-courses-and-certificates platform on Supabase, with 57 pages, 47 API routes,
sequential lesson/quiz gating, certificate issuance + public verification, gamification,
and 101 mock-backed API tests. **It compiles, lints, builds and passes its tests.**
The risks are concentrated in **security of the public surface** (draft content and quiz
answers are readable by anyone, several unauthenticated write endpoints, a hardcoded
admin PIN/password still shipped to the browser), in **a database story nobody can
reproduce** (16 overlapping hand-run SQL files, an incomplete Jobs removal), and in
**architecture debt** (everything goes through the service-role key, almost every page
is a client component fetching on mount). Fix the first in days, the second in weeks;
the third only pays off if you commit to growing the learner side.

---

## 1. What was actually inspected

| Surface | Method | Result |
|---|---|---|
| Local checkout | `git status`, file inventory, `wc -l` | 189 source files, ~16,400 LOC in `src/` |
| Remote branches | `gh api …/branches` + `compare/main…<branch>` | 7 branches, all fully merged into `main` (0 ahead) except `main` itself |
| Commit history | `gh api …/commits` | **128 commits**, 2026-06-12 → 2026-09-09, last push 2026-09-09 |
| Pull requests | `gh pr list --state all` | #1–#5 merged (Arena sessions), **#6 open, external** (see §3) |
| CI | `gh run list` | Latest `main` runs green; PR #6 run failed |
| Code | Manual read of `db.ts`, `helpers.ts`, `server.ts`, `middleware.ts`, `AdminGate.tsx`, all 47 API routes' auth, enrollments/certificates/media/email/search, schema + migrations | Findings in §5–§7 |
| Build health | `npm install --legacy-peer-deps`, `npm run type-check`, `npm run lint`, `npm run build`, `npm run test:api`, `npm audit` | ✅ type-check · ✅ lint · ✅ build · ✅ **101/101 tests** · ⚠️ **31 audit findings (2 critical, 11 high)** |

> Note: the local clone is a **grafted shallow checkout** (1 commit visible). Branch/commit
> analysis above was done via the GitHub API, not local `git log`.

---

## 2. What the project is

Two audiences, one codebase — this dual identity is the source of most complexity:

1. **Hire me** — public portfolio: projects, skills, achievements, testimonials,
   stats, `/hire`, `/cv`, contact. Content is 100% admin-managed (no built-in catalog).
2. **Learn free** — registered students: enroll in courses → sequential lessons →
   quizzes (70% pass) → optional final quiz → verifiable certificate
   (`/verify/[number]`), plus XP, streaks, badges, comments, time tracking, referrals.

**Stack:** Next.js 14.2.18 App Router + TypeScript · Supabase (Postgres + Auth + Storage)
· Tailwind + Radix/shadcn-style primitives · Framer Motion · Recharts · react-markdown ·
Resend (email, optional) · deployed on Vercel (with a Render config also present).

**What is genuinely good and should be kept:**

- Authz is systematically enforced on mutations: every admin write calls `requireAdmin()`
  (checks Supabase session **and** `profiles.role === 'admin'`), every user-scoped route
  calls `getCurrentUser()` and checks ownership (enrollments, comments, progress).
- The learning core is sound: sequential-unlock enforcement, server-side quiz grading
  (`correctIndex` compared on the server), certificate check-then-issue with
  `UNIQUE(certificate_number)`, `UNIQUE(user_id, course_id)` on enrollments.
- The `101`-test mock-Supabase harness (`scripts/test/`) is a real asset — it catches
  authz regressions without a live database.
- `src/lib/supabase/db.ts`'s unknown-column retry keeps the admin CMS usable when a
  migration hasn't been applied yet (a pragmatic patch — see §7.3 for why it's a smell).
- `/api/seed`, `/api/users` POST and `/api/users/me` PUT — all three were open in the
  old `ANALYSIS.md` — are **now correctly gated / implemented**. The previous audit is stale.

---

## 3. Branches, PRs and commit history

### 3.1 Branches (remote)

| Branch | Head | vs `main` | Disposition |
|---|---|---|---|
| `main` | `f110db1` | — | Source of truth. **Not protected** (`protected: false` on every branch) |
| `arena/01a081b4…`, `arena/01a08580…`, `arena/01a0877f…`, `arena/01a087df…` | merged PRs #1, #3, #4, #5 | 0 ahead | Safe to delete |
| `fix/contact-fallbacks`, `fix-settings-save` | merged | 0 ahead | Safe to delete |
| `CodingWithBashir:main` (PR #6) | `fcf055ef` | **divergent fork** | **Do not merge** — see below |

### 3.2 PR #6 — the only open PR, and it is not a contribution

Opened 2026-09-21 by `CodingWithBashir`: 2 commits, **400 files, +4,317 / −5,004**.
It rebrands the whole site to *"CodingWithBashir"*, converts the app to a **static
export for GitHub Pages** (`basePath /CodingWithbashir_`), and commits the built
`docs/_next/static/**` output into the repo. Its CI run failed. This is a fork that
was built *from* this codebase, not a patch *for* it. **Action: close PR #6** (or ask
the author to rebase onto `main` as a proper feature branch if they want anything kept).
Until then it is noise in every `gh pr list` and a temptation to merge build artifacts.

### 3.3 Commit history shape (128 commits)

- **Backend churn:** MongoDB/NextAuth/Cloudinary → Firebase → **Supabase** (July 2026).
  The old stacks still leave residue in the repo (§6).
- **~60% of commits are `fix:`** — mostly the same class of bug repeated: snake_case vs
  camelCase field mapping, missing DB columns the admin form assumed, `is_published`
  filtering. The fixes landed, but the *pattern* (forms write fields the schema doesn't
  have; code hides the failure) is what Phase 2 must kill with a typed data layer.
- Feature removals by decision: Blog, Organizations, Jobs — all removed cleanly from UI,
  but the SQL record is inconsistent (§7.1).

---

## 4. Scorecard

| Area | Score | One-line justification |
|---|---|---|
| Build / types / lint | 🟢 Good | All green today |
| API tests | 🟢 Good | 101 mock tests pass; **not run in CI** |
| Learning logic (enroll → quiz → certificate) | 🟢 Good | Sequential, server-graded, verified |
| Admin authorization | 🟢 Good | `requireAdmin()` everywhere it matters |
| Public-surface security | 🔴 Poor | `?all=true` leaks drafts; quiz answers in client JS; unauthenticated email/unsubscribe endpoints |
| Database reproducibility | 🔴 Poor | 16 hand-run SQL files; Jobs removal incomplete; RLS decorative |
| Architecture / performance | 🟡 Fair | Service-role everywhere; 53/57 pages are client components; no ISR |
| Validation & input hygiene | 🟡 Fair | `zod` installed, never used in API routes; hand-rolled checks only |
| Documentation | 🟡 Fair | README good; `ANALYSIS.md`/`DATABASE_PLAN.md` stale; `render.yaml`/Firebase docs misleading |
| Dependency hygiene | 🟡 Fair | 31 audit findings; Next 14 + ESLint 8 EOL; `--legacy-peer-deps` required |

---

## 5. 🔴 Security — fix first (Phase 0)

All findings verified in the current tree. Severity = impact × exploitability.

### P0 — 1. `?all=true` exposes unpublished content to anyone
`src/app/api/courses/route.ts:13`, `projects/route.ts:14`, `achievements/route.ts:7`
treat `?all=true` as "skip the `is_published` filter" with **no auth check**. The admin UI
uses it (`admin-control/*/page.tsx`), but any anonymous visitor can fetch every draft
course/project/achievement. Worse, `GET /api/courses/[id]`, `GET /api/courses/slug/[slug]`
and `GET /api/courses/[id]/lessons` return **any** course/lesson regardless of
`is_published`. *Fix:* gate `all=true` behind `requireAdmin()`; public GETs filter
`is_published = true` (admins preview via a dedicated admin route).

### P0 — 2. Quiz answers ship to the browser
Lesson pages receive the full `lesson.quiz` including `correctIndex` and compare answers
client-side for instant feedback (`courses/[slug]/lessons/[lessonId]/page.tsx:325-333`).
Server grading exists in the progress route, but the client already knows every answer —
certificates are gameable by anyone who views page source. *Fix:* strip `correctIndex`
(and explanations) in public lesson payloads; keep client-side "check" purely cosmetic
by returning only pass/fail from the server, or move the check entirely server-side.

### P0 — 3. Hardcoded admin PIN + password still in the client bundle
`src/components/admin/AdminGate.tsx:17-18` — `ADMIN_PASSWORD = '@He00Ri#Ga4Da'`,
`ADMIN_PIN = '19890'`, plus a forgeable `admin-auth-gate=hamedpro-admin-verified`
cookie set by the browser. The real protection (`requireAdmin()`) is fine, but this gate
is security theatre and the password has been in git history since July. *Fix:* delete
the PIN/password gate entirely — the admin area is already behind Supabase Auth +
middleware; if a second factor is wanted, use Supabase MFA (TOTP), verified server-side.

### P0 — 4. Unauthenticated write endpoints
- `POST /api/email/welcome` — anyone can email any address (open relay / spam, and
  `referred_by` awards XP to an arbitrary user ID). *Fix:* require auth, or only call it
  server-side from the signup path (it is already server-side-capable).
- `POST /api/email/digest` — the `CRON_SECRET` check is **fail-open**: if the env var is
  unset, anyone can trigger a digest to every user. *Fix:* fail closed (401 when unset),
  and add the missing Vercel Cron entry (`vercel.json` has no `crons` block today).
- `DELETE /api/newsletter?email=…` — unauthenticated; anyone can unsubscribe any address.
  *Fix:* require a per-subscriber token (sent in the subscribe confirmation / stored
  hash) or sign the unsubscribe link.

### P1 — 5. Unescaped user input in outgoing email HTML
`src/app/api/contact/route.ts` interpolates `body.name/email/message` into email HTML;
`src/lib/email.ts` templates do the same for names/course titles. Stored contact data is
rendered in the admin inbox. *Fix:* one `escapeHtml()` helper used by every template;
use text + escaped HTML, never raw interpolation.

### P1 — 6. Upload validation trusts the client
`src/app/api/media/upload/route.ts` accepts any `image/*` or PDF by `file.type` (spoofable),
takes the extension from the filename unchecked, and lets admins supply an unsanitised
`folder`. SVG uploads are served publicly from Supabase Storage. *Fix:* allowlist by
extension **and** magic bytes (or re-encode images with `sharp`, which is already a
dependency), reject SVG/HTML, sanitise the folder to `[a-z0-9/_-]+`, derive extension
from the detected type, and set `Content-Disposition` appropriately.

### P1 — 7. No rate limiting anywhere
Contact, newsletter, analytics, login, comments and all API routes are unbounded.
`sendEmail` failures are swallowed, so abuse is invisible. *Fix:* in-memory/Upstash
rate limit per IP on public writes (contact ≤5/day, newsletter ≤5/hr, analytics ≤60/min),
plus a honeypot field on contact/newsletter. (Supabase Auth throttles login itself.)

### P1 — 8. RLS is decorative; everything uses the service-role key
Every DB call goes through `createServiceClient()` (`db.ts`, `helpers.ts`), bypassing
RLS entirely. The `apply-2026-09-08.sql` migration does rewrite admin policies to a
`public.is_admin()` function, but `schema.sql` still uses `app_metadata.role`, which the
signup trigger never sets — the two files disagree about the same database. *Fix (choose
one, don't drift):* **(a)** keep service-role, delete the misleading RLS policies and
document "API layer is the security boundary", or **(b)** migrate public reads to the
user-scoped client with correct RLS. Recommended: (a) for now — it is what the code
actually does — then (b) incrementally for the public read paths in Phase 2.

### P2 — 9. Error leakage & dead auth stubs
Most routes return `apiError(error.message, 500)`, leaking Postgres/PostgREST messages
(e.g. column names) to clients. `/api/auth/login|session|providers|logout` are no-ops
(login is client-side) that imply a server auth flow that doesn't exist. *Fix:* generic
500s + server-side logging; delete the stubs (or implement them for real).

### P2 — 10. Missing security headers
`next.config.js` sets X-Frame-Options, nosniff, referrer, HSTS and a deprecated
X-XSS-Protection, but **no `Content-Security-Policy`** and no `Permissions-Policy`.
*Fix:* add a CSP (start report-only, then enforce), `Permissions-Policy`, and remove
the deprecated header.

### What is *not* a finding anymore (fixed since `ANALYSIS.md`)
`/api/seed` is gated by `SEED_SECRET` or admin; `/api/users` POST is admin-only;
`/api/users/me` PUT exists with an allowlist; middleware really protects the dashboard
and admin routes; `scripts/seed.js` no longer contains the leaked MongoDB credentials
(it now requires env vars — though its dependencies aren't installed, §6).

---

## 6. 🟠 Logic & functional findings

1. **Draft previews leak through the slug path.** The lesson page resolves courses by
   slug "also works for draft courses while the admin previews them" — i.e. drafts are
   intentionally public via slug. Same root cause as P0-1; fix together.
2. **Certificates can duplicate.** `certificates` has `UNIQUE(certificate_number)` but
   no `UNIQUE(user_id, course_id)`. The check-then-insert in the progress/complete
   routes is racy under double-clicks/retries. *Fix:* add the unique index and upsert.
3. **XP is not idempotent.** `awardXp()` inserts an event then calls `add_xp()` RPC,
   with a read-modify-write fallback. Retrying a lesson submission can double-count;
   `getGamification` weekly totals come from events while `xp_points` comes from the
   profile, so the two can disagree. *Fix:* make `add_xp` the only path (apply the RPC
   migration everywhere), guard events with a unique `(user_id, event, meta->>'lesson_id')`
   or accept XP as "best-effort" and say so.
4. **No request validation.** `src/lib/validations/*.ts` (zod) is imported by nothing;
   API routes hand-check a few fields. Length/format limits are absent on contact,
   comments (capped at 1000 chars — good), newsletter email, and most admin writes.
   *Fix:* wire zod into every route via one `parseBody(schema)` helper.
5. **Search is a full-table scan.** `/api/search` loads *all* published projects,
   courses and lessons and filters in JS; the GIN FTS indexes in the schema are unused.
   Fine at 20 rows, broken at 2,000. *Fix:* Postgres `websearch_to_tsquery` on the
   existing indexes (or MeiliSearch only if the catalog outgrows Postgres).
6. **GETs with side effects.** `GET /api/settings` creates a settings row if missing;
   `GET /api/courses`/`projects` return empty lists and swallow errors, hiding outages.
   *Fix:* seed-on-boot job, not a read path.
7. **Client-trusted time tracking** (`/api/lessons/[lessonId]/time` caps each call at
   60 s but a script can call it every second). Low stakes (time is only a stat) — cap
   by server-side last-seen timestamp if it ever feeds badges.
8. **Dead / misleading code.** `src/app/api/auth/*` stubs; `public/index.html` is a
   redirect stub to `hamedprodev.vercel.app`; `src/app/(public)/tools/page.tsx:100`
   builds HTML with regex and `dangerouslySetInnerHTML` (local-only, self-XSS class —
   replace with the same `react-markdown` used everywhere else); `Footer.tsx` and
   `JsonLd.tsx` use `dangerouslySetInnerHTML` with JSON.stringify — safe only because
   input is internally generated; audit if settings become user-editable HTML.
9. **Legacy stacks still present.** `functions/` (Firebase Functions), `firestore.rules`,
   `storage.rules`, `firestore.indexes.json`, `.firebase/`, Firebase env vars in
   `render.yaml`, and `scripts/seed.js` (MongoDB/`bcryptjs`, neither in `package.json` —
   it cannot run). All dead weight from the pre-Supabase eras. *Fix:* delete in Phase 0;
   keep only Vercel as the deploy target (delete `render.yaml` too — it also carries a
   second admin email and Firebase secrets-in-waiting).

---

## 7. 🟡 Database & architecture debt

### 7.1 Migrations: 16 files, no history, one incomplete removal
`supabase/` contains `schema.sql`, `apply-2026-09-08.sql` (806 lines, "the one-file
migration"), `fix-*.sql` (6), dated `2026-09-08/09_*.sql` (5), `cleanup.sql`,
`storage-policies.sql` and `plan/…`. PR #5 removed Jobs from the UI/seeder, but
`apply-2026-09-08.sql` **still creates `jobs` and `saved_jobs`** (lines 137, 686) and
the base schema still carries `blog_posts`/`organizations` removal scripts alongside.
Nobody can say which files were applied to production, in what order. *Fix (Phase 1):*
adopt `supabase/migrations/` with numbered, timestamped files via the Supabase CLI,
squash the current state into one baseline `0001_baseline.sql`, record applied versions
in a `schema_migrations` table, and drop `fix-*.sql`/`plan/` into `docs/` (history, not
instructions). **Verify against the live database first** (`pg_dump --schema-only`) —
do not trust any single file.

### 7.2 RLS vs service-role
See P1-8. Until decided, every new table must be created with a policy *or* explicitly
marked "service-role only" — no silent default.

### 7.3 The unknown-column retry is masking drift
`db.ts`'s `writeWithColumnFallback` drops any column PostgREST rejects and retries.
It saved the admin CMS many times, but it also means **a missing migration never fails
loudly** — data silently doesn't persist. Keep it as a safety net, but add a startup
check (or CI job) that diffs `information_schema.columns` against the code's expected
columns and fails the build/deploy when they diverge.

### 7.4 Performance & rendering
53 of 57 pages are `'use client'` and fetch via `useEffect` — no server components,
no `revalidate`, no caching: every public page pays a client round-trip, and the
dashboard ships **316 kB** of first-load JS. *Fix (Phase 3, incremental):* convert
public content pages (home, projects, courses, about, skills, achievements) to server
components reading via a cached service client (`unstable_cache` / `revalidatePath`
on admin writes); keep interactivity in small client islands. This also fixes SEO/OG
reliability and removes a class of "flash of empty state" bugs.

### 7.5 Dependencies
Next 14.2.18 (EOL line, security advisories), ESLint 8 (EOL), `@react-email/*` 0.0.x
(installed but unused — `sendEmail` is raw Resend REST). `npm audit` today: 31 findings
(21 production: 2 critical, 6 high — mostly transitive `zod`/`nanoid`/`brace-expansion`
chains, fixable with `npm audit fix` + a zod 4 bump). **Do not big-bang to Next 15 /
React 19** until Phases 0–2 land; then do it as its own branch with the test suite as
the safety net. `--legacy-peer-deps` in every install command is a symptom of peer
conflicts that the Next 15 upgrade resolves.

---

## 8. How we develop it from here — phased plan

Rules for all phases: work on a feature branch off `main`, one PR per phase (or per
finding), `npm run test:api` + build green before merge, and **protect `main`** (require
PR + green CI) once Phase 0 starts. No more direct merges of Arena sessions into
`main` without review.

### Phase 0 — Stop the bleeding (1–2 days) 🔴
*Goal: no anonymous user can see drafts, cheat quizzes, or trigger abuse.*
1. Gate `?all=true` behind admin; filter `is_published` on all public GETs (P0-1).
2. Strip `correctIndex`/explanations from public lesson payloads (P0-2).
3. Delete `AdminGate` PIN/password + cookie; rely on Supabase Auth + middleware (P0-3).
4. Fail-closed `CRON_SECRET`; auth-gate `/api/email/welcome`; token-based unsubscribe (P0-4).
5. `escapeHtml()` everywhere email/inbox HTML is built (P1-5).
6. Delete dead stacks: `functions/`, `firestore.*`, `.firebase/`, `render.yaml`,
   `scripts/seed.js`, `public/index.html` (P1-9 cleanup), close PR #6.
7. Add CSP (report-only) + Permissions-Policy; generic 500s (P2-9/10).
**Acceptance:** anonymous `curl` to `?all=true`, draft slug and lesson quiz shows no
answers; unauthenticated digest/welcome/unsubscribe all return 401/403; admin still
works end-to-end (101 tests + a manual admin pass).

### Phase 1 — One database, one source of truth (3–5 days)
1. `supabase/migrations/` + baseline from a live `pg_dump`; delete `fix-*.sql`.
2. Add `UNIQUE(user_id, course_id)` on certificates; add `schema_migrations`.
3. Decide RLS: document service-role-as-boundary, or start the public-read RLS migration.
4. Column-drift check in CI (expected columns vs `information_schema`).
**Acceptance:** a fresh Supabase project reaches production parity by running one
command; README "Database Setup" is one section, not six.

### Phase 2 — Harden the API layer (1 week)
1. zod schemas for every route (delete the unused `validations/` or wire it).
2. Rate limiting + honeypots on public writes; delete auth stubs.
3. Upload hardening (magic bytes, extension allowlist, folder sanitisation) (P1-6/7).
4. XP idempotency: `add_xp` RPC as the single path; drop the read-modify-write fallback.
5. Search via Postgres FTS indexes (drop the JS filter).
6. Add `test:api` to CI; add a few unit tests for `gamification`, `slug`, `seo`.
**Acceptance:** `npm audit --omit=dev` shows no critical; public writes are rate-limited;
search uses indexes (visible in `EXPLAIN`).

### Phase 3 — Make the public site fast and server-rendered (1–2 weeks)
Convert public pages to server components with cache + `revalidatePath` on admin writes;
cut dashboard first-load JS; add Playwright smoke tests (home, login, enroll, quiz,
certificate verify) against a seeded local Supabase.
**Acceptance:** LCP < 2.5 s on 4G for `/`, `/courses`, `/projects` (Lighthouse CI in CI).

### Phase 4 — Grow the product (only after 0–3)
Prioritised by audience value, each as its own spec → branch → PR:
- **Learners:** discussion threads per lesson (comments exist — moderate + thread),
  course reviews/ratings, "continue learning" email with real opt-out, offline/PWA
  shell for lessons, printable/PDF certificate, LinkedIn share card.
- **Hiring:** real CV PDF download (currently links to `/cv` print view), availability
  calendar / booking, case-study template for projects, testimonials request flow.
- **Platform:** admin analytics (Recharts exists — wire real events), Supabase MFA for
  admin, Next 15 / React 19 upgrade branch, automated backups + restore drill.
**Explicitly not building:** payments (all courses stay free, by decision), a second
deploy target, MeiliSearch (unless search load demands it), re-adding Blog/Jobs.

### Ongoing hygiene (every PR)
- `npm run type-check && npm run lint && npm run test:api && npm run build` green.
- No secrets in git: rotate the admin password and Supabase keys that ever touched
  history (the PIN/password above, the old MongoDB password) — rotation is an
  owner action, do it in Supabase/Auth dashboards, then grep `git log -p` to confirm.
- One deploy target: Vercel. One database: Supabase. Anything else is a bug.

---

## 9. Decisions needed from the owner (blocking Phase 0/1)

1. **Deploy target:** confirm Vercel-only (then `render.yaml` is deleted in Phase 0).
2. **Admin access:** accept removing the PIN/password gate in favour of Supabase Auth
   (+ MFA later)? The current credentials are public in git history regardless.
3. **Secrets rotation:** confirm you will rotate the Supabase service-role key and the
   exposed admin/MongoDB passwords (they were committed historically).
4. **RLS posture:** service-role-as-boundary (Phase 1 option a) or public-read RLS (b)?
5. **PR #6:** confirm closing it as a fork (not a contribution).

Until these are answered, Phase 0 items 1, 2, 4 and 5 are safe to start — they need
no owner decision.

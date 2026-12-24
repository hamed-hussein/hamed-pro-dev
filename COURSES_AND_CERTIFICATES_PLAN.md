# Plan: Courses, Video & Certificates — and One Platform or Two?

> **Date:** 2026-12-22 · Companion to `AUDIT_AND_ROADMAP.md` (security / Phase 0–4 plan).
> This document answers three questions: (1) is the mixed portfolio + learning
> platform a good idea, or should it be split into two platforms? (2) how do we
> fix the courses / video flow fast? (3) how do we improve the certificate page?
> Items marked ✅ were done in this same change; the rest is the agreed order.

---

## 1. Decision: ONE platform, two faces — do NOT split now

**Recommendation: keep one Next.js app, one Supabase database, one admin panel.**
The portfolio and the learning platform are two *surfaces* of the same product,
not two products. Splitting today would cost you more than it buys. Split only
when a trigger in §1.3 fires.

### 1.1 Why one platform wins right now

| | One platform (current) | Two separate platforms |
|---|---|---|
| **Trust funnel** | Employer sees a project → clicks a free course → earns a certificate → shares it on LinkedIn. Every surface advertises the others. This is your growth engine. | The funnel breaks: visitors must find, register on, and trust a *second* domain. |
| **Admin work** | One login, one CMS. You publish a project and a course in the same panel, with the same settings/branding. | Two CMSs, two logins, two sets of settings, double maintenance for every fix. |
| **Cost** | One Vercel project, one Supabase project (free tier headroom shared). | Two of everything, plus cross-domain session/auth headaches. |
| **SEO** | One domain accumulates authority; `/projects`, `/courses`, `/verify/…` all rank for "Hamed Hussein". | Authority split; certificates verify on a different domain than the name they certify. |
| **Identity** | The certificate's credibility *is* "Hamed Hussein, the developer you can hire". Separating dilutes that. | A learning brand needs its own name, logo, and credibility — you don't have a second brand yet. |
| **Data** | Profiles, XP, enrollments, certificates and contact messages share one source of truth. | Duplicate users, duplicate analytics, sync bugs between two databases. |

You are one person running this. Every hour spent maintaining a second codebase
is an hour not spent recording lessons or landing clients. The mixed model is
also how most successful solo developer-educators work (portfolio + free
courses + certificates on one site) — it is a feature, not a compromise.

### 1.2 How to keep it feeling like two products without splitting

One codebase, clearly separated *inside*:

- **Route groups already do this:** `(public)` (portfolio + course catalogue),
  `(dashboard)` (student area), `admin-control` (CMS). Keep them; never mix
  concerns across them.
- **Two navigational homes:** `/` (portfolio hero) and `/courses` (learning
  hero) already exist. Give each its own intro, CTA and footer treatment so a
  visitor always knows which side they are on.
- **Shared foundation, separate domains:** one `profiles` table and one auth
  system, but keep `projects/skills/achievements` and
  `courses/lessons/enrollments/certificates` as distinct data domains with
  separate API groups. That separation is what makes a future split cheap.
- **One brand, two promises:** "Hamed Hussein — hire me, or learn from me."
  The site name stays "Hamed Hussein" everywhere (decided in `DATABASE_PLAN.md`);
  `hamedprodev` appears only as the social handle.

### 1.3 When to split (triggers — any ONE is enough)

Split into a second app only when you can say **yes** to one of these:

1. **Paid courses / payments** (Stripe, etc.) — compliance, refunds, invoices
   are a different product class. (Courses stay free until then — by decision.)
2. **A second instructor or a team** — the learning side needs its own roles,
   revenue split, and content pipeline.
3. **A separate brand** — e.g. a Kigali coding school / "Hamed Academy" with
   its own name, domain and marketing.
4. **Scale pain** — the learner app needs independent deploys, different
   scaling (video-heavy), or its own analytics, and the portfolio release
   cadence is blocking it.

When a trigger fires, the split is *mechanical*, not a rewrite: extract the
`(dashboard)` + course APIs into a new Next app against the **same** Supabase
project (same auth, same tables), point `learn.hamedhussein.…` at it, and keep
this app as the portfolio. Because the data domains are already separate,
nothing has to be migrated. **Until then: one platform.**

---

## 2. Courses & video — what was wrong, what is fixed

### Diagnosis (verified in code, 2026-12-22)

1. **The player only understood one YouTube format.** The lesson page did
   `video_url.replace('watch?v=', 'embed/')`. `youtu.be/…`, Shorts, already-embedded
   links, Vimeo and direct `.mp4` files all rendered as a broken / empty player.
2. **Admin could save a "video" lesson with no video at all.** The form only
   sent `youtubeUrl` when the type was `video` *or* a URL was present — an empty
   URL was saved silently, and the student saw no player and no explanation.
3. **The admin PIN/password gate blocked posting before anything else.** The
   hardcoded PIN + password (`AdminGate.tsx`) ran in the browser on every
   admin visit, on top of real Supabase Auth. It protected nothing (APIs use
   `requireAdmin()`) and annoyed the one person who needs to post videos.
4. **The course list hid the learning state.** No lesson counts, no enrollment
   counts, no rating, no "Continue learning" — a signed-in student saw the
   same brochure as a guest, and the CTA wrongly said "Enroll Free" for a
   link to the course page.
5. **Course detail never showed outcomes/prerequisites** the admin already
   collects, and showed no video/enrollment stats.
6. **Locked lessons still showed their content** — enrolled students could
   open a future lesson's video and quiz straight from the URL.

### ✅ Fixed in this change

- **`src/lib/utils/video.ts`** — one resolver for YouTube (watch / youtu.be /
  Shorts / embed), Vimeo, and direct `.mp4/.webm` files, with 13 unit tests
  (`npm run test:video`). Used everywhere a video is saved or rendered.
- **`src/components/courses/VideoPlayer.tsx`** — lazy embed iframes for hosts,
  native `<video>` for files, and an explicit "No video added yet" state
  instead of a blank box.
- **Server validation** (`POST`/`PUT` lesson routes) — a `video` lesson
  without a playable URL is rejected with `400` and a human-readable error;
  saved URLs are normalised to canonical embed URLs.
- **`src/components/admin/LessonForm.tsx`** — the create and edit forms were
  two copies of the same 180-line page; they are now one form with a
  YouTube / Vimeo / Video-file picker, per-source hints, inline "link looks
  good / not playable" feedback, and a live preview. Saving a video lesson
  with no (or a bad) URL is now impossible from the UI too.
- **PIN/password gate deleted.** `AdminGate.tsx` is gone; `/admin-control` is
  behind Supabase Auth + middleware, with a real role check (`AdminRoleGate`)
  and a proper Sign out. No credentials remain in the client bundle.
- **Courses list** — always returns `lessons_count` (published-only for
  guests), shows lessons / enrolled / rating, sorts (newest, most enrolled,
  highest rated, fewest lessons), skeleton loading, and for signed-in
  students a progress bar with **Continue Learning** / **View Certificate**
  CTAs instead of the misleading "Enroll Free".
- **Course detail** — "What you'll learn" and "Prerequisites" sections, plus
  video and enrollment counts.
- **Lesson player** — locked lessons hide video, notes and quiz for enrolled
  students (free previews and guests keep their preview); resource badges no
  longer crash on a missing `type`.
- **Final-quiz answers** are stripped from the public slug endpoint
  (`correctIndex`/`explanation` no longer ship to the browser; grading was
  already server-side). Admin edit is unaffected.

### Still planned for courses (in order)

1. **Guest preview rules, made explicit** — today guests can read any lesson;
   decide and document: preview = first lesson / `is_free` lessons only.
   (Part of Phase 0 draft-leak fixes in `AUDIT_AND_ROADMAP.md`.)
2. **Video hosting decision** — YouTube/Vimeo (free, unlimited) vs uploading
   `.mp4` to Supabase Storage (10 MB upload cap today, storage costs).
   Default: keep YouTube/Vimeo for lessons; files only for short clips.
3. **Lesson ordering UI** — drag-to-reorder in the admin lesson list
   (currently append-only via `order_index`).
4. **Search** — Postgres full-text search instead of loading all rows.
5. **Server-rendered course pages** (Phase 3) for SEO and speed.

---

## 3. Certificates — what was wrong, what is fixed

### Diagnosis

- `/certification` (the real page; `/certificates` just redirects) listed only
  *finished* certificates. A student mid-course saw "No certificates yet" and
  no path forward. Its two buttons ("View / Print" and "Verify") went to the
  **same** page.
- The verify page showed the certificate but gave no confirmation banner that
  it was genuine, and the document itself was already decent (QR code, PNG
  download, print/PDF, share links) — it just needed a proper home.

### ✅ Fixed in this change

- **Certificate hub** — `/certification` now shows **In progress** courses
  first (progress bar, lessons completed, Continue / Final Quiz), then
  **Your certificates** with score, Verified badge, certificate number, and
  working actions: **View / Download** and **Copy Verify Link** (previously
  two identical buttons).
- **Verify page** — a green "Verified — this certificate is genuine" banner
  above the certificate document, so an employer checking a link gets an
  unambiguous answer at a glance.
- Final-quiz answer leak fixed at the source (§2 above) — a certificate
  earned by a cheatable quiz would undermine the whole page.

### Still planned for certificates (in order)

1. **Unique certificate per (user, course)** — add the DB unique index so a
   double-submit can't issue two certificates (Phase 1).
2. **Download as PDF** server-side (the current "Print / PDF" relies on the
   browser print dialog; PNG download works well).
3. **LinkedIn "Add to profile"** — real LinkedIn certification posting needs
   OAuth; the share-offsite button is the honest interim.
4. **Admin certificate management** — revoke/re-issue, search by number
   (revocation already works via `is_verified = false`).
5. **Certificate email** with the PNG attached, not just a link.

---

## 4. Order of work from here

1. ✅ **This change:** video/courses/certificates fast fixes + this plan.
2. **Phase 0 (security)** — `AUDIT_AND_ROADMAP.md` §8: `?all=true` draft leak,
   unauthenticated email/digest endpoints, rate limiting, CSP. The AdminGate
   item is already done above.
3. **Phase 1 (database)** — one `supabase/migrations/` baseline, certificate
   unique index, RLS decision.
4. **Phases 2–4** as written in the audit roadmap. Revisit the split decision
   (§1.3) only when a trigger fires — until then, one platform, two faces.

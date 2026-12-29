# Supabase SQL + Vercel deployment

Two things need doing after a merge: **update the database** (paste one SQL file) and
**update Vercel** (environment variables + redeploy). Neither touches code.

---

## 1. Update Supabase (paste one file)

The single file to paste is:

```
supabase/apply-all.sql
```

It is generated from `supabase/migrations/0001…0004` by `npm run build:sql`, so it can
never drift from the migrations. It is **idempotent** — safe on a brand-new project,
safe to re-run on the live database.

### Steps

1. Open your Supabase project → **SQL Editor** → **New query**.
2. *(Recommended)* Paste `docs/sql/preflight-column-check.sql` → **Run**.
   It only reads. Expect **zero rows** for both "missing table" and "missing column"
   if your database is already current; anything listed is what step 4 will add.
3. Open `supabase/apply-all.sql` in your editor, **select all, copy**.
4. Paste into the SQL Editor and press **Run**.
   - The editor wraps the script in a transaction. Wait for *“Success. No rows returned.”*
   - If it reports an error, nothing was applied — copy the message and roll back
     (`apply-all.sql` is transactional) before retrying.
5. Run the **verification queries** at the bottom of the file. Expected results:

   | Query | Expected |
   |---|---|
   | `schema_migrations` | `0001`, `0002`, `0003`, `0004` |
   | tables listed | 19 rows |
   | `uq_certificates_user_course` | 1 row |
   | `search_vector` on `courses`, `projects` | 2 rows |
   | RLS per table | `enabled = true` on all but `schema_migrations` |

### What the file does, in order

| Part | Contents |
|---|---|
| 1 | **Ensure columns** — `ADD COLUMN IF NOT EXISTS` for every column the migrations declare, wrapped in a `to_regclass()` guard so it is a no-op on a fresh project. This is what makes the file safe on a database that was provisioned before a column existed. |
| 2 | `0001_baseline.sql` — all tables, indexes, RLS policies, triggers, the `uploads` storage bucket. |
| 3 | `0002_certificates_comments.sql` — unique certificate per user+course, comment replies (`parent_id`), digest opt-out (`email_notifications`). |
| 4 | `0003_search_vectors.sql` — generated `search_vector` columns + GIN indexes for server-side search. |
| 5 | `0004_course_reviews.sql` — moderated course reviews. |

### The only data it deletes

Duplicate **certificates**. `0002` keeps the earliest row per `(user_id, course_id)` so
the unique index can be created. No other rows are deleted, no table or column is
dropped, and existing values are never rewritten.

### If your database predates the baseline

A project that was provisioned from the old loose SQL files (the ones now in
`docs/db-history/`) has every table but **no `schema_migrations` table** — that table is
created by `0001_baseline.sql`. Pasting a *subset* of the migrations (say, only
`0002`–`0004`) therefore fails on its last line with:

```
ERROR: 42P01: relation "schema_migrations" does not exist
```

Nothing is applied when that happens: the SQL Editor runs the whole pasted script in one
transaction, so it rolls back cleanly. The fix is not to patch the snippet — **paste
`supabase/apply-all.sql`**. It creates `schema_migrations` first (the "ensure columns"
pass and the baseline are both `IF NOT EXISTS`), then applies every migration. Use the
full file, not a hand-picked subset, when any of the following is unknown:

- whether `schema_migrations` exists,
- whether `enrollments`, `lesson_progress` and `certificates` exist (the learning flow
  needs all three),
- whether the database has every column the current code reads.

### Don't want to paste 80 KB?

Use the Supabase CLI instead — same files, applied in order:

```bash
supabase link --project-ref <your-project-ref>
supabase db push          # applies supabase/migrations/*.sql in order
```

---

## 2. Update Vercel

### 2a. Environment variables

Vercel → your project → **Settings → Environment Variables**. Set these for
**Production** (and Preview if you want previews to work):

| Variable | Required | What it does / where to get it |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | **Yes** | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Yes** | Same page → `anon` / publishable key (safe in the browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Yes** | Same page → `service_role` key. **Server-only — never prefix with `NEXT_PUBLIC_`.** |
| `NEXT_PUBLIC_APP_URL` | **Yes** | Your real domain, e.g. `https://hamedprodev.rw`. Used for canonical URLs, shared links, QR codes in certificate PDFs, and links inside emails. A wrong value here produces certificates whose QR code points at localhost. |
| `CRON_SECRET` | **Yes** | Any long random string (`openssl rand -hex 32`). Vercel Cron sends it automatically as a bearer token; the weekly digest refuses to run without it. |
| `RESEND_API_KEY` | Optional | resend.com → API Keys. Without it, emails are silently skipped (certificates still download fine). |
| `RESEND_FROM_EMAIL` | Optional | Verified sender, e.g. `Hamed <no-reply@hamedprodev.rw>`. Defaults to `no-reply@hamedprodev.rw`. |
| `CONTACT_NOTIFY_EMAIL` | Optional | Where contact-form notifications go. Defaults to the contact email in site settings. |
| `UNSUBSCRIBE_SECRET` | Optional | Extra HMAC secret for newsletter unsubscribe links. Falls back to `SUPABASE_SERVICE_ROLE_KEY`. |
| `SEED_SECRET` | Optional | Only for the `/api/seed` demo-data endpoint. If unset, seeding requires an admin session. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Optional | Only used by `npm run seed` / `db:seed-admin` to create the first admin. |

After adding or changing a variable, **redeploy** — Vercel bakes env vars in at build
time for `NEXT_PUBLIC_*` values, so an existing deployment will not pick them up.

### 2b. Deploy

`main` is connected to Vercel, so the merge already triggered a production build.
If you want to force it:

```bash
git push origin main            # only if there is something new to push
# or, from the Vercel dashboard: Deployments → ⋯ → Redeploy
# or, with the CLI:
vercel --prod
```

**Node version:** Vercel → Settings → General → *Node.js Version* → **22.x**.
CI is pinned to 22 for the same reason (the API test harness runs clean there).

### 2c. Cron

`vercel.json` now schedules the weekly learning digest:

```json
"crons": [{ "path": "/api/email/digest", "schedule": "0 9 * * 1" }]
```

Every Monday 09:00 UTC. Vercel Cron calls the route with
`Authorization: Bearer $CRON_SECRET`, so `CRON_SECRET` must be set or the route
answers `503`. Hobby plans allow cron jobs that run at most once per day — weekly is fine.
Test it manually instead of waiting a week:

```bash
curl -X GET https://<your-domain>/api/email/digest \
  -H "Authorization: Bearer $CRON_SECRET"
```

### 2d. Storage bucket

`apply-all.sql` creates the `uploads` bucket and its policies. If you ever delete it,
re-run the SQL file — do **not** re-create it by hand without the policies, or image
uploads from the admin panel will 403.

---

## 3. Post-deploy smoke test

Run through this once on production. It covers the features added in this round.

| # | Check | Expected |
|---|---|---|
| 1 | `/` loads | Hero, courses, projects — no console errors |
| 2 | `/courses` and a course page | Lessons list, outcomes, prerequisites |
| 3 | Log in as a student, complete a course | Certificate is issued exactly once |
| 4 | `/certification` → **Download PDF** | A4 landscape PDF, name and title fit, QR points at your real domain |
| 5 | Upload a course to a lesson in `admin-control` | Video plays; an invalid URL is rejected with 400 |
| 6 | `/admin-control/certificates` | Certificate visible, revoke → `/verify/<number>` shows the revoked state |
| 7 | `/verify/<number>` on a phone | Loads, share buttons work |
| 8 | Submit a review on a course | “Pending moderation”; approve it in admin, then it appears |
| 9 | Search `?search=` on courses/projects | Filters server-side (needs `0003`) |
| 10 | Contact form + newsletter signup | Saved; second submission is rate-limited |

If step 3 or 6 fails with a database error, the SQL from section 1 was not applied.

---

## Troubleshooting

| Symptom | Cause |
|---|---|
| `relation "schema_migrations" does not exist` | You pasted only part of the migrations into a database provisioned from the old loose SQL files. Run `apply-all.sql` (see *If your database predates the baseline*). Nothing was applied — the failed run rolled back. |
| `column "search_vector" does not exist` | `0003` not applied — run `apply-all.sql`. |
| `relation "enrollments" / "lesson_progress" does not exist` | Learning-flow tables missing; only the baseline creates them — run `apply-all.sql`. |
| `function uuid_generate_v4() does not exist` | The `uuid-ossp` extension is missing (`0001` enables it, and Supabase enables it by default) — run `apply-all.sql`. |
| `duplicate key value violates unique constraint "uq_certificates_user_course"` | Expected on a repeat completion; the API catches it and returns the existing certificate. If it surfaces as a 500, the certificate query is not filtering by `user_id`. |
| `Digest is not configured` (503) | `CRON_SECRET` missing in Vercel. |
| Certificates download but no email arrives | `RESEND_API_KEY` missing/invalid, or the sender domain is not verified in Resend. |
| QR code on a certificate points to `localhost:3000` | `NEXT_PUBLIC_APP_URL` missing at build time — set it, then redeploy. |
| Images 403 / uploads fail | `uploads` bucket or its storage policies missing — re-run `apply-all.sql`. |
| `npm run test:sql` fails in CI | `supabase/apply-all.sql` is stale — run `npm run build:sql` and commit the result. |

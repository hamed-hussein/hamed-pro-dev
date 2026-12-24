# Database migrations

One directory, one source of truth. Apply in numeric order with the
Supabase CLI (`supabase db push`) or by pasting each file into the
Supabase Dashboard → SQL Editor. Every file is idempotent and records
itself in the `schema_migrations` table.

| File | What it does |
|---|---|
| `0001_baseline.sql` | Full schema: all tables, functions, triggers, RLS, storage bucket. Assembled from the historical SQL files (see header). **Not yet diffed against production** — run `pg_dump --schema-only` on the live DB and diff before first production apply. |
| `0002_certificates_comments.sql` | Unique certificate per user+course, `lesson_comments.parent_id`, `profiles.email_notifications`. |

Historical `fix-*.sql` / `apply-*.sql` / `schema.sql` files are preserved
in [`docs/db-history/`](../../docs/db-history) for reference only — they are
not instructions and must not be applied.

## RLS decision: the service-role client is the security boundary

The application never queries Supabase with the anonymous key for data.
Every API route uses the service-role client **after** an explicit
`requireAdmin` / `getCurrentUser` check, so row-level security is not
the enforcement layer — the route-level checks are. RLS is enabled on
all tables as defence-in-depth so that direct anonymous access from the
browser (e.g. someone copying the anon key into their own client) can
only read rows allowed by the public-read policies (published content,
own profile, etc.). Admin writes are never possible through RLS.

New tables must either ship a policy or be explicitly marked
"service-role only" in the migration header — no silent defaults.

# Database migrations

One directory, one source of truth. Apply in numeric order with the
Supabase CLI (`supabase db push`) or by pasting each file into the
Supabase Dashboard → SQL Editor. Every file is idempotent and records
itself in the `schema_migrations` table.

| File | What it does |
|---|---|
| `0001_baseline.sql` | Full schema: all tables, functions, triggers, RLS, storage bucket. Assembled from the historical SQL files (see header). **Not yet diffed against production** — run `pg_dump --schema-only` on the live DB and diff before first production apply. |
| `0002_certificates_comments.sql` | Unique certificate per user+course (duplicates collapsed first), `lesson_comments.parent_id`, `profiles.email_notifications`. |
| `0003_search_vectors.sql` | Generated `search_vector` columns + GIN indexes on `courses` / `projects` (PostgREST cannot `textSearch` an expression index, so the baseline's expression indexes were replaced). |
| `0004_course_reviews.sql` | `course_reviews` table, one review per user per course, moderated by default. |

## Pasting instead of using the CLI

`supabase/apply-all.sql` is generated from these files (`npm run build:sql`) and is the
single file to paste into the Supabase Dashboard → SQL Editor. It contains every
migration **plus** an "ensure columns" pass that runs first and adds any column a table
is missing — that is what makes it safe to apply to a database provisioned before a
column was introduced. `docs/sql/preflight-column-check.sql` lists those gaps
read-only before you apply anything.

`npm run check:sql` fails CI if the bundle is stale, and `npm run test:sql` executes the
whole bundle — twice, plus over a simulated older schema holding real rows — against a
real PostgreSQL engine (WASM) to prove it runs. Step-by-step instructions, including the
Vercel side, are in [`docs/SUPABASE_AND_VERCEL_SETUP.md`](../../docs/SUPABASE_AND_VERCEL_SETUP.md).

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

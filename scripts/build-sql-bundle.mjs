#!/usr/bin/env node
/**
 * Builds supabase/apply-all.sql — a single file that can be pasted into the
 * Supabase Dashboard → SQL Editor (or piped into psql) to bring a database,
 * existing or brand new, up to the schema this code expects.
 *
 * Why a bundle instead of "paste each migration":
 *   - 0001_baseline.sql creates tables with CREATE TABLE IF NOT EXISTS, so on a
 *     database that already exists it is a no-op: any column that was added to
 *     a CREATE TABLE block *after* production was first provisioned would never
 *     be created. The generated "ensure columns" section emits
 *     ADD COLUMN IF NOT EXISTS for every column the migrations declare, which
 *     closes that gap without touching existing data.
 *   - One file means one paste, applied in a single transaction by the editor.
 *
 * Every statement is idempotent, nothing is dropped except indexes/policies/
 * triggers that are immediately recreated, and the only rows ever deleted are
 * duplicate certificates (0002 collapses them to the earliest row) — which is
 * the point of that migration.
 *
 * Usage:
 *   npm run build:sql     regenerate supabase/apply-all.sql
 *   npm run check:sql     fail if the committed bundle is stale (CI)
 */

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const migrationDir = join(root, 'supabase', 'migrations')
const bundlePath = join(root, 'supabase', 'apply-all.sql')

const files = readdirSync(migrationDir).filter(f => /^\d{4}_.*\.sql$/.test(f)).sort()
if (files.length === 0) {
  console.error('No migrations found in supabase/migrations')
  process.exit(1)
}

// ---------------------------------------------------------------------------
// Parse every CREATE TABLE block and ADD COLUMN statement, keeping the first
// definition seen for each column (the baseline wins over later re-statements).
// ---------------------------------------------------------------------------
const CONSTRAINT_WORDS = new Set(['PRIMARY', 'FOREIGN', 'UNIQUE', 'CHECK', 'CONSTRAINT', 'EXCLUDE', 'KEY', 'LIKE'])

/** Split a table body on top-level commas so multi-line definitions survive. */
function splitTopLevel(body) {
  const defs = []
  let depth = 0
  let current = ''
  for (const ch of body) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      defs.push(current)
      current = ''
    } else current += ch
  }
  if (current.trim()) defs.push(current)
  return defs
}

const tables = new Map() // table -> Map(column -> definition)
const createdIn = new Map() // table -> migration file that first CREATEs it
const addColumn = (table, col, def) => {
  if (!tables.has(table)) tables.set(table, new Map())
  const cols = tables.get(table)
  if (!cols.has(col)) cols.set(col, def)
}

for (const file of files) {
  const sql = readFileSync(join(migrationDir, file), 'utf8')

  for (const match of sql.matchAll(/CREATE TABLE(?: IF NOT EXISTS)? (?:public\.)?(\w+) \(/gi)) {
    const table = match[1]
    if (!createdIn.has(table)) createdIn.set(table, file)
    let depth = 1
    let i = match.index + match[0].length
    let body = ''
    while (i < sql.length && depth > 0) {
      const ch = sql[i]
      if (ch === '(') depth++
      else if (ch === ')') depth--
      if (depth > 0) body += ch
      i++
    }
    for (const def of splitTopLevel(body)) {
      const trimmed = def.trim().replace(/\s+/g, ' ')
      // Split on whitespace *or* an opening paren so table-level constraints
      // written without a space (`UNIQUE(course_id, slug)`) are recognised.
      const first = trimmed.split(/[\s(]/)[0]
      if (!first || CONSTRAINT_WORDS.has(first.toUpperCase())) continue
      addColumn(table, first, trimmed.slice(first.length).trim())
    }
  }

  for (const match of sql.matchAll(/ALTER TABLE (?:IF EXISTS )?(?:public\.)?(\w+)\s+ADD COLUMN(?: IF NOT EXISTS)? (\w+)([\s\S]*?);/gi)) {
    addColumn(match[1], match[2], match[3].trim().replace(/\s+/g, ' '))
  }
}

/**
 * Reduce a column definition to something safe to ADD to a table that may
 * already hold rows: keep the type and DEFAULT, drop everything that can fail
 * against existing data (NOT NULL without a default, CHECK, UNIQUE, primary
 * key, foreign keys). Generated columns are skipped entirely — 0003 owns those.
 */
function safelyAddable(def) {
  let out = def
  out = out.replace(/\bPRIMARY\s+KEY\b/gi, '')
  out = out.replace(/\bUNIQUE\b/gi, '')
  out = out.replace(/\bREFERENCES\s+[\w.]+\s*(?:\([^)]*\))?(\s+ON\s+(?:DELETE|UPDATE)\s+(?:CASCADE|SET\s+NULL|RESTRICT|NO\s+ACTION))*/gi, '')
  // Strip balanced CHECK (...) clauses.
  let guard = 0
  while (/CHECK\s*\(/i.test(out) && guard++ < 10) {
    const start = out.search(/CHECK\s*\(/i)
    let depth = 0
    let end = start + out.slice(start).search(/\(/)
    for (let i = end; i < out.length; i++) {
      if (out[i] === '(') depth++
      else if (out[i] === ')') {
        depth--
        if (depth === 0) {
          end = i
          break
        }
      }
    }
    out = out.slice(0, start) + out.slice(end + 1)
  }
  if (!/\bDEFAULT\b/i.test(out)) out = out.replace(/\bNOT\s+NULL\b/gi, '')
  return out.replace(/\s+/g, ' ').trim()
}

const baselineFile = files.find(f => f.startsWith('0001')) || files[0]

/**
 * One guarded DO block per table:
 *
 *   DO $do$ BEGIN
 *     IF to_regclass('public.courses') IS NULL THEN RETURN; END IF;
 *     EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS ...$sql$;
 *   END $do$;
 *
 * The guard means the pass is a no-op on a fresh database (0001 creates the
 * tables with every column and constraint), while on an existing database it
 * adds whatever is missing *before* 0001 re-creates policies, indexes and
 * triggers that reference those columns. Without this, re-running the baseline
 * against an older table would fail on the first policy that names a new column.
 * EXECUTE with dollar-quoting avoids having to escape DEFAULT 'value' literals.
 */
function ensureSection() {
  const out = []
  let statements = 0
  for (const [table, cols] of [...tables.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const lines = []
    for (const [col, def] of cols) {
      if (/GENERATED\s+ALWAYS/i.test(def)) continue // 0003 owns generated columns
      lines.push(`  EXECUTE $sql$ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${col} ${safelyAddable(def)}$sql$;`)
    }
    if (!lines.length) continue
    statements += lines.length
    out.push(
      `-- ${table}: ${lines.length} column(s)`,
      `DO $do$`,
      `BEGIN`,
      `  IF to_regclass('public.${table}') IS NULL THEN RETURN; END IF;`,
      ...lines,
      `END`,
      `$do$;`,
      ''
    )
  }
  return { sql: out.join('\n'), statements }
}

const ensure = ensureSection()

// ---------------------------------------------------------------------------
// Assemble the bundle
// ---------------------------------------------------------------------------
const labelled = files.map((file, index) => ({ file, index }))

// Format a "PART n of N — title" banner.
function banner(title, number, total) {
  return `\n-- ############################################################################
-- PART ${number} of ${total} — ${title}
-- ############################################################################\n`
}

const header = `-- ============================================================================
-- supabase/apply-all.sql — PASTE THIS WHOLE FILE INTO SUPABASE
-- ============================================================================
-- GENERATED FILE — do not edit by hand.
--   Rebuild:    npm run build:sql
--   Verify:     npm run check:sql   (runs in CI; fails if this file is stale)
--   Source of truth: supabase/migrations/*.sql
--
-- HOW TO APPLY
--   1. Supabase Dashboard → SQL Editor → New query.
--   2. Paste this entire file → Run. It is one idempotent script: safe on a
--      brand-new project and safe to re-run on the live database.
--   3. Wait for "Success. No rows returned", then run the verification queries
--      at the very bottom (they only read).
--
-- WHAT IT DOES, IN ORDER
--   PART 1  ensure columns            ADD COLUMN IF NOT EXISTS for every column
--                                     the migrations declare, on tables that
--                                     already exist (no-op on a fresh project)
--   PART 2  ${baselineFile}   tables, RLS, triggers, storage bucket
--   PART 3+ the remaining numbered migrations (0002, 0003, 0004, ...)
--
-- WHAT IT WILL DELETE
--   Only duplicate certificates (0002 keeps the earliest row per user+course so
--   the unique index can be created). No other rows are deleted, no table or
--   column is dropped, and existing data is never rewritten.
--
-- PRE-FLIGHT (optional but recommended on production)
--   Run docs/sql/preflight-column-check.sql first: it lists exactly which
--   columns and tables your live database is missing. It changes nothing.
-- ============================================================================

`

const partsList = []
const push = (title, body) => partsList.push({ title, body: body.trimEnd() + '\n' })

// 1 — ensure columns (guarded; no-op on a fresh database)
push(
  `ensure columns (generated, ${ensure.statements} statements)`,
  `-- Runs BEFORE the baseline on purpose. On an existing database it adds the
-- columns that were introduced after the database was first provisioned; on a
-- new one every table is absent, so each block returns immediately and the
-- baseline below creates the full schema. Constraints (NOT NULL / UNIQUE /
-- CHECK) are owned by the baseline and are not re-applied to existing data.
${ensure.sql}`
)
// 2 — baseline
push(`${baselineFile} (schema, RLS, triggers, storage)`, readFileSync(join(migrationDir, baselineFile), 'utf8'))
// 3..n — remaining migrations
for (const { file } of labelled.filter(f => f.file !== baselineFile)) {
  push(file, readFileSync(join(migrationDir, file), 'utf8'))
}

const totalParts = partsList.length
const parts = partsList.map(({ title, body }, index) => banner(title, index + 1, totalParts) + body)

const tableList = [...tables.keys()].sort()
parts.push(`
-- ============================================================================
-- VERIFICATION — run these after the script reports Success.
-- They only read; nothing here changes data.
-- ============================================================================

-- 1. Which migrations have been recorded (expect ${files.map(f => f.slice(0, 4)).join(', ')}).
SELECT version, applied_at FROM schema_migrations ORDER BY version;

-- 2. Every table this app needs must be present (expect ${tableList.length} rows).
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
${tableList.map(t => `    '${t}'`).join(',\n')}
  )
ORDER BY table_name;

-- 3. Certificates: one per user per course (expect 1 row).
SELECT indexname FROM pg_indexes
WHERE schemaname = 'public' AND indexname = 'uq_certificates_user_course';

-- 4. Full-text search columns exist (expect 2 rows).
SELECT table_name, column_name, is_generated
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('courses', 'projects')
  AND column_name = 'search_vector';

-- 5. RLS enabled everywhere (expect enabled = true for every row).
SELECT tablename, rowsecurity AS enabled
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
`)

const bundle = parts.join('')

// ---------------------------------------------------------------------------
// Pre-flight script: read-only, run BEFORE the bundle to see what is missing.
// ---------------------------------------------------------------------------
const preflight = `-- ============================================================================
-- docs/sql/preflight-column-check.sql
-- ============================================================================
-- GENERATED FILE — do not edit (npm run build:sql).
-- READ-ONLY: every statement is a SELECT. Safe to run on production.
--
-- Purpose: paste this into Supabase → SQL Editor BEFORE apply-all.sql to see
-- exactly which tables and columns your live database is missing. If both
-- result sets are empty the database already matches this code and you are
-- only applying migrations 0002-0004 (run apply-all.sql anyway — it is
-- idempotent and records itself).
-- ============================================================================

-- 1. Missing tables. Expect ZERO rows.
SELECT 'missing table' AS problem, t AS object
FROM (VALUES
${[...tables.keys()].sort().map(t => `  ('${t}')`).join(',\n')}
) AS v(t)
WHERE to_regclass('public.' || v.t) IS NULL
ORDER BY 1, 2;

-- 2. Missing columns on tables that do exist. Expect ZERO rows.
SELECT 'missing column' AS problem, t AS table_name, c AS column_name
FROM (VALUES
${[...tables.entries()]
  .sort(([a], [b]) => a.localeCompare(b))
  .flatMap(([t, cols]) => [...cols.keys()].sort().map(c => `  ('${t}', '${c}')`))
  .join(',\n')}
) AS v(t, c)
WHERE to_regclass('public.' || v.t) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns ic
    WHERE ic.table_schema = 'public' AND ic.table_name = v.t AND ic.column_name = v.c
  )
ORDER BY 1, 2, 3;

-- 3. Summary counts (for a quick sanity check).
SELECT
  (SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public') AS public_tables,
  (SELECT count(*) FROM information_schema.columns WHERE table_schema = 'public') AS public_columns,
  (SELECT count(*) FROM pg_indexes WHERE schemaname = 'public') AS indexes;
`

// ---------------------------------------------------------------------------
// Write (or verify) both generated files
// ---------------------------------------------------------------------------
const outputs = [
  { path: bundlePath, label: 'supabase/apply-all.sql', content: bundle },
  { path: join(root, 'docs', 'sql', 'preflight-column-check.sql'), label: 'docs/sql/preflight-column-check.sql', content: preflight },
]

const checkOnly = process.argv.includes('--check')
let stale = 0

for (const output of outputs) {
  let existing = null
  try {
    existing = readFileSync(output.path, 'utf8')
  } catch {
    existing = null
  }

  if (existing === output.content) {
    if (!checkOnly) console.log(`${output.label} is up to date.`)
    continue
  }

  if (checkOnly) {
    stale += 1
    console.error(`${output.label} is STALE. Run: npm run build:sql`)
    continue
  }

  mkdirSync(dirname(output.path), { recursive: true })
  writeFileSync(output.path, output.content)
  console.log(`Wrote ${output.label} (${output.content.length.toLocaleString()} chars).`)
}

const summary = `${files.length} migrations, ${tables.size} tables`
if (checkOnly) {
  if (stale) process.exit(1)
  console.log(`Generated SQL is up to date (${summary}).`)
} else {
  console.log(`Done — ${summary}.`)
}

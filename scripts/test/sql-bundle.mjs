#!/usr/bin/env node
/**
 * Validates supabase/apply-all.sql (the file you paste into Supabase) against a
 * real PostgreSQL engine running in WASM (@electric-sql/pglite).
 *
 * There is no live database in CI, so this is the closest thing to "did the SQL
 * actually run?" we can get. It proves:
 *   1. the whole bundle executes without a syntax or dependency error,
 *   2. it is idempotent — a second run is clean,
 *   3. every table, index and generated column the app needs exists afterwards,
 *   4. re-running it against an OLDER schema (tables present, newer columns
 *      missing, real rows in place) adds the missing columns without losing data.
 *
 * Supabase-specific objects (auth.users, storage.*, roles, extensions) are
 * stubbed, because pglite is plain Postgres. The CREATE EXTENSION lines are
 * dropped for the same reason; Supabase ships uuid-ossp and pgcrypto.
 *
 * Run: npm run test:sql
 */

import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const bundle = readFileSync(join(root, 'supabase', 'apply-all.sql'), 'utf8')
  .replace(/^\s*CREATE EXTENSION[^;]*;/gim, '')
const preflight = readFileSync(join(root, 'docs', 'sql', 'preflight-column-check.sql'), 'utf8')

const failures = []
const check = (label, ok, detail) => {
  if (ok) console.log(`  ✓ ${label}`)
  else {
    console.log(`  ✗ ${label}`)
    failures.push(label + (detail ? ` — ${detail}` : ''))
  }
}

/** Everything a real Supabase project has that pglite does not. */
const SUPABASE_SCAFFOLDING = `
  CREATE ROLE anon;
  CREATE ROLE authenticated;
  CREATE ROLE service_role;
  CREATE SCHEMA IF NOT EXISTS auth;
  CREATE SCHEMA IF NOT EXISTS storage;
  CREATE OR REPLACE FUNCTION uuid_generate_v4() RETURNS uuid LANGUAGE sql AS $$ SELECT gen_random_uuid() $$;
  CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT NULL::uuid $$;
  CREATE OR REPLACE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql AS $$ SELECT '{}'::jsonb $$;
  CREATE OR REPLACE FUNCTION auth.role() RETURNS text LANGUAGE sql AS $$ SELECT 'anon'::text $$;
  CREATE TABLE IF NOT EXISTS auth.users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text,
    raw_user_meta_data jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS storage.buckets (
    id text PRIMARY KEY, name text, public boolean DEFAULT false,
    owner uuid, created_at timestamptz DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS storage.objects (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bucket_id text, name text,
    owner uuid, owner_id text, metadata jsonb, path_tokens text[],
    updated_at timestamptz, created_at timestamptz DEFAULT now(),
    last_accessed_at timestamptz
  );
`

const EXPECTED_TABLES = [
  'achievements', 'analytics', 'certificates', 'contacts', 'course_reviews', 'courses',
  'enrollments', 'lesson_comments', 'lesson_progress', 'lessons', 'newsletter_subscribers',
  'profiles', 'projects', 'schema_migrations', 'settings', 'site_stats', 'skills',
  'testimonials', 'user_xp_events',
]

const EXPECTED_COLUMNS = [
  ['profiles', 'email_notifications'],
  ['profiles', 'referred_by'],
  ['lesson_comments', 'parent_id'],
  ['courses', 'prerequisites'],
  ['courses', 'outcomes'],
  ['courses', 'final_quiz'],
  ['courses', 'search_vector'],
  ['lessons', 'video_url'],
  ['lessons', 'is_free'],
  ['certificates', 'is_verified'],
  ['course_reviews', 'status'],
  ['settings', 'hire_services'],
]

// ---------------------------------------------------------------- scenario 1
console.log('\n========== FRESH DATABASE ==========')
{
  const db = await PGlite.create()
  await db.exec(SUPABASE_SCAFFOLDING)

  let applied = true
  try {
    await db.exec(bundle)
  } catch (e) {
    applied = false
    check('bundle applies to an empty database', false, String(e.message).slice(0, 300))
  }
  if (applied) {
    check('bundle applies to an empty database', true)

    let reApplied = true
    try {
      await db.exec(bundle)
    } catch (e) {
      reApplied = false
      check('second run is idempotent', false, String(e.message).slice(0, 300))
    }
    if (reApplied) check('second run is idempotent', true)

    const tables = (await db.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`
    )).rows.map(r => r.table_name)
    const missingTables = EXPECTED_TABLES.filter(t => !tables.includes(t))
    check(`all ${EXPECTED_TABLES.length} tables created`, missingTables.length === 0, missingTables.join(', '))

    const cols = (await db.query(
      `SELECT table_name || '.' || column_name AS c FROM information_schema.columns WHERE table_schema = 'public'`
    )).rows.map(r => r.c)
    const missingCols = EXPECTED_COLUMNS.map(([t, c]) => `${t}.${c}`).filter(c => !cols.includes(c))
    check(`all ${EXPECTED_COLUMNS.length} checked columns exist`, missingCols.length === 0, missingCols.join(', '))

    const indexes = (await db.query(
      `SELECT indexname FROM pg_indexes WHERE schemaname = 'public'`
    )).rows.map(r => r.indexname)
    for (const idx of ['uq_certificates_user_course', 'idx_courses_search_vector', 'idx_projects_search_vector']) {
      check(`index ${idx} exists`, indexes.includes(idx))
    }

    const versions = (await db.query('SELECT version FROM schema_migrations ORDER BY version')).rows.map(r => r.version)
    check('all migrations recorded', ['0001', '0002', '0003', '0004'].every(v => versions.includes(v)), versions.join(','))

    // schema_migrations is internal bookkeeping (never reachable through
    // PostgREST), so it deliberately has no policies.
    const unprotected = (await db.query(
      `SELECT tablename FROM pg_tables
       WHERE schemaname = 'public' AND rowsecurity = false AND tablename <> 'schema_migrations'`
    )).rows.map(r => r.tablename)
    check('RLS enabled on every public table', unprotected.length === 0, unprotected.join(', '))
  }
  await db.close()
}

// ---------------------------------------------------------------- scenario 2
console.log('\n========== EXISTING (OLDER) DATABASE ==========')
{
  const db = await PGlite.create()
  await db.exec(SUPABASE_SCAFFOLDING)
  await db.exec(bundle)

  // Roll the schema back to an older shape and put real rows in it.
  await db.exec(`
    INSERT INTO profiles (id, email, name) VALUES ('11111111-1111-4111-8111-111111111111', 'a@b.io', 'Existing User');
    INSERT INTO courses (id, title, slug) VALUES ('22222222-2222-4222-8222-222222222222', 'Existing Course', 'existing-course');
    INSERT INTO lessons (id, course_id, title, slug) VALUES ('33333333-3333-4333-8333-333333333333', '22222222-2222-4222-8222-222222222222', 'Existing Lesson', 'existing-lesson');
    INSERT INTO certificates (id, certificate_number, user_id, course_id, recipient_name, course_title)
      VALUES ('44444444-4444-4444-8444-444444444444', 'HH-2026-ABCD1234', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', 'Existing User', 'Existing Course');
    ALTER TABLE profiles DROP COLUMN email_notifications CASCADE;
    ALTER TABLE lesson_comments DROP COLUMN parent_id CASCADE;
    ALTER TABLE courses DROP COLUMN prerequisites CASCADE, DROP COLUMN outcomes CASCADE, DROP COLUMN search_vector CASCADE;
    ALTER TABLE lessons DROP COLUMN video_url CASCADE;
    ALTER TABLE certificates DROP COLUMN is_verified CASCADE;
    DROP TABLE course_reviews;
    -- A database provisioned from the old loose SQL files never had this table:
    -- pasting only 0002-0004 into it fails with 'relation "schema_migrations"
    -- does not exist'. The bundle must cope with it being absent.
    DROP TABLE schema_migrations;
  `)

  let applied = true
  try {
    await db.exec(bundle)
  } catch (e) {
    applied = false
    check('bundle applies over an older schema holding rows', false, String(e.message).slice(0, 300))
  }
  if (applied) {
    check('bundle applies over an older schema holding rows', true)

    const cols = (await db.query(
      `SELECT table_name || '.' || column_name AS c FROM information_schema.columns WHERE table_schema = 'public'`
    )).rows.map(r => r.c)
    const restored = EXPECTED_COLUMNS.map(([t, c]) => `${t}.${c}`).filter(c => cols.includes(c))
    check(`missing columns re-added (${restored.length}/${EXPECTED_COLUMNS.length})`, restored.length === EXPECTED_COLUMNS.length,
      EXPECTED_COLUMNS.map(([t, c]) => `${t}.${c}`).filter(c => !cols.includes(c)).join(', '))

    const cert = (await db.query('SELECT count(*)::int AS n FROM certificates')).rows[0].n
    check('existing certificate row preserved', cert === 1, String(cert))
    const profile = (await db.query('SELECT count(*)::int AS n FROM profiles')).rows[0].n
    check('existing profile row preserved', profile === 1, String(profile))
    const uq = (await db.query(`SELECT count(*)::int AS n FROM pg_indexes WHERE indexname = 'uq_certificates_user_course'`)).rows[0].n
    check('unique certificate index created', uq === 1, String(uq))

    const migTable = (await db.query(
      `SELECT count(*)::int AS n FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name = 'schema_migrations'`
    )).rows[0].n
    check('schema_migrations re-created when absent', migTable === 1, String(migTable))
    const migRows = (await db.query('SELECT count(*)::int AS n FROM schema_migrations')).rows[0].n
    check('migrations recorded after re-apply', migRows >= 4, String(migRows))
  }
  await db.close()
}

// ---------------------------------------------------------------- scenario 3
console.log('\n========== PRE-FLIGHT SCRIPT ==========')
{
  const db = await PGlite.create()
  await db.exec(SUPABASE_SCAFFOLDING)

  // On an empty database the pre-flight script must run and report gaps.
  let before = null
  try {
    before = await db.exec(preflight)
    check('pre-flight runs on an empty database', true)
    const missingTables = before[0]?.rows?.length ?? 0
    check('pre-flight reports missing tables before the bundle', missingTables > 0, String(missingTables))
  } catch (e) {
    check('pre-flight runs on an empty database', false, String(e.message).slice(0, 300))
  }

  await db.exec(bundle)
  try {
    const after = await db.exec(preflight)
    // exec() returns one result per statement: [missing tables, missing cols, summary]
    const missingTables = after[0]?.rows?.length ?? -1
    const missingColumns = after[1]?.rows?.length ?? -1
    check('after the bundle no tables are missing', missingTables === 0, String(missingTables))
    check('after the bundle no columns are missing', missingColumns === 0,
      (after[1]?.rows || []).slice(0, 5).map(r => r.table_name + '.' + r.column_name).join(', '))
    const summary = after[2]?.rows?.[0]
    check('summary query returns counts', !!summary && Number(summary.public_tables) === EXPECTED_TABLES.length,
      JSON.stringify(summary))
  } catch (e) {
    check('pre-flight runs after the bundle', false, String(e.message).slice(0, 300))
  }
  await db.close()
}

console.log('')
if (failures.length) {
  console.log(`========== RESULTS: ${failures.length} failed ==========`)
  for (const f of failures) console.log(' - ' + f)
  process.exit(1)
}
console.log('========== RESULTS: all SQL bundle checks passed ==========')

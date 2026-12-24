#!/usr/bin/env node
/**
 * Column-drift guard.
 *
 * The Supabase write helpers silently drop columns PostgREST rejects
 * (writeWithColumnFallback in src/lib/supabase/db.ts), so a missing
 * migration never fails loudly — data just doesn't persist. This script
 * closes that gap without a database: it parses supabase/migrations/*.sql
 * for the tables/columns they define and asserts that
 *   1. every table the API reads/writes exists,
 *   2. every FIELD_MAP target column in src/lib/supabase/helpers.ts exists,
 *   3. the learning-flow columns written directly (not via FIELD_MAP) exist,
 *   4. the unique certificate index from 0002 exists.
 *
 * Run: npm run check:schema   (also part of CI)
 */

import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const failures = []
const fail = (msg) => failures.push(msg)

// ---------------------------------------------------------------- schema
const migrationDir = join(root, 'supabase', 'migrations')
const sql = readdirSync(migrationDir)
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => readFileSync(join(migrationDir, f), 'utf8'))
  .join('\n')

const schema = new Map() // table -> Set(columns)
const addColumn = (table, col) => {
  if (!schema.has(table)) schema.set(table, new Set())
  schema.get(table).add(col)
}

const CONSTRAINT_WORDS = new Set(['PRIMARY', 'FOREIGN', 'UNIQUE', 'CHECK', 'CONSTRAINT', 'EXCLUDE', 'KEY', 'LIKE'])
for (const match of sql.matchAll(/CREATE TABLE(?: IF NOT EXISTS)? (\w+) \(/gi)) {
  const table = match[1]
  // Scan to the matching close paren.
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
  // Split top-level comma-separated definitions.
  const defs = []
  let d = 0
  let current = ''
  for (const ch of body) {
    if (ch === '(') d++
    if (ch === ')') d--
    if (ch === ',' && d === 0) {
      defs.push(current)
      current = ''
    } else current += ch
  }
  if (current.trim()) defs.push(current)
  for (const def of defs) {
    const first = def.trim().split(/\s+/)[0]
    if (first && !CONSTRAINT_WORDS.has(first.toUpperCase())) addColumn(table, first)
  }
}
for (const match of sql.matchAll(/ALTER TABLE (\w+)\s+ADD COLUMN(?: IF NOT EXISTS)? (\w+)/gi)) {
  addColumn(match[1], match[2])
}

const has = (table, col) => schema.get(table)?.has(col) === true
const requireTable = (table) => {
  if (!schema.has(table)) fail(`table "${table}" is missing from supabase/migrations`)
}
const requireColumn = (table, col) => {
  if (!has(table, col)) fail(`column "${table}.${col}" is missing from supabase/migrations`)
}

// ---------------------------------------------------------------- FIELD_MAP
const helpers = readFileSync(join(root, 'src', 'lib', 'supabase', 'helpers.ts'), 'utf8')
const mapBlock = helpers.match(/const FIELD_MAP[\s\S]*?\n}\n/)
if (!mapBlock) {
  fail('could not locate FIELD_MAP in src/lib/supabase/helpers.ts')
} else {
  let currentTable = null
  for (const line of mapBlock[0].split('\n')) {
    const tableMatch = line.match(/^\s{2}(\w+): \{/)
    if (tableMatch) currentTable = tableMatch[1]
    const entry = line.match(/^\s+\w+: '(\w+)'/)
    if (entry && currentTable) requireColumn(currentTable, entry[1])
  }
}

// ------------------------------------------------- direct writes (no map)
const DIRECT = {
  courses: ['id', 'title', 'slug', 'search_vector', 'description', 'content', 'image_url', 'youtube_url', 'level', 'is_published', 'order_index', 'tags', 'prerequisites', 'outcomes', 'final_quiz', 'created_at'],
  lessons: ['id', 'course_id', 'title', 'slug', 'content', 'video_url', 'duration', 'quiz', 'resources', 'type', 'is_free', 'is_published', 'order_index', 'created_at'],
  enrollments: ['id', 'user_id', 'course_id', 'status', 'progress', 'enrolled_at', 'completed_at'],
  lesson_progress: ['id', 'user_id', 'course_id', 'lesson_id', 'completed', 'quiz_score', 'time_spent_seconds', 'last_accessed_at', 'completed_at', 'created_at'],
  certificates: ['id', 'certificate_number', 'user_id', 'course_id', 'enrollment_id', 'recipient_name', 'course_title', 'score', 'issue_date', 'is_verified', 'created_at'],
  lesson_comments: ['id', 'lesson_id', 'user_id', 'content', 'status', 'parent_id', 'created_at'],
  profiles: ['id', 'email', 'name', 'avatar_url', 'role', 'xp_points', 'current_streak', 'longest_streak', 'last_activity_date', 'referred_by', 'email_notifications', 'created_at'],
  contacts: ['id', 'name', 'email', 'subject', 'message', 'is_read', 'created_at'],
  newsletter_subscribers: ['id', 'email', 'is_active', 'created_at'],
  analytics: ['id', 'page', 'event', 'referrer', 'user_agent', 'ip_address', 'created_at'],
  projects: ['id', 'title', 'description', 'search_vector', 'content', 'image_url', 'tech_stack', 'demo_url', 'github_url', 'category', 'featured', 'is_published', 'order_index', 'screenshots', 'client', 'year', 'status', 'role', 'created_at'],
  skills: ['id', 'name', 'icon', 'category', 'color', 'proficiency', 'is_published', 'order_index', 'created_at'],
  achievements: ['id', 'title', 'description', 'issuer', 'date', 'image_url', 'certificate_url', 'category', 'is_published', 'order_index', 'created_at'],
  testimonials: ['id', 'name', 'role', 'company', 'content', 'avatar_url', 'rating', 'is_published', 'order_index', 'created_at'],
  site_stats: ['id', 'label', 'value', 'suffix', 'icon', 'is_published', 'order_index', 'created_at'],
  settings: ['id', 'site_name', 'tagline', 'description', 'keywords', 'logo', 'favicon', 'og_image', 'profile_photo', 'hero_name', 'hero_title', 'hero_subtitle', 'contact_email', 'contact_phone', 'address', 'location', 'maintenance_mode', 'allow_registration', 'social_links', 'email_notifications', 'seo_defaults', 'integrations', 'resume_url', 'hire_services', 'about_image', 'created_at', 'updated_at'],
  user_xp_events: ['id', 'user_id', 'event', 'points', 'meta', 'created_at'],
}
for (const [table, cols] of Object.entries(DIRECT)) {
  requireTable(table)
  for (const col of cols) requireColumn(table, col)
}

if (!/uq_certificates_user_course/.test(sql)) {
  fail('unique index uq_certificates_user_course (0002) is missing from supabase/migrations')
}
if (!/CREATE TABLE IF NOT EXISTS schema_migrations/.test(sql)) {
  fail('schema_migrations table is missing from supabase/migrations')
}

if (failures.length) {
  console.error(`Schema drift check FAILED (${failures.length}):`)
  for (const f of failures) console.error('  - ' + f)
  process.exit(1)
}
console.log(`Schema drift check passed: ${schema.size} tables parsed from ${readdirSync(migrationDir).filter((f) => f.endsWith('.sql')).length} migration file(s).`)

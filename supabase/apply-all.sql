
-- ############################################################################
-- PART 1 of 5 — ensure columns (generated, 225 statements)
-- ############################################################################
-- Runs BEFORE the baseline on purpose. On an existing database it adds the
-- columns that were introduced after the database was first provisioned; on a
-- new one every table is absent, so each block returns immediately and the
-- baseline below creates the full schema. Constraints (NOT NULL / UNIQUE /
-- CHECK) are owned by the baseline and are not re-applied to existing data.
-- achievements: 12 column(s)
DO $do$
BEGIN
  IF to_regclass('public.achievements') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE achievements ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE achievements ADD COLUMN IF NOT EXISTS title TEXT$sql$;
  EXECUTE $sql$ALTER TABLE achievements ADD COLUMN IF NOT EXISTS description TEXT$sql$;
  EXECUTE $sql$ALTER TABLE achievements ADD COLUMN IF NOT EXISTS issuer TEXT$sql$;
  EXECUTE $sql$ALTER TABLE achievements ADD COLUMN IF NOT EXISTS date DATE$sql$;
  EXECUTE $sql$ALTER TABLE achievements ADD COLUMN IF NOT EXISTS image_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE achievements ADD COLUMN IF NOT EXISTS certificate_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE achievements ADD COLUMN IF NOT EXISTS category TEXT$sql$;
  EXECUTE $sql$ALTER TABLE achievements ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE achievements ADD COLUMN IF NOT EXISTS order_index INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE achievements ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE achievements ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- analytics: 7 column(s)
DO $do$
BEGIN
  IF to_regclass('public.analytics') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE analytics ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE analytics ADD COLUMN IF NOT EXISTS page TEXT$sql$;
  EXECUTE $sql$ALTER TABLE analytics ADD COLUMN IF NOT EXISTS event TEXT$sql$;
  EXECUTE $sql$ALTER TABLE analytics ADD COLUMN IF NOT EXISTS referrer TEXT$sql$;
  EXECUTE $sql$ALTER TABLE analytics ADD COLUMN IF NOT EXISTS user_agent TEXT$sql$;
  EXECUTE $sql$ALTER TABLE analytics ADD COLUMN IF NOT EXISTS ip_address TEXT$sql$;
  EXECUTE $sql$ALTER TABLE analytics ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- certificates: 11 column(s)
DO $do$
BEGIN
  IF to_regclass('public.certificates') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE certificates ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE certificates ADD COLUMN IF NOT EXISTS certificate_number TEXT$sql$;
  EXECUTE $sql$ALTER TABLE certificates ADD COLUMN IF NOT EXISTS user_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE certificates ADD COLUMN IF NOT EXISTS course_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE certificates ADD COLUMN IF NOT EXISTS enrollment_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE certificates ADD COLUMN IF NOT EXISTS recipient_name TEXT$sql$;
  EXECUTE $sql$ALTER TABLE certificates ADD COLUMN IF NOT EXISTS course_title TEXT$sql$;
  EXECUTE $sql$ALTER TABLE certificates ADD COLUMN IF NOT EXISTS score NUMERIC(5,2)$sql$;
  EXECUTE $sql$ALTER TABLE certificates ADD COLUMN IF NOT EXISTS issue_date DATE DEFAULT CURRENT_DATE$sql$;
  EXECUTE $sql$ALTER TABLE certificates ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT true$sql$;
  EXECUTE $sql$ALTER TABLE certificates ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- contacts: 7 column(s)
DO $do$
BEGIN
  IF to_regclass('public.contacts') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE contacts ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE contacts ADD COLUMN IF NOT EXISTS name TEXT$sql$;
  EXECUTE $sql$ALTER TABLE contacts ADD COLUMN IF NOT EXISTS email TEXT$sql$;
  EXECUTE $sql$ALTER TABLE contacts ADD COLUMN IF NOT EXISTS subject TEXT$sql$;
  EXECUTE $sql$ALTER TABLE contacts ADD COLUMN IF NOT EXISTS message TEXT$sql$;
  EXECUTE $sql$ALTER TABLE contacts ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE contacts ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- course_reviews: 9 column(s)
DO $do$
BEGIN
  IF to_regclass('public.course_reviews') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE course_reviews ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE course_reviews ADD COLUMN IF NOT EXISTS course_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE course_reviews ADD COLUMN IF NOT EXISTS user_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE course_reviews ADD COLUMN IF NOT EXISTS rating INT$sql$;
  EXECUTE $sql$ALTER TABLE course_reviews ADD COLUMN IF NOT EXISTS title TEXT$sql$;
  EXECUTE $sql$ALTER TABLE course_reviews ADD COLUMN IF NOT EXISTS body TEXT$sql$;
  EXECUTE $sql$ALTER TABLE course_reviews ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending'$sql$;
  EXECUTE $sql$ALTER TABLE course_reviews ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE course_reviews ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- courses: 23 column(s)
DO $do$
BEGIN
  IF to_regclass('public.courses') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS title TEXT$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS slug TEXT$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS description TEXT$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS content TEXT$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS image_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS youtube_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS category TEXT$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'free'$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS level TEXT DEFAULT 'beginner'$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS duration TEXT$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS price TEXT$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS enrolled INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS rating NUMERIC(2,1) DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS tags JSONB DEFAULT '[]'$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS prerequisites JSONB DEFAULT '[]'$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS outcomes JSONB DEFAULT '[]'$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS final_quiz JSONB DEFAULT '[]'$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS order_index INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE courses ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- enrollments: 9 column(s)
DO $do$
BEGIN
  IF to_regclass('public.enrollments') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS user_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS course_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active'$sql$;
  EXECUTE $sql$ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS progress INT NOT NULL DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS enrolled_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ$sql$;
  EXECUTE $sql$ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- lesson_comments: 8 column(s)
DO $do$
BEGIN
  IF to_regclass('public.lesson_comments') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE lesson_comments ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE lesson_comments ADD COLUMN IF NOT EXISTS lesson_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE lesson_comments ADD COLUMN IF NOT EXISTS user_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE lesson_comments ADD COLUMN IF NOT EXISTS content TEXT$sql$;
  EXECUTE $sql$ALTER TABLE lesson_comments ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'visible'$sql$;
  EXECUTE $sql$ALTER TABLE lesson_comments ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE lesson_comments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE lesson_comments ADD COLUMN IF NOT EXISTS parent_id UUID$sql$;
END
$do$;

-- lesson_progress: 11 column(s)
DO $do$
BEGIN
  IF to_regclass('public.lesson_progress') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS user_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS course_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS lesson_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS completed BOOLEAN NOT NULL DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS quiz_score INT$sql$;
  EXECUTE $sql$ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS last_accessed_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS time_spent_seconds INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ$sql$;
  EXECUTE $sql$ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- lessons: 15 column(s)
DO $do$
BEGIN
  IF to_regclass('public.lessons') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS course_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS title TEXT$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS slug TEXT$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS content TEXT$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS video_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS duration TEXT$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'text'$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS quiz JSONB DEFAULT '[]'$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS resources JSONB DEFAULT '[]'$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS is_free BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS order_index INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE lessons ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- newsletter_subscribers: 4 column(s)
DO $do$
BEGIN
  IF to_regclass('public.newsletter_subscribers') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS email TEXT$sql$;
  EXECUTE $sql$ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true$sql$;
  EXECUTE $sql$ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- profiles: 22 column(s)
DO $do$
BEGIN
  IF to_regclass('public.profiles') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email TEXT$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS name TEXT$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'visitor'$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS bio TEXT$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS website TEXT$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS github_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS linkedin_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS twitter_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS location TEXT$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS headline TEXT$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS interests TEXT[] DEFAULT '{}'$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS referred_by UUID$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS xp_points INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS current_streak INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS longest_streak INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS last_activity_date DATE$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email_notifications BOOLEAN NOT NULL DEFAULT true$sql$;
END
$do$;

-- projects: 21 column(s)
DO $do$
BEGIN
  IF to_regclass('public.projects') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS title TEXT$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS slug TEXT$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS description TEXT$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS content TEXT$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS category TEXT$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}'$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS tech_stack TEXT[] DEFAULT '{}'$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS image_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS screenshots JSONB DEFAULT '[]'$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS demo_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS github_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS client TEXT$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS year TEXT$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS status TEXT$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS role TEXT$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS order_index INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE projects ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- schema_migrations: 2 column(s)
DO $do$
BEGIN
  IF to_regclass('public.schema_migrations') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE schema_migrations ADD COLUMN IF NOT EXISTS version TEXT$sql$;
  EXECUTE $sql$ALTER TABLE schema_migrations ADD COLUMN IF NOT EXISTS applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()$sql$;
END
$do$;

-- settings: 28 column(s)
DO $do$
BEGIN
  IF to_regclass('public.settings') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS site_name TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS tagline TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS description TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS keywords TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS logo TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS favicon TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS og_image TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS profile_photo TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS hero_name TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS hero_title TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS hero_subtitle TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS contact_email TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS contact_phone TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS address TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS location TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS maintenance_mode BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS allow_registration BOOLEAN DEFAULT true$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}'$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS email_notifications JSONB DEFAULT '{}'$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS seo_defaults JSONB DEFAULT '{}'$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS integrations JSONB DEFAULT '{}'$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS contact_success_message TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS resume_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS hire_services JSONB DEFAULT '[]'$sql$;
  EXECUTE $sql$ALTER TABLE settings ADD COLUMN IF NOT EXISTS about_image TEXT$sql$;
END
$do$;

-- site_stats: 9 column(s)
DO $do$
BEGIN
  IF to_regclass('public.site_stats') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE site_stats ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE site_stats ADD COLUMN IF NOT EXISTS label TEXT$sql$;
  EXECUTE $sql$ALTER TABLE site_stats ADD COLUMN IF NOT EXISTS value TEXT$sql$;
  EXECUTE $sql$ALTER TABLE site_stats ADD COLUMN IF NOT EXISTS suffix TEXT DEFAULT ''$sql$;
  EXECUTE $sql$ALTER TABLE site_stats ADD COLUMN IF NOT EXISTS icon TEXT$sql$;
  EXECUTE $sql$ALTER TABLE site_stats ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE site_stats ADD COLUMN IF NOT EXISTS order_index INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE site_stats ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE site_stats ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- skills: 10 column(s)
DO $do$
BEGIN
  IF to_regclass('public.skills') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE skills ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE skills ADD COLUMN IF NOT EXISTS name TEXT$sql$;
  EXECUTE $sql$ALTER TABLE skills ADD COLUMN IF NOT EXISTS icon TEXT$sql$;
  EXECUTE $sql$ALTER TABLE skills ADD COLUMN IF NOT EXISTS category TEXT$sql$;
  EXECUTE $sql$ALTER TABLE skills ADD COLUMN IF NOT EXISTS color TEXT DEFAULT '#3B82F6'$sql$;
  EXECUTE $sql$ALTER TABLE skills ADD COLUMN IF NOT EXISTS proficiency INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE skills ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE skills ADD COLUMN IF NOT EXISTS order_index INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE skills ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE skills ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- testimonials: 11 column(s)
DO $do$
BEGIN
  IF to_regclass('public.testimonials') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS name TEXT$sql$;
  EXECUTE $sql$ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS role TEXT$sql$;
  EXECUTE $sql$ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS company TEXT$sql$;
  EXECUTE $sql$ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS content TEXT$sql$;
  EXECUTE $sql$ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS avatar_url TEXT$sql$;
  EXECUTE $sql$ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS rating INT$sql$;
  EXECUTE $sql$ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT false$sql$;
  EXECUTE $sql$ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS order_index INT DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
  EXECUTE $sql$ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- user_xp_events: 6 column(s)
DO $do$
BEGIN
  IF to_regclass('public.user_xp_events') IS NULL THEN RETURN; END IF;
  EXECUTE $sql$ALTER TABLE user_xp_events ADD COLUMN IF NOT EXISTS id UUID DEFAULT uuid_generate_v4()$sql$;
  EXECUTE $sql$ALTER TABLE user_xp_events ADD COLUMN IF NOT EXISTS user_id UUID$sql$;
  EXECUTE $sql$ALTER TABLE user_xp_events ADD COLUMN IF NOT EXISTS event TEXT$sql$;
  EXECUTE $sql$ALTER TABLE user_xp_events ADD COLUMN IF NOT EXISTS points INT NOT NULL DEFAULT 0$sql$;
  EXECUTE $sql$ALTER TABLE user_xp_events ADD COLUMN IF NOT EXISTS meta JSONB DEFAULT '{}'$sql$;
  EXECUTE $sql$ALTER TABLE user_xp_events ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()$sql$;
END
$do$;

-- ############################################################################
-- PART 2 of 5 — 0001_baseline.sql (schema, RLS, triggers, storage)
-- ############################################################################
-- ============================================================================
-- 0001_baseline.sql — consolidated database baseline
-- ============================================================================
-- Assembled from the repo's historical SQL files (apply-2026-09-08.sql,
-- fix-learning-tables.sql, fix-settings-columns.sql, fix-trigger.sql,
-- 2026-09-08_settings_extras.sql, storage-policies.sql), with the removed
-- jobs / blog / organizations / saved_jobs features dropped. Every statement
-- is idempotent (IF NOT EXISTS / OR REPLACE), so this file can be applied
-- to a fresh project or re-run on an existing one without error.
--
-- CAUTION: no live database was available when this baseline was assembled,
-- so it has NOT been diffed against production. Before first applying it
-- to production, run `pg_dump --schema-only` on the live database and diff
-- the result against this file.
--
-- Apply with the Supabase CLI (`supabase db push`) or paste into the
-- Supabase Dashboard → SQL Editor. Subsequent changes go in numbered
-- migrations (0002_…, 0003_…) — see README.md in this directory.
-- ============================================================================

CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- Source: apply-2026-09-08.sql (core tables, functions, RLS — jobs removed)
-- ----------------------------------------------------------------------------
-- ============================================================================
-- HAMED HUSSEIN — FULL DATABASE SETUP (single paste)
-- Target: Supabase project yawrixelaguczogjgxmv
-- How to run: Supabase Dashboard > SQL Editor > paste this WHOLE file > Run.
-- Idempotent: every statement is IF NOT EXISTS / OR REPLACE / DROP ... IF EXISTS,
-- so it is safe to re-run against an existing database (including one where a
-- previous run already applied part of this file).
-- ============================================================================

-- ════════════════════════════════════════════════════════════════════════════
-- PART A — BASE SCHEMA (tables, RLS, triggers, auth hooks)
-- ════════════════════════════════════════════════════════════════════════════
-- Enable UUID and pgcrypto
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles (users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'visitor' CHECK (role IN ('admin', 'editor', 'visitor')),
  bio TEXT,
  website TEXT,
  github_url TEXT,
  linkedin_url TEXT,
  twitter_url TEXT,
  location TEXT,
  headline TEXT,
  interests TEXT[] DEFAULT '{}',
  referred_by UUID REFERENCES profiles(id),
  xp_points INT DEFAULT 0,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_activity_date DATE,
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  content TEXT,
  category TEXT,
  tags TEXT[] DEFAULT '{}',
  tech_stack TEXT[] DEFAULT '{}',
  image_url TEXT,
  screenshots JSONB DEFAULT '[]',
  demo_url TEXT,
  github_url TEXT,
  client TEXT,
  year TEXT,
  status TEXT,
  role TEXT,
  featured BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT false,
  order_index INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Courses
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  content TEXT,
  image_url TEXT,
  youtube_url TEXT,
  category TEXT,
  type TEXT DEFAULT 'free',
  level TEXT DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  duration TEXT,
  price TEXT,
  enrolled INT DEFAULT 0,
  rating NUMERIC(2,1) DEFAULT 0,
  tags JSONB DEFAULT '[]',
  prerequisites JSONB DEFAULT '[]',
  outcomes JSONB DEFAULT '[]',
  final_quiz JSONB DEFAULT '[]',
  featured BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT false,
  order_index INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lessons
CREATE TABLE IF NOT EXISTS lessons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  content TEXT,
  video_url TEXT,
  duration TEXT,
  type TEXT DEFAULT 'text',
  quiz JSONB DEFAULT '[]',
  resources JSONB DEFAULT '[]',
  is_free BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT false,
  order_index INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(course_id, slug)
);

-- Lesson comments (community)
CREATE TABLE IF NOT EXISTS lesson_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  status TEXT DEFAULT 'visible' CHECK (status IN ('visible', 'pending', 'hidden')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- XP events (gamification / learning activity log)
CREATE TABLE IF NOT EXISTS user_xp_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  event TEXT NOT NULL,
  points INT NOT NULL DEFAULT 0,
  meta JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Blog Posts

-- Jobs

-- Skills
CREATE TABLE IF NOT EXISTS skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  icon TEXT,
  category TEXT,
  color TEXT DEFAULT '#3B82F6',
  proficiency INT DEFAULT 0 CHECK (proficiency >= 0 AND proficiency <= 100),
  is_published BOOLEAN DEFAULT false,
  order_index INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Achievements
CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  issuer TEXT,
  date DATE,
  image_url TEXT,
  certificate_url TEXT,
  category TEXT,
  is_published BOOLEAN DEFAULT false,
  order_index INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);


-- Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  role TEXT,
  company TEXT,
  content TEXT NOT NULL,
  avatar_url TEXT,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  is_published BOOLEAN DEFAULT false,
  order_index INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contacts
CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Newsletter Subscribers
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Settings
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_name TEXT,
  tagline TEXT,
  description TEXT,
  keywords TEXT,
  logo TEXT,
  favicon TEXT,
  og_image TEXT,
  profile_photo TEXT,
  hero_name TEXT,
  hero_title TEXT,
  hero_subtitle TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  address TEXT,
  location TEXT,
  maintenance_mode BOOLEAN DEFAULT false,
  allow_registration BOOLEAN DEFAULT true,
  social_links JSONB DEFAULT '{}',
  email_notifications JSONB DEFAULT '{}',
  seo_defaults JSONB DEFAULT '{}',
  integrations JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Site Stats
CREATE TABLE IF NOT EXISTS site_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  label TEXT NOT NULL,
  value TEXT NOT NULL,
  suffix TEXT DEFAULT '',
  icon TEXT,
  is_published BOOLEAN DEFAULT false,
  order_index INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Analytics
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page TEXT,
  event TEXT,
  referrer TEXT,
  user_agent TEXT,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Full-text search indexes
CREATE INDEX IF NOT EXISTS idx_projects_search ON projects USING gin(to_tsvector('english', title || ' ' || coalesce(description, '')));
CREATE INDEX IF NOT EXISTS idx_courses_search ON courses USING gin(to_tsvector('english', title || ' ' || coalesce(description, '')));

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS update_projects_updated_at ON projects;
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS update_courses_updated_at ON courses;
CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS update_lessons_updated_at ON lessons;
CREATE TRIGGER update_lessons_updated_at BEFORE UPDATE ON lessons FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS update_settings_updated_at ON settings;
CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- Anonymous read access for published content
DROP POLICY IF EXISTS "Anyone can view published projects" ON projects;
CREATE POLICY "Anyone can view published projects" ON projects FOR SELECT USING (is_published = true);
DROP POLICY IF EXISTS "Anyone can view published courses" ON courses;
CREATE POLICY "Anyone can view published courses" ON courses FOR SELECT USING (is_published = true);
DROP POLICY IF EXISTS "Anyone can view published lessons" ON lessons;
CREATE POLICY "Anyone can view published lessons" ON lessons FOR SELECT USING (is_published = true);
DROP POLICY IF EXISTS "Anyone can view published skills" ON skills;
CREATE POLICY "Anyone can view published skills" ON skills FOR SELECT USING (is_published = true);
DROP POLICY IF EXISTS "Anyone can view published achievements" ON achievements;
CREATE POLICY "Anyone can view published achievements" ON achievements FOR SELECT USING (is_published = true);
DROP POLICY IF EXISTS "Anyone can view published testimonials" ON testimonials;
CREATE POLICY "Anyone can view published testimonials" ON testimonials FOR SELECT USING (is_published = true);
DROP POLICY IF EXISTS "Anyone can view published stats" ON site_stats;
CREATE POLICY "Anyone can view published stats" ON site_stats FOR SELECT USING (is_published = true);

-- Profile access: users can read their own, admins can read all
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
CREATE POLICY "Users can read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
CREATE POLICY "Admins can read all profiles" ON profiles FOR SELECT USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');

-- Admin full access
DROP POLICY IF EXISTS "Admins can do everything on projects" ON projects;
CREATE POLICY "Admins can do everything on projects" ON projects FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');
DROP POLICY IF EXISTS "Admins can do everything on courses" ON courses;
CREATE POLICY "Admins can do everything on courses" ON courses FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');
DROP POLICY IF EXISTS "Admins can do everything on lessons" ON lessons;
CREATE POLICY "Admins can do everything on lessons" ON lessons FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');
DROP POLICY IF EXISTS "Admins can do everything on skills" ON skills;
CREATE POLICY "Admins can do everything on skills" ON skills FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');
DROP POLICY IF EXISTS "Admins can do everything on achievements" ON achievements;
CREATE POLICY "Admins can do everything on achievements" ON achievements FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');
DROP POLICY IF EXISTS "Admins can do everything on testimonials" ON testimonials;
CREATE POLICY "Admins can do everything on testimonials" ON testimonials FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');
DROP POLICY IF EXISTS "Admins can do everything on settings" ON settings;
CREATE POLICY "Admins can do everything on settings" ON settings FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');
DROP POLICY IF EXISTS "Admins can do everything on site_stats" ON site_stats;
CREATE POLICY "Admins can do everything on site_stats" ON site_stats FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');
DROP POLICY IF EXISTS "Admins can do everything on contacts" ON contacts;
CREATE POLICY "Admins can do everything on contacts" ON contacts FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');
DROP POLICY IF EXISTS "Admins can do everything on newsletter_subscribers" ON newsletter_subscribers;
CREATE POLICY "Admins can do everything on newsletter_subscribers" ON newsletter_subscribers FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');
DROP POLICY IF EXISTS "Admins can do everything on analytics" ON analytics;
CREATE POLICY "Admins can do everything on analytics" ON analytics FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');

-- Insert handler: auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, name, avatar_url, role, referred_by)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data ->> 'avatar_url',
    'visitor',
    NULLIF(NEW.raw_user_meta_data ->> 'referred_by', '')::uuid
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Auto-set admin role for specified emails
CREATE OR REPLACE FUNCTION set_admin_role()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.email IN ('hamedpro.work@gmail.com', 'hamussein01@gmail.com') THEN
    UPDATE profiles SET role = 'admin' WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created_admin ON auth.users;
CREATE TRIGGER on_auth_user_created_admin
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION set_admin_role();

-- Lesson comments RLS: anyone can read visible comments, users manage their own.
ALTER TABLE lesson_comments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read lesson comments" ON lesson_comments;
CREATE POLICY "Anyone can read lesson comments" ON lesson_comments FOR SELECT USING (status = 'visible');
DROP POLICY IF EXISTS "Users can insert lesson comments" ON lesson_comments;
CREATE POLICY "Users can insert lesson comments" ON lesson_comments FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete own comments" ON lesson_comments;
CREATE POLICY "Users can delete own comments" ON lesson_comments FOR DELETE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Admins can do everything on lesson_comments" ON lesson_comments;
CREATE POLICY "Admins can do everything on lesson_comments" ON lesson_comments FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');

-- XP events RLS
ALTER TABLE user_xp_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can read own xp events" ON user_xp_events;
CREATE POLICY "Users can read own xp events" ON user_xp_events FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Admins can do everything on user_xp_events" ON user_xp_events;
CREATE POLICY "Admins can do everything on user_xp_events" ON user_xp_events FOR ALL USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin') WITH CHECK (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');

CREATE INDEX IF NOT EXISTS idx_xp_events_user ON user_xp_events(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_lesson_comments_lesson ON lesson_comments(lesson_id, created_at);

-- add_xp(uid, amount) — atomic XP increment helper for gamification.
CREATE OR REPLACE FUNCTION add_xp(uid uuid, amount int)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE profiles SET xp_points = COALESCE(xp_points, 0) + amount WHERE id = uid;
END;
$$;

-- ════════════════════════════════════════════════════════════════════════════
-- PART B — LEARNING & CERTIFICATES MIGRATION (enrollments, progress, certs,
--           gamification, referrals, project detail fields, final quiz)
-- ════════════════════════════════════════════════════════════════════════════
-- ============================================================================
-- HAMED HUSSEIN — DATABASE MIGRATION PROPOSAL
-- File: supabase/plan/2026-09-08_learning_and_fixes.sql
-- ============================================================================
-- STATUS: PROPOSAL ONLY — NOT applied to any database.
-- Review, then run in Supabase Dashboard > SQL Editor. Idempotent (safe to re-run).
-- Target: Supabase (Postgres), project yawrixelaguczogjgxmv
-- ============================================================================

BEGIN;

-- ============================================================================
-- PART 1 — SCHEMA FIXES
-- ============================================================================

-- 1.2 Add missing updated_at column + trigger where the CMS edits rows.
ALTER TABLE skills      ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE achievements ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE site_stats  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

DROP TRIGGER IF EXISTS update_skills_updated_at      ON skills;
DROP TRIGGER IF EXISTS update_achievements_updated_at ON achievements;
DROP TRIGGER IF EXISTS update_testimonials_updated_at ON testimonials;
DROP TRIGGER IF EXISTS update_site_stats_updated_at   ON site_stats;

CREATE TRIGGER update_skills_updated_at      BEFORE UPDATE ON skills      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_achievements_updated_at BEFORE UPDATE ON achievements FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_testimonials_updated_at BEFORE UPDATE ON testimonials FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_site_stats_updated_at   BEFORE UPDATE ON site_stats  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 1.3 is_admin() helper — single source of truth for admin checks.
--     Fixes the mismatch: RLS checked app_metadata.role but the trigger set
--     profiles.role. Now both RLS and the API can use profiles.role.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- 1.4 Rewrite admin RLS policies to use is_admin() instead of app_metadata.role.
--     (Content tables + system tables.)
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'testimonials','contacts','newsletter_subscribers',
    'settings','site_stats','analytics'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Admins can do everything on %I" ON %I;', t, t);
    EXECUTE format(
      'CREATE POLICY "Admins can do everything on %I" ON %I FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());',
      t, t);
  END LOOP;
END $$;

-- 1.5 Public surface — make RLS govern what is currently only reachable via the
--     service-role client. Anonymous can read settings and write contact/newsletter/
--     analytics rows.

-- settings: public read (site name, tagline, hero, socials)
DROP POLICY IF EXISTS "Anyone can read site settings" ON settings;
CREATE POLICY "Anyone can read site settings" ON settings FOR SELECT USING (true);

-- contacts: public insert
DROP POLICY IF EXISTS "Anyone can submit a contact message" ON contacts;
CREATE POLICY "Anyone can submit a contact message" ON contacts
  FOR INSERT WITH CHECK (true);

-- newsletter_subscribers: public insert
DROP POLICY IF EXISTS "Anyone can subscribe to the newsletter" ON newsletter_subscribers;
CREATE POLICY "Anyone can subscribe to the newsletter" ON newsletter_subscribers
  FOR INSERT WITH CHECK (true);

-- analytics: public insert (page views)
DROP POLICY IF EXISTS "Anyone can record analytics" ON analytics;
CREATE POLICY "Anyone can record analytics" ON analytics
  FOR INSERT WITH CHECK (true);

-- 1.6 Self-serve profile editing (users update their own profile).
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- 1.7 set_admin_role() — also stamp app_metadata.role so JWT-based checks work too.
CREATE OR REPLACE FUNCTION set_admin_role()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.email IN ('hamedpro.work@gmail.com', 'hamussein01@gmail.com') THEN
    UPDATE profiles SET role = 'admin' WHERE id = NEW.id;
    UPDATE auth.users
      SET raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'::jsonb
      WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1.8 handle_new_user() — fail loudly instead of swallowing errors.
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, name, avatar_url, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data ->> 'avatar_url',
    'visitor'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1.8b Project detail fields (client, year, status, role, screenshot gallery).
ALTER TABLE projects ADD COLUMN IF NOT EXISTS screenshots JSONB DEFAULT '[]';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS client TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS year TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS status TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS role TEXT;

-- 1.9 Student profile fields: interests (tags) + referral tracking.
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS interests TEXT[] DEFAULT '{}';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS referred_by UUID REFERENCES profiles(id);

-- 1.10 Course-level final assessment (gates certificate issuance).
ALTER TABLE courses ADD COLUMN IF NOT EXISTS final_quiz JSONB DEFAULT '[]';

-- 1.11 Lesson comments (community).
CREATE TABLE IF NOT EXISTS lesson_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  status TEXT DEFAULT 'visible' CHECK (status IN ('visible', 'pending', 'hidden')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
DROP TRIGGER IF EXISTS update_lesson_comments_updated_at ON lesson_comments;
CREATE TRIGGER update_lesson_comments_updated_at BEFORE UPDATE ON lesson_comments FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 1.11a add_xp(uid, amount) — atomic XP increment helper for gamification.
CREATE OR REPLACE FUNCTION add_xp(uid uuid, amount int)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE profiles SET xp_points = COALESCE(xp_points, 0) + amount WHERE id = uid;
END;
$$;

-- 1.11b Gamification: XP + streaks on profiles, and an XP event log.
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS xp_points INT DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS current_streak INT DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS longest_streak INT DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS last_activity_date DATE;

CREATE TABLE IF NOT EXISTS user_xp_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  event TEXT NOT NULL,
  points INT NOT NULL DEFAULT 0,
  meta JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_xp_events_user ON user_xp_events(user_id, created_at);

-- 1.12 Referral capture in handle_new_user (override the earlier definition).
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, name, avatar_url, role, referred_by)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data ->> 'avatar_url',
    'visitor',
    NULLIF(NEW.raw_user_meta_data ->> 'referred_by', '')::uuid
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- PART 2 — LEARNING & CERTIFICATES TABLES
-- ============================================================================

-- 2.1 enrollments
CREATE TABLE IF NOT EXISTS enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'completed', 'dropped')),
  progress INT NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, course_id)
);

-- 2.2 lesson_progress
CREATE TABLE IF NOT EXISTS lesson_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT false,
  quiz_score INT CHECK (quiz_score >= 0 AND quiz_score <= 100),
  last_accessed_at TIMESTAMPTZ DEFAULT NOW(),
  time_spent_seconds INT DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, lesson_id)
);

-- (idempotent) time-spent column for existing installs
ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS time_spent_seconds INT DEFAULT 0;

-- 2.3 certificates
CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  certificate_number TEXT UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  enrollment_id UUID REFERENCES enrollments(id) ON DELETE SET NULL,
  recipient_name TEXT NOT NULL,
  course_title TEXT NOT NULL,
  score NUMERIC(5,2),
  issue_date DATE DEFAULT CURRENT_DATE,
  is_verified BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.4 saved_jobs (spec: "Save jobs")

-- 2.5 updated_at triggers for the new tables
DROP TRIGGER IF EXISTS update_enrollments_updated_at ON enrollments;
DROP TRIGGER IF EXISTS update_lesson_progress_updated_at ON lesson_progress;
CREATE TRIGGER update_enrollments_updated_at BEFORE UPDATE ON enrollments FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_lesson_progress_updated_at BEFORE UPDATE ON lesson_progress FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 2.6 Indexes for common lookups
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_course ON lesson_progress(user_id, course_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_lesson ON lesson_progress(lesson_id);
CREATE INDEX IF NOT EXISTS idx_certificates_user ON certificates(user_id);

-- ============================================================================
-- PART 3 — RLS FOR THE NEW TABLES
-- ============================================================================

ALTER TABLE enrollments      ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress  ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates     ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_comments  ENABLE ROW LEVEL SECURITY;

-- Users manage their own rows
DROP POLICY IF EXISTS "Users can read own enrollments" ON enrollments;
CREATE POLICY "Users can read own enrollments" ON enrollments FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert own enrollments" ON enrollments;
CREATE POLICY "Users can insert own enrollments" ON enrollments FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update own enrollments" ON enrollments;
CREATE POLICY "Users can update own enrollments" ON enrollments FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can read own lesson progress" ON lesson_progress;
CREATE POLICY "Users can read own lesson progress" ON lesson_progress FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can write own lesson progress" ON lesson_progress;
CREATE POLICY "Users can write own lesson progress" ON lesson_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can read own certificates" ON certificates;
CREATE POLICY "Users can read own certificates" ON certificates FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Anyone can verify a certificate" ON certificates;
CREATE POLICY "Anyone can verify a certificate" ON certificates FOR SELECT
  USING (is_verified = true);


-- Lesson comments: anyone can read visible comments, authenticated users can write their own.
DROP POLICY IF EXISTS "Anyone can read lesson comments" ON lesson_comments;
CREATE POLICY "Anyone can read lesson comments" ON lesson_comments FOR SELECT USING (status = 'visible');
DROP POLICY IF EXISTS "Users can insert lesson comments" ON lesson_comments;
CREATE POLICY "Users can insert lesson comments" ON lesson_comments FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete own comments" ON lesson_comments;
CREATE POLICY "Users can delete own comments" ON lesson_comments FOR DELETE USING (auth.uid() = user_id);

-- XP events: users read their own.
ALTER TABLE user_xp_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can read own xp events" ON user_xp_events;
CREATE POLICY "Users can read own xp events" ON user_xp_events FOR SELECT USING (auth.uid() = user_id);

-- Admins: full access (reuses public.is_admin())
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['enrollments','lesson_progress','certificates','lesson_comments','user_xp_events'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Admins can do everything on %I" ON %I;', t, t);
    EXECUTE format(
      'CREATE POLICY "Admins can do everything on %I" ON %I FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());',
      t, t);
  END LOOP;
END $$;

COMMIT;

-- ============================================================================
-- PART 4 — BRANDING SEED (run once; idempotent-ish)
-- ============================================================================
-- Site name becomes "Hamed Hussein"; the handle "hamedprodev" is kept in the bio.
-- (Adjust wording to taste before running.)
-- UPDATE settings
--   SET site_name = 'Hamed Hussein',
--       description = 'Fullstack & AI/ML Engineer based in Kigali, Rwanda. Known online as @hamedprodev.'
--   WHERE id = (SELECT id FROM settings ORDER BY created_at ASC LIMIT 1);

-- ════════════════════════════════════════════════════════════════════════════
-- PART C — STORAGE (uploads bucket for images/profile photos/media)
--          (folded in from supabase/storage-policies.sql)
-- ════════════════════════════════════════════════════════════════════════════
INSERT INTO storage.buckets (id, name, public) VALUES ('uploads', 'uploads', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated insert access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete access" ON storage.objects;

CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
USING (bucket_id = 'uploads');

CREATE POLICY "Authenticated insert access"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'uploads');

CREATE POLICY "Authenticated update access"
ON storage.objects FOR UPDATE
USING (bucket_id = 'uploads');

CREATE POLICY "Authenticated delete access"
ON storage.objects FOR DELETE
USING (bucket_id = 'uploads');

-- ----------------------------------------------------------------------------
-- Source: fix-learning-tables.sql (enrollments, lesson_progress, certificates,
-- learning columns, add_xp RPC)
-- ----------------------------------------------------------------------------
-- ============================================================================
-- HAMED HUSSEIN — COURSE / LESSON / PROGRESS SAFETY NET
-- Idempotent. Run in Supabase Dashboard → SQL Editor.
--
-- Guarantees the full learning flow works end to end:
--   admin creates course → adds lessons → user enrolls → lessons tracked in
--   order → final quiz → verifiable certificate.
--
-- Creates the learning tables if missing (enrollments, lesson_progress,
-- certificates), adds every lesson/course column the admin forms save, and
-- the lesson-time-tracking column. Safe to run repeatedly.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- Lessons: every column the "New/Edit Lesson" admin form saves
-- (youtubeUrl→video_url, videoDuration→duration, quiz, resources…)
-- ----------------------------------------------------------------------------
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS quiz JSONB DEFAULT '[]';
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS resources JSONB DEFAULT '[]';
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'text';
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS video_url TEXT;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS duration TEXT;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS is_free BOOLEAN DEFAULT false;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT false;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS order_index INT DEFAULT 0;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- ----------------------------------------------------------------------------
-- Courses: final assessment + extras the admin form saves
-- ----------------------------------------------------------------------------
ALTER TABLE courses ADD COLUMN IF NOT EXISTS final_quiz JSONB DEFAULT '[]';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS youtube_url TEXT;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS tags JSONB DEFAULT '[]';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS prerequisites JSONB DEFAULT '[]';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS outcomes JSONB DEFAULT '[]';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS order_index INT DEFAULT 0;

-- ----------------------------------------------------------------------------
-- Enrollments — one per user per course
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'dropped')),
  progress INT DEFAULT 0,
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_enrollments_user_course ON enrollments(user_id, course_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON enrollments(course_id);

-- ----------------------------------------------------------------------------
-- Lesson progress — per-lesson completion, quiz score, time spent
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lesson_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT false,
  quiz_score INT,
  time_spent_seconds INT DEFAULT 0,
  last_accessed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
-- The API upserts by (user_id, lesson_id) — enforce it at the DB level too.
CREATE UNIQUE INDEX IF NOT EXISTS uq_lesson_progress_user_lesson ON lesson_progress(user_id, lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_course ON lesson_progress(user_id, course_id);

-- Time tracking added later — ensure it exists even on older tables.
ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS time_spent_seconds INT DEFAULT 0;
ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS last_accessed_at TIMESTAMPTZ;

-- ----------------------------------------------------------------------------
-- Certificates — publicly verifiable via /verify/[number]
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  certificate_number TEXT UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  enrollment_id UUID REFERENCES enrollments(id) ON DELETE SET NULL,
  recipient_name TEXT,
  course_title TEXT,
  score NUMERIC(5,2),
  issue_date DATE DEFAULT CURRENT_DATE,
  is_verified BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_certificates_user ON certificates(user_id);
CREATE INDEX IF NOT EXISTS idx_certificates_course ON certificates(course_id);

-- ----------------------------------------------------------------------------
-- XP / streak support used by lesson completion
-- ----------------------------------------------------------------------------
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS xp_points INT DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS current_streak INT DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS longest_streak INT DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS last_activity_date DATE;

CREATE TABLE IF NOT EXISTS user_xp_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  event TEXT NOT NULL,
  points INT NOT NULL DEFAULT 0,
  meta JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_xp_events_user ON user_xp_events(user_id, created_at);

-- add_xp RPC used by awardXp() (idempotent create-or-replace)
CREATE OR REPLACE FUNCTION add_xp(uid UUID, amount INT)
RETURNS VOID AS $$
BEGIN
  UPDATE profiles SET xp_points = COALESCE(xp_points, 0) + amount WHERE id = uid;
END;
$$ LANGUAGE plpgsql;

-- ----------------------------------------------------------------------------
-- Admin content columns other forms rely on (same class of bug)
-- ----------------------------------------------------------------------------
ALTER TABLE skills ADD COLUMN IF NOT EXISTS color TEXT DEFAULT '#3B82F6';
ALTER TABLE site_stats ADD COLUMN IF NOT EXISTS suffix TEXT DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS screenshots JSONB DEFAULT '[]';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS client TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS year TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS status TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS role TEXT;

-- ----------------------------------------------------------------------------
-- RLS: enable on the learning tables (the app uses the service-role client,
-- which bypasses RLS — this only closes direct anonymous access).
-- ----------------------------------------------------------------------------
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_xp_events ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- Source: fix-settings-columns.sql (settings table safety net)
-- ----------------------------------------------------------------------------
-- ============================================================================
-- HAMED HUSSEIN — SETTINGS SAFETY NET
-- Idempotent. Run in Supabase Dashboard → SQL Editor.
--
-- Ensures the `settings` table has every column the admin UI (Settings, SEO,
-- About pages) saves through /api/settings, plus the update_updated_at
-- function/trigger. Safe to run repeatedly: every statement is idempotent.
-- Without these columns the API silently drops the corresponding fields
-- (see src/app/api/settings/route.ts) instead of failing the whole save.
-- ============================================================================

-- Extensions needed for uuid_generate_v4()
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table skeleton in case settings is missing entirely
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Core identity / site info
ALTER TABLE settings ADD COLUMN IF NOT EXISTS site_name TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS tagline TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS keywords TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS logo TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS favicon TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS og_image TEXT;

-- Profile & hero
ALTER TABLE settings ADD COLUMN IF NOT EXISTS profile_photo TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS hero_name TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS hero_title TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS hero_subtitle TEXT;

-- Contact info
ALTER TABLE settings ADD COLUMN IF NOT EXISTS contact_email TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS contact_phone TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS location TEXT;

-- Contact form
ALTER TABLE settings ADD COLUMN IF NOT EXISTS contact_success_message TEXT;

-- Site options
ALTER TABLE settings ADD COLUMN IF NOT EXISTS maintenance_mode BOOLEAN DEFAULT false;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS allow_registration BOOLEAN DEFAULT true;

-- Structured JSON blobs
ALTER TABLE settings ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS email_notifications JSONB DEFAULT '{}';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS seo_defaults JSONB DEFAULT '{}';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS integrations JSONB DEFAULT '{}';

-- Career extras (resume + Hire Me pricing + About image)
ALTER TABLE settings ADD COLUMN IF NOT EXISTS resume_url TEXT;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS hire_services JSONB DEFAULT '[]';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS about_image TEXT;

-- ============================================================================
-- updated_at trigger (function + trigger are both idempotent)
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_settings_updated_at ON settings;
CREATE TRIGGER update_settings_updated_at
  BEFORE UPDATE ON settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ----------------------------------------------------------------------------
-- Source: 2026-09-08_settings_extras.sql (resume_url, hire_services, about_image)
-- ----------------------------------------------------------------------------
-- ============================================================================
-- HAMED HUSSEIN — SETTINGS EXTRAS (resume + hire pricing)
-- Idempotent. Run in Supabase Dashboard → SQL Editor.
-- ============================================================================

-- Admin-uploaded resume (public download link)
ALTER TABLE settings ADD COLUMN IF NOT EXISTS resume_url TEXT;

-- Admin-managed services & pricing shown on the Hire Me page
ALTER TABLE settings ADD COLUMN IF NOT EXISTS hire_services JSONB DEFAULT '[]';

-- Admin-uploaded image shown on the About page
ALTER TABLE settings ADD COLUMN IF NOT EXISTS about_image TEXT;

-- ----------------------------------------------------------------------------
-- Source: fix-trigger.sql (non-fatal handle_new_user / set_admin_role — must
-- run last so it replaces the versions defined above)
-- ----------------------------------------------------------------------------
-- Make the profile-creation trigger non-fatal (won't block user signup)
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  BEGIN
    INSERT INTO profiles (id, email, name, avatar_url, role)
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data ->> 'name', split_part(NEW.email, '@', 1)),
      NEW.raw_user_meta_data ->> 'avatar_url',
      'visitor'
    );
  EXCEPTION WHEN OTHERS THEN
    NULL; -- ignore profile creation errors
  END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION set_admin_role()
RETURNS TRIGGER AS $$
BEGIN
  BEGIN
    IF NEW.email IN ('hamedpro.work@gmail.com', 'hamussein01@gmail.com') THEN
      UPDATE profiles SET role = 'admin' WHERE id = NEW.id;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- Source: storage-policies.sql (public uploads bucket)
-- ----------------------------------------------------------------------------
-- Ensure uploads bucket exists and is public
INSERT INTO storage.buckets (id, name, public) VALUES ('uploads', 'uploads', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Drop existing policies to allow re-running
DROP POLICY IF EXISTS "Public read access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated insert access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete access" ON storage.objects;

-- Allow public read access
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
USING (bucket_id = 'uploads');

-- Allow uploads for any authenticated request
CREATE POLICY "Authenticated insert access"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'uploads');

-- Allow updates
CREATE POLICY "Authenticated update access"
ON storage.objects FOR UPDATE
USING (bucket_id = 'uploads');

-- Allow deletes
CREATE POLICY "Authenticated delete access"
ON storage.objects FOR DELETE
USING (bucket_id = 'uploads');

INSERT INTO schema_migrations (version) VALUES ('0001')
  ON CONFLICT (version) DO NOTHING;

-- ############################################################################
-- PART 3 of 5 — 0002_certificates_comments.sql
-- ############################################################################
-- ============================================================================
-- 0002_certificates_comments.sql
-- ============================================================================
-- 1. Certificates: enforce one certificate per (user_id, course_id) at the
--    database level. issueCertificate() already handles the race via a
--    check-then-insert + 23505 fallback — this index makes that fallback real.
--    Pre-existing duplicates are collapsed first (earliest row wins).
-- 2. Lesson comments: add parent_id so replies can thread one level deep.
-- 3. Profiles: email_notifications opt-out honoured by the weekly digest.
-- Idempotent — safe to re-run.
-- ============================================================================

-- 1. De-duplicate certificates, then enforce uniqueness.
DELETE FROM certificates
WHERE id IN (
  SELECT id FROM (
    SELECT id,
           ROW_NUMBER() OVER (PARTITION BY user_id, course_id ORDER BY created_at ASC, id ASC) AS rn
    FROM certificates
  ) ranked
  WHERE rn > 1
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_certificates_user_course
  ON certificates (user_id, course_id);

-- 2. Threaded lesson comments.
ALTER TABLE lesson_comments
  ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES lesson_comments(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_lesson_comments_parent ON lesson_comments(parent_id);

-- 3. Per-user digest opt-out.
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS email_notifications BOOLEAN NOT NULL DEFAULT true;

INSERT INTO schema_migrations (version) VALUES ('0002')
  ON CONFLICT (version) DO NOTHING;

-- ############################################################################
-- PART 4 of 5 — 0003_search_vectors.sql
-- ############################################################################
-- ============================================================================
-- 0003_search_vectors.sql
-- ============================================================================
-- Server-side full-text search. PostgREST cannot textSearch an expression
-- index, so replace the expression GIN indexes from the baseline with
-- generated tsvector columns (title + description + category, weighted)
-- plus GIN indexes on them. The API filters with `operator: 'fts'`
-- (src/lib/supabase/db.ts), which becomes `plfts(english).<query>`.
-- Idempotent.
-- ============================================================================

-- Courses
DROP INDEX IF EXISTS idx_courses_search;
ALTER TABLE courses
  ADD COLUMN IF NOT EXISTS search_vector tsvector
    GENERATED ALWAYS AS (
      setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
      setweight(to_tsvector('english', coalesce(description, '')), 'B') ||
      setweight(to_tsvector('english', coalesce(category, '')), 'C')
    ) STORED;
CREATE INDEX IF NOT EXISTS idx_courses_search_vector ON courses USING gin(search_vector);

-- Projects
DROP INDEX IF EXISTS idx_projects_search;
ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS search_vector tsvector
    GENERATED ALWAYS AS (
      setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
      setweight(to_tsvector('english', coalesce(description, '')), 'B') ||
      setweight(to_tsvector('english', coalesce(category, '')), 'C')
    ) STORED;
CREATE INDEX IF NOT EXISTS idx_projects_search_vector ON projects USING gin(search_vector);

INSERT INTO schema_migrations (version) VALUES ('0003')
  ON CONFLICT (version) DO NOTHING;

-- ############################################################################
-- PART 5 of 5 — 0004_course_reviews.sql
-- ############################################################################
-- ============================================================================
-- 0004_course_reviews.sql
-- ============================================================================
-- Course reviews: one review per user per course (unique), public read of
-- approved reviews only. Reviews are moderated by default ('pending') and
-- become visible when an admin approves them. Idempotent.
-- ============================================================================

CREATE TABLE IF NOT EXISTS course_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (course_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_course_reviews_course ON course_reviews(course_id, status);
CREATE INDEX IF NOT EXISTS idx_course_reviews_user ON course_reviews(user_id);

ALTER TABLE course_reviews ENABLE ROW LEVEL SECURITY;

INSERT INTO schema_migrations (version) VALUES ('0004')
  ON CONFLICT (version) DO NOTHING;

-- ============================================================================
-- VERIFICATION — run these after the script reports Success.
-- They only read; nothing here changes data.
-- ============================================================================

-- 1. Which migrations have been recorded (expect 0001, 0002, 0003, 0004).
SELECT version, applied_at FROM schema_migrations ORDER BY version;

-- 2. Every table this app needs must be present (expect 19 rows).
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'achievements',
    'analytics',
    'certificates',
    'contacts',
    'course_reviews',
    'courses',
    'enrollments',
    'lesson_comments',
    'lesson_progress',
    'lessons',
    'newsletter_subscribers',
    'profiles',
    'projects',
    'schema_migrations',
    'settings',
    'site_stats',
    'skills',
    'testimonials',
    'user_xp_events'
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

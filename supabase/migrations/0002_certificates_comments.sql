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

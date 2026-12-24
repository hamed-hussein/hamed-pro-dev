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

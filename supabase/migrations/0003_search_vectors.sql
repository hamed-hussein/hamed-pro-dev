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

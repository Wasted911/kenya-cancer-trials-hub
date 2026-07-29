-- src/db/migrations/001_create_trials.sql
CREATE TABLE IF NOT EXISTS trials (
  id                      SERIAL PRIMARY KEY,
  nct_id                  TEXT UNIQUE NOT NULL,
  title                   TEXT,
  brief_summary           TEXT,
  overall_status          TEXT,
  phases                  TEXT[],
  study_type              TEXT,
  enrollment_count        INTEGER,
  enrollment_type         TEXT,
  start_date              TEXT,
  primary_completion_date TEXT,
  completion_date         TEXT,
  sponsor_name            TEXT,
  sponsor_class           TEXT,
  eligibility_criteria    TEXT,
  eligibility_sex         TEXT,
  eligibility_min_age     TEXT,
  eligibility_max_age     TEXT,
  healthy_volunteers      BOOLEAN,
  last_update_date        TEXT,
  interventions           JSONB,
  first_seen_at           TIMESTAMPTZ DEFAULT NOW(),
  last_synced_at          TIMESTAMPTZ DEFAULT NOW(),
  raw_json                JSONB,
  search_vector           TSVECTOR
);

CREATE INDEX IF NOT EXISTS idx_trials_nct_id        ON trials(nct_id);
CREATE INDEX IF NOT EXISTS idx_trials_status         ON trials(overall_status);
CREATE INDEX IF NOT EXISTS idx_trials_start_date     ON trials(start_date DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_trials_sponsor        ON trials(sponsor_name);
CREATE INDEX IF NOT EXISTS idx_trials_search_vector  ON trials USING GIN(search_vector);

CREATE OR REPLACE FUNCTION update_trial_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(NEW.sponsor_name, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(NEW.brief_summary, '')), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trials_search_vector_update ON trials;
CREATE TRIGGER trials_search_vector_update
  BEFORE INSERT OR UPDATE ON trials
  FOR EACH ROW EXECUTE FUNCTION update_trial_search_vector();

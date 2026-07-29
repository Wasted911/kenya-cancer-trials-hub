-- src/db/migrations/003_create_sponsors.sql

CREATE TABLE IF NOT EXISTS sponsors (
  id            SERIAL PRIMARY KEY,
  trial_nct_id  TEXT NOT NULL REFERENCES trials(nct_id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  class         TEXT,
  role          TEXT NOT NULL DEFAULT 'LEAD'
);

CREATE INDEX IF NOT EXISTS idx_sponsors_trial ON sponsors(trial_nct_id);
CREATE INDEX IF NOT EXISTS idx_sponsors_name  ON sponsors(name);

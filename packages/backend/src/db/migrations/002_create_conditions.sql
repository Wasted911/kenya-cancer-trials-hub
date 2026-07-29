-- src/db/migrations/002_create_conditions.sql

CREATE TABLE IF NOT EXISTS conditions (
  id            SERIAL PRIMARY KEY,
  trial_nct_id  TEXT NOT NULL REFERENCES trials(nct_id) ON DELETE CASCADE,
  condition     TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_conditions_trial   ON conditions(trial_nct_id);
CREATE INDEX IF NOT EXISTS idx_conditions_name    ON conditions(condition);

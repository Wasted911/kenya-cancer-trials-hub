-- src/db/migrations/004_create_locations.sql

CREATE TABLE IF NOT EXISTS locations (
  id            SERIAL PRIMARY KEY,
  trial_nct_id  TEXT NOT NULL REFERENCES trials(nct_id) ON DELETE CASCADE,
  facility      TEXT,
  city          TEXT,
  state         TEXT,
  country       TEXT NOT NULL DEFAULT 'Kenya',
  zip           TEXT,
  latitude      NUMERIC(9,6),
  longitude     NUMERIC(9,6),
  status        TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_locations_trial   ON locations(trial_nct_id);
CREATE INDEX IF NOT EXISTS idx_locations_city    ON locations(city);
CREATE INDEX IF NOT EXISTS idx_locations_country ON locations(country);

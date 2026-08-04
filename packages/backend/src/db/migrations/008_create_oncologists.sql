-- Migration 008: Create oncologists table
CREATE TABLE IF NOT EXISTS oncologists (
  id                  SERIAL PRIMARY KEY,
  user_id             INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  npi                 TEXT,
  specialisation      TEXT[] DEFAULT '{}',
  facility            TEXT,
  years_experience    INTEGER,
  accepting_patients  BOOLEAN DEFAULT true,
  bio                 TEXT,
  latitude            NUMERIC,
  longitude           NUMERIC,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_oncologists_user ON oncologists (user_id);

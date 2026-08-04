-- Migration 009: Create matches table
CREATE TABLE IF NOT EXISTS matches (
  id                  SERIAL PRIMARY KEY,
  patient_id          INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  oncologist_id       INTEGER REFERENCES oncologists(id),
  trial_nct_id        TEXT,
  match_type          TEXT NOT NULL CHECK (match_type IN ('ONCOLOGIST', 'TRIAL', 'PROTOCOL')),
  score               NUMERIC NOT NULL DEFAULT 0,
  rank                INTEGER NOT NULL DEFAULT 0,
  rationale           TEXT,
  status              TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'DECLINED', 'EXPIRED')),
  clinician_override  BOOLEAN DEFAULT false,
  override_reason     TEXT,
  clinician_notes     TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at         TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_matches_patient ON matches (patient_id, match_type);
CREATE INDEX IF NOT EXISTS idx_matches_oncologist ON matches (oncologist_id);
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches (status);

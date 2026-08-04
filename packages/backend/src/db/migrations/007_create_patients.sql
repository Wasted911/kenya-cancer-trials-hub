-- Migration 007: Create patients table for patient profiles
CREATE TABLE IF NOT EXISTS patients (
  id                    SERIAL PRIMARY KEY,
  user_id               INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cancer_type           TEXT,
  cancer_subtype        TEXT,
  cancer_stage          TEXT,
  biomarkers            JSONB DEFAULT '{}',
  comorbidities         TEXT[] DEFAULT '{}',
  medications           JSONB DEFAULT '[]',
  allergies             TEXT[] DEFAULT '{}',
  intake_status         TEXT DEFAULT 'DRAFT' CHECK (intake_status IN ('DRAFT', 'COMPLETE', 'ARCHIVED')),
  journey_stage         TEXT DEFAULT 'INTAKE' CHECK (journey_stage IN ('INTAKE', 'MATCHED', 'CONSULTATION', 'TREATMENT', 'RECOVERY', 'REMISSION')),
  county                TEXT,
  city                  TEXT,
  latitude              NUMERIC,
  longitude             NUMERIC,
  phone                 TEXT,
  date_of_birth         DATE,
  sex                   TEXT CHECK (sex IN ('MALE', 'FEMALE', 'OTHER')),
  intake_completed_at   TIMESTAMPTZ,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_patients_user ON patients (user_id);
CREATE INDEX IF NOT EXISTS idx_patients_cancer ON patients (cancer_type, cancer_stage);
CREATE INDEX IF NOT EXISTS idx_patients_journey ON patients (journey_stage);

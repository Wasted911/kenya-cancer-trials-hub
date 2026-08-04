-- Migration 011: Create devices table (BIND - medical device lifecycle tracker)
CREATE TABLE IF NOT EXISTS devices (
  id                  SERIAL PRIMARY KEY,
  device_name         TEXT NOT NULL,
  device_type         TEXT NOT NULL CHECK (device_type IN ('LAB_ON_CHIP', 'BIOELECTRONIC', 'DIAGNOSTIC', 'THERAPEUTIC', 'MONITORING')),
  manufacturer        TEXT,
  model_number        TEXT,
  description         TEXT,
  regulatory_status   TEXT DEFAULT 'PRE_SUBMISSION' CHECK (regulatory_status IN (
    'CONCEPT', 'DESIGN', 'PRECLINICAL', 'CLINICAL_TRIAL', 'REGULATORY_REVIEW', 'APPROVED', 'POST_MARKET', 'WITHDRAWN'
  )),
  approval_phase      TEXT,
  trial_nct_id        TEXT,
  lifecycle_stage     TEXT DEFAULT 'DEVELOPMENT',
  traceability_id     TEXT UNIQUE,
  country_of_origin   TEXT DEFAULT 'Kenya',
  metadata            JSONB DEFAULT '{}',
  created_by          INTEGER REFERENCES users(id),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS device_audit_log (
  id              SERIAL PRIMARY KEY,
  device_id       INTEGER NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  user_id         INTEGER REFERENCES users(id),
  action          TEXT NOT NULL,
  old_value       JSONB,
  new_value       JSONB,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_devices_type ON devices (device_type);
CREATE INDEX IF NOT EXISTS idx_devices_status ON devices (regulatory_status);
CREATE INDEX IF NOT EXISTS idx_devices_trial ON devices (trial_nct_id);
CREATE INDEX IF NOT EXISTS idx_device_audit ON device_audit_log (device_id, created_at DESC);

-- Migration 010: Create recovery_journal table
CREATE TABLE IF NOT EXISTS recovery_journal (
  id              SERIAL PRIMARY KEY,
  patient_id      INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  created_by      INTEGER NOT NULL REFERENCES users(id),
  entry_date      DATE NOT NULL DEFAULT CURRENT_DATE,
  symptoms        JSONB DEFAULT '[]',
  vitals          JSONB DEFAULT '{}',
  medications_taken JSONB DEFAULT '[]',
  mood            TEXT CHECK (mood IN ('GREAT', 'GOOD', 'OKAY', 'BAD', 'TERRIBLE')),
  pain_level      INTEGER CHECK (pain_level BETWEEN 0 AND 10),
  notes           TEXT,
  clinician_notes TEXT,
  is_shared       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_journal_patient ON recovery_journal (patient_id, entry_date DESC);
CREATE INDEX IF NOT EXISTS idx_journal_date ON recovery_journal (entry_date);

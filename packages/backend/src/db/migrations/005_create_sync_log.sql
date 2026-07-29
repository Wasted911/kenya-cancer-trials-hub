-- src/db/migrations/005_create_sync_log.sql

CREATE TABLE IF NOT EXISTS sync_log (
  id                SERIAL PRIMARY KEY,
  started_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at      TIMESTAMPTZ,
  status            TEXT NOT NULL DEFAULT 'RUNNING',
  pages_fetched     INTEGER DEFAULT 0,
  records_fetched   INTEGER DEFAULT 0,
  records_inserted  INTEGER DEFAULT 0,
  records_updated   INTEGER DEFAULT 0,
  records_skipped   INTEGER DEFAULT 0,
  error_count       INTEGER DEFAULT 0,
  error_details     JSONB,
  duration_ms       INTEGER
);

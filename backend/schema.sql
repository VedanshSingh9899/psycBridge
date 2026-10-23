-- psycBridge — Phase 1.5 Postgres schema (runnable subset of docs/specs/DesignER.md Sec 4)
--
-- Run:  psql -h localhost -U postgres -d psycbridge -f schema.sql
-- (create the DB first:  CREATE DATABASE psycbridge;)
--
-- Deviations from the full spec DDL (deliberate, Phase 1 clients):
-- - devices.device_uuid is TEXT, not UUID: Phase 1 clients send free-form ids
--   ("demo-dev-1", "browser-xxxx"). Migrate to UUID when OTP login lands.
-- - cases carries nickname + session_id directly (spec resolves via devices join
--   / sessions lookup). Same API shape as the old in-memory store.
-- - sessions.listener_id is TEXT (Phase 1 ids like "listener-1", no users table yet).
-- - messages.body_encrypted stores PLAINTEXT in Phase 1 (encrypt in Phase 2).
-- - listener_presence is legacy (presence now lives in Redis ZSET).
--   Queue == cases WHERE status='queued' AND risk<>'high' ORDER BY created_at
--   (high-risk leaves the queue by triage, same as the old in-memory behaviour).
-- - P2 tables (users, circles, briefs, referrals, bookings, consents, audit_log)
--   come from the full DDL in docs/specs/DesignER.md Sec 4 when needed.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS devices (
  device_uuid TEXT PRIMARY KEY,
  nickname VARCHAR(24) NOT NULL CHECK (length(btrim(nickname)) BETWEEN 1 AND 24),
  lang VARCHAR(8) NOT NULL DEFAULT 'hi' CHECK (lang IN ('hi','en')),
  gender_pref VARCHAR(16) CHECK (gender_pref IS NULL OR gender_pref IN ('any','female','male','nonbinary')),
  last_free_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anon_device_uuid TEXT NOT NULL REFERENCES devices(device_uuid) ON DELETE CASCADE,
  nickname VARCHAR(24) NOT NULL CHECK (length(btrim(nickname)) BETWEEN 1 AND 24),
  lang VARCHAR(8) NOT NULL DEFAULT 'hi' CHECK (lang IN ('hi','en')),
  gender_pref VARCHAR(16) CHECK (gender_pref IS NULL OR gender_pref IN ('any','female','male','nonbinary')),
  risk VARCHAR(8) NOT NULL DEFAULT 'low' CHECK (risk IN ('low','med','high')),
  status VARCHAR(16) NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','in_talk','post_help','owned','referring','transferred','stabilize','closed','stuck')),
  session_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_cases_status_created ON cases(status, created_at);
CREATE INDEX IF NOT EXISTS idx_cases_device ON cases(anon_device_uuid);

CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  listener_id TEXT NOT NULL,
  channel VARCHAR(16) NOT NULL DEFAULT 'chat' CHECK (channel IN ('chat','audio')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  duration_sec INT CHECK (duration_sec IS NULL OR duration_sec BETWEEN 0 AND 7200),
  helped_vote BOOLEAN
);
CREATE INDEX IF NOT EXISTS idx_sess_case ON sessions(case_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_session_per_case
  ON sessions(case_id)
  WHERE ended_at IS NULL;

-- A waiting case has no session yet, so this relationship is added after both
-- tables exist. It also prevents orphaned case.session_id values.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_cases_session'
  ) THEN
    ALTER TABLE cases
      ADD CONSTRAINT fk_cases_session
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  sender VARCHAR(16) NOT NULL CHECK (sender IN ('seeker','listener')),
  body_encrypted TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + INTERVAL '48 hours'
);
CREATE INDEX IF NOT EXISTS idx_msg_sess_created ON messages(session_id, created_at);
CREATE INDEX IF NOT EXISTS idx_msg_expiry ON messages(expires_at);

CREATE TABLE IF NOT EXISTS listener_presence (
  listener_id TEXT PRIMARY KEY,
  last_heartbeat TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION touch_updated() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS trg_cases_touch ON cases;
CREATE TRIGGER trg_cases_touch BEFORE UPDATE ON cases FOR EACH ROW EXECUTE FUNCTION touch_updated();

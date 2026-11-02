-- psycBridge — auth module bootstrap (users / roles / institutes / profiles)
--
-- Runs against the same DB as backend/schema.sql (Phase-1 talk-now tables).
-- Apply:  psql -U postgres -d psycbridge -f auth-schema.sql
-- (docker compose now mounts it as 02-auth-schema.sql for fresh installs.)
--
-- google_id + auth_provider are reserved space for the Google OAuth flow
-- (services/auth/google.auth.services.js) — filled in by step (2c) upsert.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS institutes (
  institute_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  type VARCHAR(50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS roles (
  role_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS users (
  user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institute_id UUID REFERENCES institutes(institute_id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(15),
  password_hash TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','suspended')),
  refresh_token TEXT,
  auth_provider VARCHAR(20) NOT NULL DEFAULT 'password' CHECK (auth_provider IN ('password','google')),
  google_id VARCHAR(64) UNIQUE,
  google_avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_users_institute ON users(institute_id);
CREATE INDEX IF NOT EXISTS idx_users_google ON users(google_id) WHERE google_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS user_roles (
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(role_id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS students (
  student_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
  institute_id UUID REFERENCES institutes(institute_id) ON DELETE CASCADE,
  program_id UUID,
  roll_no VARCHAR(50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS teachers (
  teacher_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
  institute_id UUID REFERENCES institutes(institute_id) ON DELETE CASCADE,
  department VARCHAR(120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blacklisted_tokens (
  token TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO roles (role_name)
VALUES ('admin'), ('teacher'), ('student')
ON CONFLICT (role_name) DO NOTHING;

INSERT INTO institutes (name, type)
VALUES ('psycBridge Demo Institute', 'demo')
ON CONFLICT DO NOTHING;

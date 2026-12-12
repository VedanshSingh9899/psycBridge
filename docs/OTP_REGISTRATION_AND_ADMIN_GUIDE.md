# psycBridge — OTP Registration, Email Verification & Admin Panel Guide

Complete setup, runbook, database management, API contract, and security reference for the decoupled **Professional Registration + Mandatory Email Verification + Admin Verification Console**.

---

## 1. Architecture Overview

The repository keeps **Frontend (`web/`)**, **Backend (`backend/`)**, and **Tests (`backend/tests/`)** strictly separated across an HTTP JSON boundary:

- **PostgreSQL 16+** ([backend/psycbridge-schema.sql](../backend/psycbridge-schema.sql)): Single canonical database storing accounts, practitioner profiles, credentials, AES-256-GCM encrypted addresses & payout UPI, document metadata, **HMAC-hashed OTP & verification link records (`otp_verifications`)**, rotated refresh sessions, clinical review decisions, and append-only `audit_events`.
- **Redis 7+**: Ephemeral rate limiting, OTP resend cooldowns, admin login lockout counters, JWT `jti` revocation deny-list, and optional BullMQ worker queue (`kyc-documents`).
- **Private KYC Document Vault**: Stored outside any static webroot in `backend/storage/kyc/vault/<name-slug>_<8-char-uuid>/` via a pluggable storage adapter (`STORAGE_PROVIDER=local` now, `s3` later without changing SQL rows).
- **Admin Console UI**: [web/app/admin/page.tsx](../web/app/admin/page.tsx) → [web/components/admin-dashboard.tsx](../web/components/admin-dashboard.tsx) using [web/lib/admin-api.ts](../web/lib/admin-api.ts) (`HttpOnly` cookie sessions + `X-CSRF-Token`).

---

## 2. Environment Setup

1. Copy [.env.example](../backend/src/config/.env.example) to `backend/src/config/.env` (gitignored).
2. Generate cryptographically random 64-character hex secrets for `JWT_SECRET`, `OTP_HMAC_SECRET`, and `PII_ENCRYPTION_KEY`:
   ```powershell
   node -e "const c=require('crypto'); console.log('JWT_SECRET=' + c.randomBytes(32).toString('hex')); console.log('OTP_HMAC_SECRET=' + c.randomBytes(32).toString('hex')); console.log('PII_ENCRYPTION_KEY=' + c.randomBytes(32).toString('hex'));"
   ```
3. Configure PostgreSQL & Redis:
   ```env
   PG_HOST=localhost
   PG_PORT=5432
   PG_USER=postgres
   PG_PASSWORD=your_postgres_password
   PG_DATABASE=psycbridge
   REDIS_URL=redis://localhost:6379
   ```
4. Configure **Email Verification / SMTP** (mandatory for live email codes & verification links):
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_AUTH=true
   SMTP_USER=your_gmail@gmail.com
   SMTP_PASS=your_16_char_gmail_app_password
   EMAIL_FROM="psycBridge" <your_gmail@gmail.com>
   API_PUBLIC_URL=http://localhost:3000
   APP_PUBLIC_URL=http://localhost:3001
   ```
   > **Dev fallback vs Production:** In `NODE_ENV=development`, blank SMTP/SMS keys fall back to `dev_console` logging (and include `devOtp` / `devVerificationUrl` only when `OTP_DEV_ECHO=true`). In `NODE_ENV=production`, `OTP_DEV_ECHO` is ignored and unconfigured providers fail closed with `503 OTP_PROVIDER_NOT_CONFIGURED`.
5. *(Optional)* Configure **SMS OTP** (`SMS_PROVIDER=msg91` or `twilio` + corresponding provider keys).
6. Configure **CORS** to include your frontend origin:
   ```env
   CORS_ALLOWED_ORIGINS=http://localhost:3001,http://localhost:3000
   ```

---

## 3. Database Setup & Management

### Create database and apply schema
```powershell
psql -U postgres -c "CREATE DATABASE psycbridge;"
psql -U postgres -d psycbridge -f backend/psycbridge-schema.sql
```

### Seed your first Admin account
Admin self-registration is intentionally disabled. Create a `super_admin` or `clinical_reviewer` from the CLI (password must be at least 12 characters, hashed with `bcryptjs` 12 rounds):

```powershell
cd backend
npm run create-admin -- --email admin@psycbridge.in --password "ChangeThisStrongPass#2026" --role super_admin
```

### Useful database management queries
```sql
-- Check registered practitioners & mandatory email verification status
SELECT a.email, a.phone_e164, a.email_verified_at IS NOT NULL AS email_ok,
       p.full_legal_name, p.provisional_code, p.verification_stage, a.status
FROM accounts a
JOIN practitioner_profiles p ON p.account_id = a.id
ORDER BY a.created_at DESC;

-- Inspect recent OTP verifications (only masked targets & HMAC hashes are stored)
SELECT channel, purpose, target_masked, status, attempts, max_attempts, created_at, verified_at
FROM otp_verifications
ORDER BY created_at DESC
LIMIT 20;

-- Inspect immutable security & admin decision audit log
SELECT actor_role, action, target_type, reason, created_at
FROM audit_events
ORDER BY created_at DESC
LIMIT 30;
```

### Backup & schema reset (dev only)
```powershell
# Backup
pg_dump -U postgres -d psycbridge -F c -f psycbridge_backup.dump

# Clean local dev reset
psql -U postgres -c "DROP DATABASE IF EXISTS psycbridge;"
psql -U postgres -c "CREATE DATABASE psycbridge;"
psql -U postgres -d psycbridge -f backend/psycbridge-schema.sql
```

---

## 4. Running the Application & Tests

### Backend API (`http://localhost:3000`)
```powershell
cd backend
npm install
npm start
```
*(Optional: if you set `KYC_WORKER_MODE=queue` in `.env`, also run `npm run worker` in a second terminal to process KYC uploads asynchronously via BullMQ.)*

### Frontend & Admin Panel (`http://localhost:3001`)
```powershell
cd web
pnpm install   # or npm install
pnpm dev --port 3001
```
- Practitioner Registration Portal: `http://localhost:3001/professional/register`
- Admin Verification Console: `http://localhost:3001/admin`

### Automated Backend Tests (Isolated — No Live DB/Redis Required)
```powershell
cd backend
npm test
```
Runs both suites:
- [backend/tests/professionals.registration.test.js](../backend/tests/professionals.registration.test.js) (13 tests)
- [backend/tests/admin.registrations.test.js](../backend/tests/admin.registrations.test.js) (7 tests)

---

## 5. API Reference

### Practitioner Registration & OTP (`/api/v1/professionals`)

| Method & Endpoint | Auth | Description |
| --- | --- | --- |
| `POST /register/personal` | Public / Onboarding | Create or resume draft using **email, phone, or both**; sets `HttpOnly` onboarding + CSRF cookies |
| `GET /register/draft` | Onboarding / Session | Read saved draft, verification status, and uploaded documents |
| `POST /otp/send` | Onboarding / Session + CSRF | Send 6-digit OTP (`channel: "email"` also sends a single-use verification link; can attach `email`/`phone` if omitted in Step 1) |
| `POST /otp/verify` | Onboarding / Session + CSRF | Verify 6-digit OTP against HMAC stored in `otp_verifications` |
| `GET /verify-email?token=...` | Public (single-use token) | Confirm mandatory email verification via link (HTML confirmation page or JSON with `format=json`) |
| `POST /verify-email` | Public (single-use token) | JSON variant (`{ "token": "..." }`) for SPA/API clients |
| `POST /verify-license-precheck` | Onboarding / Session + CSRF | Validate NMC/RCI/NCAHP format and cross-account uniqueness |
| `POST /documents/upload` | Onboarding / Session + CSRF | Multipart (`docKind`, `file`) staged → magic-byte verified → renamed & moved into practitioner vault folder |
| `DELETE /documents/:docId` | Onboarding / Session + CSRF | Soft-delete record and unlink stored file |
| `GET /documents/:docId/download` | Onboarding / Session | Authenticated download (`404` anti-IDOR for non-owners) |
| `POST /register/submit` | Onboarding / Session + CSRF | Atomic submit — **requires verified email** + required KYC docs; issues `PB-PROV-XXXXXX` Temporary Login ID & session tokens |
| `POST /login/send-otp` | Public | Start OTP login via `PB-PROV-XXXXXX`, email, or mobile |
| `POST /login/verify-otp` | Public | Verify login OTP and issue rotated access/refresh tokens |
| `POST /refresh` | Public (refresh token) | Rotate refresh token (revokes entire token family on replay) |
| `POST /logout` | Session + CSRF | Revoke JWT `jti` and DB session(s), clear cookies |
| `GET /me` | Session | Practitioner profile with masked PII |
| `GET /application/status` | Onboarding / Session | Verification stage, `missingRequiredDocs`, review timeline |
| `DELETE /application` | Onboarding / Session + CSRF | DPDP right-to-erasure withdrawal: deletes local vault folder, revokes tokens, deactivates account |

### Admin Verification Panel (`/api/v1/admin`)

| Method & Endpoint | Auth | Description |
| --- | --- | --- |
| `POST /login` | Public | Admin login (`clinical_reviewer` / `super_admin`) with `bcryptjs` + 5-failure lockout; sets `pb_admin_*` cookies |
| `POST /refresh` | Public (admin refresh) | Rotate admin refresh token with replay family revocation |
| `POST /logout` | Admin + CSRF | Revoke admin session and clear `pb_admin_*` cookies |
| `GET /me` | Admin | Authenticated admin profile |
| `GET /registrations` | Admin | Paginated list + KPI counts; filters: `stage`, `emailVerified`, `statutoryGroup`, `q`, `page`, `limit` |
| `GET /registrations/:accountId` | Admin | Full applicant dossier: verification flags, safe OTP log (no hashes), decrypted addresses (audit-logged), credentials, documents, reviews |
| `GET /documents/:docId/download` | Admin | Authenticated file stream (`X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; sandbox`), supports `?disposition=inline\|attachment` |
| `PATCH /documents/:docId/review` | Admin + CSRF | Mark a single KYC document `approved` or `rejected` (with `rejectionNote`) |
| `POST /registrations/:accountId/decision` | Admin + CSRF | `approve` (blocked unless email verified & required docs stored), `decline` (requires reason, suspends account & revokes sessions), `request_changes`, or `in_review` |

---

## 6. Security Controls Summary

- **Brute-Force Protection:** Per-IP scoped rate limiters, 30 s OTP resend cooldown, hourly send cap, 5-attempt OTP lockout persisted in `otp_verifications`, and 5-failure 15-minute admin login lockout with constant-time bcrypt dummy check.
- **Encryption at Rest & in Transit:**
  - In transit: HTTPS/TLS (with `Strict-Transport-Security` + `Secure` cookies enforced when `NODE_ENV=production`) and TLS SMTP (`port 465`).
  - At rest: OTPs stored only as `HMAC-SHA256` digests, verification links & refresh tokens stored only as `SHA-256` hashes, admin passwords hashed with `bcryptjs` (12 rounds), and residential KYC addresses + payout UPI sealed with authenticated **AES-256-GCM** (`v1:<iv>:<tag>:<ciphertext>`).
- **Injection, XSS & CSRF Prevention:** 100% parameterized PostgreSQL queries (`$1..$n`), strict input allowlists, HTML-escaped email templates & confirmation pages, `Content-Security-Policy: default-src 'none'; sandbox` on served documents, `HttpOnly; SameSite=Strict` cookies, and timing-safe double-submit `X-CSRF-Token` validation.
- **Document Folder Isolation:** Files are never served statically, validated by true binary magic bytes (`%PDF`, JPEG, PNG), assigned server-generated names inside `vault/<name-slug>_<short-uuid>/`, and protected by canonical `safeJoin` path-traversal checks and `404` anti-IDOR lookups.

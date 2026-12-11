# psycBridge — Decoupled Backend Architecture, Redis Map & Complete Function Catalog

> **Companion SQL DDL:** [`backend/psycbridge-schema.sql`](../backend/psycbridge-schema.sql) (built 100% from scratch for `psycBridge`).  
> **Security Baseline:** Hardened against `vibesec-skill` (anti-IDOR UUIDv4, HS256 JWT pinning, hashed refresh-token rotation, HMAC-hashed OTPs, magic-byte KYC upload checks, parameterized SQL, strict CORS/CSRF, DPDP Act 2023 & MHCA 2017 compliance).

---

## 1. Strict 3-System Separation (`Frontend` · `Backend` · `Testing`)

Even when open in one workspace tab during development, **Frontend**, **Backend**, and **Testing** are treated as **three completely independent systems**:

| System | Responsibility & Boundary | Never Allowed Across Boundary |
| :--- | :--- | :--- |
| **1. Backend (`backend/`)** | Standalone HTTP JSON API (`/api/v1/*`) + Background Worker process (`BullMQ` / TCP worker). Owns PostgreSQL truth, Redis live state, KMS document storage, encryption keys, and statutory business rules. | Zero imports from `web/` or `frontend/`. Never trusts client flags (`isVerified`, `role`, `fee`). Never serves raw KYC uploads from static folders. |
| **2. Frontend (`web/`)** | Stateless UI client consuming `/api/v1/*` via `HttpOnly; Secure; SameSite=Strict` cookies + `X-CSRF-Token` header. | Never holds DB credentials, JWT secrets, raw KMS bucket URLs, or unmasked PII of other users. |
| **3. Testing (`tests/` or separate QA repo)** | Black-box HTTP contract suite + isolated DB/Redis integration runner using a dedicated test database (`DATABASE_URL_TEST`) and Redis DB index (`REDIS_TEST_DB=15`). | Production service code must **not** scatter `if (NODE_ENV === 'test') return` bypasses inside auth/security logic; inject dependencies via `createApp({ db, redis, mailer, sms, storage })` instead. |

---

## 2. Database & Redis Architecture Overview

### A. PostgreSQL 16+ Tables (`backend/psycbridge-schema.sql` — 19 Tables)
1. **Identity & Audit:** `accounts`, `auth_sessions`, `audit_events`
2. **Anonymous & Claimed Seekers:** `seeker_devices`, `seeker_profiles`
3. **Supervised Peer Listeners:** `listener_profiles`
4. **Practitioner Onboarding & KYC:** `practitioner_profiles`, `practitioner_credentials`, `practitioner_addresses`, `practitioner_documents`, `practitioner_consents`, `verification_reviews`
5. **Live Talk-Now & Encrypted Chat:** `support_cases`, `talk_sessions`, `session_messages`, `safety_reports`
6. **Clinical Notes & Handoff Briefs:** `clinician_case_notes`, `care_briefs`
7. **Care Graph & Zero-Commission Bookings:** `practitioner_circles` (trigger-capped at 10), `case_referrals` (`accept_case_referral_atomic` PL/pgSQL function, max 3 hops), `practitioner_availability_slots`, `consultation_bookings`

### B. Redis 7+ Ephemeral Key Schema
| Redis Key Pattern | Type | TTL | Purpose |
| :--- | :--- | :--- | :--- |
| `pb:rl:ip:{ip}:{route}` | `STRING` (counter) | `60s` | Per-route IP rate limiting |
| `pb:rl:otp:{target_sha256}` | `STRING` (counter) | `3600s` | Max 5 OTP dispatches per phone/email per hour |
| `pb:otp:{purpose}:{target_sha256}` | `HASH` (`hmac`, `attempts`, `meta`) | `600s` | HMAC-SHA256 hashed 6-digit OTP; auto-deletes after 5 failed attempts |
| `pb:jwt:deny:{jti}` | `STRING` | Remaining `exp` | Fast access-token revocation cache on logout/suspension |
| `pb:oauth:state:{state}` | `STRING` | `300s` | Google OAuth CSRF state nonce |
| `pb:free:device:{device_fp_sha256}` | `STRING` | `86400s` (24h) | `SET NX EX` guard enforcing 1 free Talk-Now session per 24h |
| `pb:presence:responders` | `ZSET` (`account_id` → epoch ms) | Pruned `>90s` | Live online listeners & Talk-Now practitioners |
| `pb:queue:talk-now` | `ZSET` (`case_id` → priority score) | Live | Priority-scored waiting queue (medium risk / >15m wait boosted) |

---

## 3. Audit of Current `backend/src/`: Keep vs. Purge vs. Security Fixes

### Keep (Reusable Core Infrastructure)
- `src/core/pgManager.js`, `src/core/redisManager.js`, `src/core/health.js`, `src/core/retry.js` — Connection lifecycle & health snapshots.
- `src/core/socket/*` & `src/worker/*` — Worker supervision & IPC skeleton.
- `src/services/email/transporter.js` & `mailer.services.js` — SMTP email delivery.
- `src/utils/logger.js`, `src/utils/response.js` — Structured logging & response envelopes.

### Purge (Leftover EdTech / College ERP Boilerplate — Delete Before Phase 2)
- `src/routes/student.routes.js` & `src/routes/teacher.routes.js`
- `src/services/student/*` (`Exams.js`, `home.js`, `personalGoal.js`, `personlaGrowth.js`, `profile.js`, `student.js`)
- `src/services/teacher/teacher.js`
- `src/storage.example/assignments/ass1.pdf`
- `backend/auth-schema.sql` & `backend/schema.sql` (superseded by `backend/psycbridge-schema.sql`)
- All `institute_id`, `students`, `teachers`, and `requireSameInstitute` references inside `auth.services.js`, `otp.services.js`, and `auth.middleware.js`.

### Critical VibeSec Security Fixes Required in Existing Files
1. **`src/utils/jwt.js`:** Pass `{ algorithms: ['HS256'] }` explicitly to `jwt.verify()`, include `jti: crypto.randomUUID()` on every access token, rotate hashed refresh tokens in `auth_sessions`, and **fail closed (`503` / `401`)** instead of returning `false` when checking token revocation.
2. **`src/services/auth/otp.services.js`:** Stop storing plaintext `otp` in Redis; store `HMAC-SHA256(OTP_SECRET, otp)`, compare with `crypto.timingSafeEqual`, and delete key after `attempts >= 5`.
3. **`src/app.js`:** Remove the debug `POST /` body-echo endpoint, cap JSON payloads (`express.json({ limit: '64kb' })`), configure strict `cors({ origin: ALLOWLIST, credentials: true })`, add security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Strict-Transport-Security`, `Referrer-Policy`, `CSP`), and mount all `/api/v1/*` module routers.
4. **`src/services/modules/talk-now/*` & `session/*`:** Convert from broken CommonJS (`require("../../common/db")`) to ESM (`import`), wire to `psycbridge-schema.sql` tables, and encrypt `session_messages` with AES-256-GCM.

---

## 4. Complete Catalog of Required & Missing Backend Functions

Status Legend:
- **`[MISSING]`** — Not implemented yet; needs to be built against `psycbridge-schema.sql`.
- **`[REFACTOR]`** — Partial/legacy code exists in `backend/src/` (tied to old EdTech schema or CommonJS) and must be rewritten.
- **`[EXISTS]`** — Working infrastructure function ready to keep.

---

### Module 1 — Core Security, Auth & Session Lifecycle (11 Functions)
| # | Function Name | Status | HTTP Endpoint / Trigger | Purpose & Security Rule |
| :- | :--- | :--- | :--- | :--- |
| 1 | `createApp(deps)` | `[REFACTOR]` | App bootstrap (`src/app.js`) | Dependency-injected Express factory so `testing` can pass isolated DB/Redis/mocks without `NODE_ENV === 'test'` hacks. |
| 2 | `securityHeadersMiddleware` | `[MISSING]` | Global middleware | Sets HSTS, CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Cache-Control: no-store`. |
| 3 | `csrfProtectionMiddleware` | `[MISSING]` | State-changing routes | Double-submit / session-bound `X-CSRF-Token` + `Origin` allowlist validation for cookie-authenticated mutations. |
| 4 | `scopedRateLimiter(policy)` | `[REFACTOR]` | Per-route middleware | Redis sliding/fixed-window limiter supporting IP + target (`phone`/`email`/`device`), failing closed on auth/OTP routes. |
| 5 | `sendVerificationOtp({ channel, target, purpose })` | `[REFACTOR]` | `POST /api/v1/auth/otp/send` | CSPRNG 6-digit OTP → HMAC-SHA256 in Redis (`pb:otp:*`), max 5 sends/hr, dispatches SMS/WhatsApp or Email. |
| 6 | `verifyOtpCode({ channel, target, purpose, code })` | `[REFACTOR]` | `POST /api/v1/auth/otp/verify` | Constant-time HMAC check, max 5 attempts, stamps `phone_verified_at` / `email_verified_at`, returns signed onboarding/login token. |
| 7 | `loginWithOtpOrPassword(credentials)` | `[REFACTOR]` | `POST /api/v1/auth/login` | Supports Practitioner/Listener mobile OTP login and Coordinator/Practitioner email+password login; creates `auth_sessions` row + `HttpOnly` cookies. |
| 8 | `rotateRefreshToken(rawRefreshToken)` | `[REFACTOR]` | `POST /api/v1/auth/refresh` | Hashes token, verifies `auth_sessions` row is unrevoked, rotates token in same `token_family_id` (revokes entire family if reuse detected!). |
| 9 | `logoutSession({ sessionId, accessJti, allDevices })` | `[REFACTOR]` | `POST /api/v1/auth/logout` | Marks `auth_sessions.revoked_at = now()` and writes `pb:jwt:deny:{jti}` in Redis. |
| 10 | `getAuthenticatedActor(accountId)` | `[REFACTOR]` | `GET /api/v1/auth/me` | Returns sanitized account + role + provisional/verification stage without sensitive hashes. |
| 11 | `googleOAuthStart` / `googleOAuthCallback` | `[MISSING]` | `GET /api/v1/auth/google(/callback)` | Currently 501 stubbed in `google.auth.services.js`; needs Redis state nonce + Google `id_token` verification + `accounts` upsert. |

---

### Module 2 — Practitioner Multi-Step Registration & KYC Upload (7 Functions)
*(Maps 1-to-1 to the `TODO: [BACKEND API]` placeholders in `web/lib/professional-registration-api.ts`)*

| # | Function Name | Status | HTTP Endpoint | Purpose & DB / Storage Action |
| :- | :--- | :--- | :--- | :--- |
| 12 | `upsertPersonalDraft(payload)` | `[MISSING]` | `POST /api/v1/professionals/register/personal` | Validates age 18–85, E.164 `+91` phone & unique email; creates/updates `accounts` (`status='pending'`) + `practitioner_profiles` (`verification_stage='draft'`). |
| 13 | `sendPractitionerOtp({ channel, target })` | `[MISSING]` | `POST /api/v1/professionals/otp/send` | Wrapper over `sendVerificationOtp` scoped to practitioner onboarding (`phone` mandatory, `email` optional). |
| 14 | `verifyPractitionerOtp({ channel, target, code })` | `[MISSING]` | `POST /api/v1/professionals/otp/verify` | Marks `phone_verified_at` / `email_verified_at` on `accounts` and issues short-lived onboarding session cookie. |
| 15 | `precheckStatutoryLicense(params)` | `[MISSING]` | `POST /api/v1/professionals/verify-license-precheck` | Checks `uq_practitioner_statutory_license` uniqueness in `practitioner_credentials`, validates RCI CRR / SMC format, and queues PSV lookup job. |
| 16 | `createKycUploadSlot({ practitionerId, docKind, mime, size })` | `[MISSING]` | `POST /api/v1/professionals/documents/presign` | Enforces 5 MB / 2 MB limits, generates UUID storage key in India KMS bucket (`ap-south-1`), returns presigned upload URL (or processes multipart stream). |
| 17 | `confirmAndVerifyKycDocument({ practitionerId, docId })` | `[MISSING]` | `POST /api/v1/professionals/documents/confirm` | Reads file header magic bytes (`%PDF`, `FF D8 FF`, `89 50 4E 47`), computes `sha256_checksum`, and records row in `practitioner_documents`. |
| 18 | `submitPractitionerApplication(accountId, payload)` | `[MISSING]` | `POST /api/v1/professionals/register/submit` | Single PG transaction: validates conditional NMC/RCI/Intern rules, encrypts residential KYC address & UPI ID, records `practitioner_consents`, generates `PB-APP-YYYY-XXXX` & `#PB-PROV-XXXX`, sets `accounts.status='provisional'`, and enqueues `verification_reviews` (`decision='queued'`). |

---

### Module 3 — Clinical Quality Board & Credential Verification Admin (6 Functions)
| # | Function Name | Status | HTTP Endpoint | Purpose |
| :- | :--- | :--- | :--- | :--- |
| 19 | `listPendingApplications(filters)` | `[MISSING]` | `GET /api/v1/admin/verifications` | Lists submitted `#PB-PROV-*` applications sorted by submission age & statutory group (`NMC`, `RCI`, `NCAHP_OR_ALLIED`, `STUDENT_SUPERVISED`). |
| 20 | `getApplicationAuditDetail(practitionerId)` | `[MISSING]` | `GET /api/v1/admin/verifications/:id` | Returns full credential data + generates short-lived (`120s`) signed view URLs (`Content-Disposition: attachment`, `nosniff`) for KYC documents; logs `audit_events`. |
| 21 | `recordPsvRegistryResult(practitionerId, result)` | `[MISSING]` | `POST /api/v1/admin/verifications/:id/psv` | Records NMC IMR / RCI CRR / University match or mismatch in `practitioner_credentials.psv_status`. |
| 22 | `decidePractitionerVerification(practitionerId, decision)` | `[MISSING]` | `POST /api/v1/admin/verifications/:id/decide` | Approves (`verification_stage='verified'`, `accounts.status='active'`, `is_publicly_listed=true`), requests edits, or rejects; notifies practitioner via SMS/Email. |
| 23 | `suspendOrRevokePractitioner(practitionerId, reason)` | `[MISSING]` | `POST /api/v1/admin/practitioners/:id/suspend` | Immediately sets `accounts.status='suspended'`, unlists public profile, revokes all `auth_sessions`, and logs `audit_events`. |
| 24 | `getPublicPractitionerDirectory(filters)` | `[MISSING]` | `GET /api/v1/practitioners` | Public seeker directory returning **only** `verification_stage='verified'` profiles (never returns phone, email, residential KYC address, or document keys!). |

---

### Module 4 — Seeker Zero-Friction "Talk Now", Triage & Post-Help Claim (6 Functions)
| # | Function Name | Status | HTTP Endpoint | Purpose |
| :- | :--- | :--- | :--- | :--- |
| 25 | `joinTalkNowQueue({ deviceToken, alias, lang, genderPref })` | `[REFACTOR]` | `POST /api/v1/talk-now/join` | Hashes device token (`SHA-256`), checks 24h free guard (`pb:free:device:*`), upserts `seeker_devices`, creates `support_cases` (`status='queued'`), pushes to `pb:queue:talk-now`. |
| 26 | `submitSafetyTriage({ caseId, deviceToken, unsafeSelf })` | `[REFACTOR]` | `POST /api/v1/talk-now/triage` | Verifies device owns `caseId` (anti-IDOR!); if `'yes'`, sets `risk_level='critical_sos'`, `status='sos_routed'`, removes from normal queue, creates `safety_reports`, and returns 24×7 Tele-MANAS (`14416`) helplines. |
| 27 | `getTalkNowCaseStatus({ caseId, deviceToken })` | `[REFACTOR]` | `GET /api/v1/talk-now/status` | Ownership-checked poll returning live queue position, online responder count, ETA, and `active_session_id` once matched. |
| 28 | `leaveTalkNowQueue({ caseId, deviceToken })` | `[MISSING]` | `POST /api/v1/talk-now/leave` | Removes waiting case from `pb:queue:talk-now`, closes case cleanly, and releases unused 24h free-slot lock if never matched. |
| 29 | `claimSeekerAccountPostHelp({ deviceToken, caseId, phoneOrEmail, otp })` | `[MISSING]` | `POST /api/v1/seekers/claim` | Post-session optional claim: creates `accounts` (`role='seeker'`) + `seeker_profiles` and links `seeker_devices.claimed_account_id` + past `support_cases`. |
| 30 | `wipeSeekerTrace({ deviceToken, accountId })` | `[MISSING]` | `DELETE /api/v1/seekers/trace` | 1-tap privacy wipe (DPDP right to erasure): purges `session_messages`, unlinks device fingerprint, and deactivates seeker profile. |

---

### Module 5 — Live Responder Desk, Presence, Sessions & Encrypted Chat (8 Functions)
| # | Function Name | Status | HTTP Endpoint | Purpose |
| :- | :--- | :--- | :--- | :--- |
| 31 | `responderHeartbeat({ accountId, availabilityMode })` | `[REFACTOR]` | `POST /api/v1/desk/availability` | Auth-guarded (`listener` or `verified practitioner`; blocks `provisional` practitioners from live walk-in pool!). Updates ZSET `pb:presence:responders`. |
| 32 | `getResponderPriorityQueue(accountId)` | `[REFACTOR]` | `GET /api/v1/desk/queue` | Returns anonymized waiting cases sorted by priority (stuck >15m, medium risk, language match, oldest). |
| 33 | `acceptNextOrSpecificCase({ responderId, caseId })` | `[REFACTOR]` | `POST /api/v1/talk-now/accept` | `SELECT ... FOR UPDATE SKIP LOCKED` on `support_cases`, blocks `critical_sos` cases, inserts `talk_sessions`, sets `owner_responder_id`, removes from Redis queue. |
| 34 | `postEncryptedSessionMessage({ sessionId, actor, body })` | `[REFACTOR]` | `POST /api/v1/sessions/:id/messages` | Verifies caller is either the owning seeker or assigned responder (anti-IDOR), encrypts `body` with AES-256-GCM (`ciphertext_b64`, `iv_b64`, `auth_tag_b64`), sets `expires_at = now() + 48h`. |
| 35 | `listDecryptedSessionMessages({ sessionId, actor })` | `[REFACTOR]` | `GET /api/v1/sessions/:id/messages` | Verifies participant ownership, fetches non-expired rows (`expires_at > now()`), decrypts in memory, returns timeline. |
| 36 | `pingSessionSupervisor({ sessionId, responderId, reason })` | `[MISSING]` | `POST /api/v1/sessions/:id/ping-supervisor` | Stamps `supervisor_pinged_at`, creates high-priority `safety_reports` row, and alerts online coordinator/clinical supervisor. |
| 37 | `reportSessionAbuse({ sessionId, responderId, summary })` | `[MISSING]` | `POST /api/v1/sessions/:id/report` | Logs `safety_reports` (`report_kind='spam_abuse'`) and optionally blocks repeat abusive `seeker_devices`. |
| 38 | `endTalkSession({ sessionId, actor, helpedVote })` | `[REFACTOR]` | `POST /api/v1/sessions/:id/end` | Computes `duration_sec`, records seeker 👍/👎 `seeker_helped_vote`, transitions case to `post_help` / `owned`, increments responder stats. |

---

### Module 6 — Coordinator Console, Private SOAP Notes & Care Briefs (7 Functions)
| # | Function Name | Status | HTTP Endpoint | Purpose |
| :- | :--- | :--- | :--- | :--- |
| 39 | `getCoordinatorOverview()` | `[REFACTOR]` | `GET /api/v1/coordinator/overview` | Role-guarded (`coordinator` / `super_admin`): live online responders, queue length, oldest wait, stuck cases (>15m), open safety reports — **zero chat bodies**. |
| 40 | `warmAssignStuckCase({ coordinatorId, caseId, targetResponderId, reason })` | `[MISSING]` | `POST /api/v1/coordinator/cases/:id/warm-assign` | Assigns stuck case to an available clinician and writes mandatory `audit_events` row with `reason`. |
| 41 | `savePrivateClinicianNote({ authorId, caseId, sessionId, plaintext })` | `[MISSING]` | `POST /api/v1/notes` | AES-256-GCM encrypts private SOAP/session note into `clinician_case_notes` (strictly scoped to `author_account_id`). |
| 42 | `listOwnClinicianNotes({ authorId, caseId })` | `[MISSING]` | `GET /api/v1/notes?case_id=...` | Data-layer query enforces `WHERE author_account_id = $1` (returns `404` if accessed by anyone else, including admins!). |
| 43 | `createDraftCareBrief({ authorId, caseId, summary, scores })` | `[MISSING]` | `POST /api/v1/briefs` | Creates encrypted 5-line `care_briefs` (`seeker_consent_granted = false`, `max_reads = 5`, `expires_at = +7d`). |
| 44 | `grantSeekerBriefConsent({ briefId, seekerActor })` | `[MISSING]` | `POST /api/v1/briefs/:id/consent` | Seeker 1-tap approval flipping `seeker_consent_granted = true` before any peer doctor can read the brief. |
| 45 | `readConsentedCareBrief({ briefId, readerPractitionerId })` | `[MISSING]` | `GET /api/v1/briefs/:id` | Verifies reader is case owner or active referral recipient, checks `seeker_consent_granted`, increments `read_count`, auto-burns when `read_count >= max_reads`, and logs `audit_events`. |

---

### Module 7 — Care Graph (Trusted Circles & Max-3-Hop Referrals) & Bookings (8 Functions)
| # | Function Name | Status | HTTP Endpoint | Purpose |
| :- | :--- | :--- | :--- | :--- |
| 46 | `managePractitionerCircle({ ownerId, peerId, action })` | `[MISSING]` | `POST / DELETE /api/v1/circles` | Adds/removes verified peer in `practitioner_circles` (DB trigger enforces max 10 peers). |
| 47 | `listPractitionerCircle(ownerId)` | `[MISSING]` | `GET /api/v1/circles` | Returns peer availability, languages, focus areas, and fee for warm referrals. |
| 48 | `createCaseReferral({ fromId, toId, caseId, briefId, maskedPreview })` | `[MISSING]` | `POST /api/v1/referrals` | Enforces `< 3` pending referrals per case and `referral_hop_count < 3`; sends masked preview only (no seeker PII). |
| 49 | `listInboundReferrals(practitionerId)` | `[MISSING]` | `GET /api/v1/referrals/inbound` | Shows masked case previews awaiting `Yes` / `No` / `Suggest Peer C`. |
| 50 | `respondToCaseReferral({ referralId, practitionerId, decision, suggestedPeerId })` | `[MISSING]` | `POST /api/v1/referrals/:id/respond` | On `'accepted'`, calls SQL `accept_case_referral_atomic()` to transfer ownership & cancel sibling pending referrals atomically. |
| 51 | `upsertAvailabilitySlots(practitionerId, slots)` | `[MISSING]` | `PUT /api/v1/practitioners/me/availability` | Configures weekly recurring or date-specific working hours (unlocked in Provisional Setup Mode!). |
| 52 | `createFollowupBooking(bookingPayload)` | `[MISSING]` | `POST /api/v1/bookings` | Books 45-min slot with `verified` practitioner (`payment_mode='direct_upi_zero_comm'` or `'pro_bono'`), preventing double-booking overlap. |
| 53 | `listPractitionerBookings(practitionerId, range)` | `[MISSING]` | `GET /api/v1/bookings` | Lists upcoming/past appointments for Clinician Workspace (`/professional/dashboard`). |

---

### Module 8 — Background Scheduled Workers (`src/worker/`) (5 Jobs)
| # | Worker Job Name | Status | Schedule | Purpose |
| :- | :--- | :--- | :--- | :--- |
| 54 | `burnExpiredMessagesAndBriefsJob` | `[MISSING]` | Every 15 min | Deletes `session_messages WHERE expires_at <= now()` (48h rule) and burns `care_briefs WHERE expires_at <= now()`. |
| 55 | `pruneStaleResponderPresenceJob` | `[MISSING]` | Every 30 sec | Removes responders from `pb:presence:responders` whose last heartbeat is `> 90s` old. |
| 56 | `enforceHardSessionTimeoutsJob` | `[MISSING]` | Every 30 sec | Auto-closes free Talk-Now `talk_sessions` exceeding `hard_close_at_sec` (10 min) so slots aren't orphaned. |
| 57 | `expireStaleReferralsAndFlagStuckCasesJob` | `[MISSING]` | Every 5 min | Marks `case_referrals` past 24h as `'expired'` and flags `support_cases` waiting `> 15m` for coordinator attention. |
| 58 | `checkPractitionerLicenseExpiryJob` | `[MISSING]` | Daily 02:00 IST | Alerts RCI/NCAHP practitioners 60/30/7 days before `license_expires_on` and transitions expired accounts to `verification_stage='expired_license'` (`is_publicly_listed=false`). |

---

## 5. Recommended Build Order (Lowest Friction, Cleanest Testing)

1. **Step A — Clean & Foundation:** Delete legacy EdTech files (`student`/`teacher`/`institutes`), apply `backend/psycbridge-schema.sql`, and harden `jwt.js`, `otp.services.js`, `rateLimiter.js`, and `app.js` (`createApp` factory + security headers + CORS).
2. **Step B — Practitioner Registration & Admin Verification (Modules 2 & 3):** Implement functions `#12–#24` so `/professional/register`, `/professional/login`, and `/professional/dashboard` move from `localStorage` mocks to live PostgreSQL + Redis.
3. **Step C — Live Talk-Now, Desk & Coordinator Migration (Modules 4 & 5 + `#39–#40`):** Port `talk-now` and `session` modules to ESM + AES-256-GCM encrypted `session_messages` + background sweepers (`#54–#56`).
4. **Step D — SOAP Notes, Consent Briefs, Circles, Referrals & Bookings (Modules 6 & 7).**

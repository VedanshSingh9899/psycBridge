# Professional Registration & Verification — Field Specification & Implementation Status

> **Scope:** Compiled from Indian statutory frameworks (**NMC**, **RCI Act 1992**, **NCAHP Act 2021**, **Telemedicine Practice Guidelines**, **MHCA 2017**, **DPDP Act 2023**), digital health platforms (**Practo**, **Amaha**, **YourDOST**, **MindPeers**, **Tele-MANAS**, **BetterHelp**, **Talkspace**), and `step1_design/02_DESIGNS/01_AUTH_AND_ONBOARDING_FLOWS.md`.

---

## 1. Regulatory & Platform Research Summary

| Practitioner Category | Statutory Regulator (India) | License Mandatory at Signup? | Primary Source Verification (PSV) Source |
| :--- | :--- | :--- | :--- |
| **Psychiatrist** (MBBS + MD / DNB / DPM) | **NMC** / State Medical Council (SMC) | **Yes (Mandatory)** | Indian Medical Register (`nmc.org.in` IMR/NMR) + State Medical Council portal (Registration No. + SMC + Year) |
| **Clinical / Rehabilitation Psychologist** | **RCI** (Rehabilitation Council of India) | **Yes (Mandatory)** | Central Rehabilitation Register (`rehabcouncil.nic.in` CRR No. + active 7-year renewal check) |
| **Counselling / Applied Psychologist & Allied Therapist** | **NCAHP** + State Allied & Healthcare Councils | **Optional during rollout** (Mandatory Academic Check) | `ncahp.abdm.gov.in` UID (where active) + UGC-accredited regular full-time PG degree verification |
| **Student / Supervised Clinical Intern** | University + Licensed Clinical Supervisor | **Exempt** (Supervisor ID Mandatory) | College bonafide / marksheet + Supervisor's RCI CRR / NMC Reg No. / Faculty verification |

---

## 2. Compiled Field Matrix: What We Ask (Required) vs. What Is Optional

### Step 1 — Personal & Identity Details
| Field | Requirement | Validation / Rule | Reason |
| :--- | :--- | :--- | :--- |
| Full Legal Name | **Required** | Letters/spaces/dots, ≥ 3 chars | Must match degree & statutory council register for PSV |
| Date of Birth | **Required** | Age 18–85 years | Legal adulthood & practitioner identity check |
| Gender | **Required** | `Female` / `Male` / `Non-binary / Other` / `Prefer not to say` | Common seeker matching filter |
| State / UT | **Required** | 36 Indian States & UTs | Regional tele-health jurisdiction & council routing |
| City / Base Location | **Required** | ≥ 2 chars | Regional discovery & public city badge |
| Work / Primary Email | **Required** | Valid email syntax | Audit notices, compliance alerts & account recovery |
| Mobile Number (`+91`) | **Required** | 10 digits starting `6–9` | Primary OTP login & crisis escalation contact (never shown to seekers) |
| Public Display Alias | **Optional** | Free text (e.g. `Dr. Maya` / `CalmWillow`) | Protects clinician privacy in anonymous free 8–10 min "Talk Now" chats |
| LinkedIn / Institutional URL | **Optional** | `http(s)://...` | Fast-tracks manual background check (used by Amaha / YourDOST) |
| GPS Proximity Coordinates | **Optional** | Browser Geolocation API | Optional proximity tag for nearby in-person referrals |

### Step 2 — Contact Verification (OTP)
| Field | Requirement | Validation / Rule | Reason |
| :--- | :--- | :--- | :--- |
| 6-Digit Mobile OTP | **Required** | 6 numeric digits (`123456` in demo) | Prevents phone number spoofing; required before Step 3 |
| 6-Digit Work Email OTP | **Optional** | 6 numeric digits (`123456` in demo) | Secondary verification; can be completed later in dashboard settings |

### Step 3 — Credentials, Statutory Council & Clinical Scope
| Field | Requirement | Validation / Rule | Reason |
| :--- | :--- | :--- | :--- |
| Student / Intern Toggle | **Required** | Boolean (`false` = Professional, `true` = Intern) | Controls license exemption vs. mandatory supervisor gate |
| Professional Category | **Required** | 14 categories + `Other` | Determines statutory regulator (`NMC`, `RCI`, or `NCAHP_OR_ALLIED`) |
| Highest Qualification | **Required** | Standard PG/Clinical degrees + `Other` | Shown transparently on public profile after verification |
| Awarding University / Institute | **Required** | ≥ 3 chars | Checked for UGC / NMC / RCI recognition |
| Passing / Expected Grad Year | **Required** | 4-digit year (`1965–current`, or up to `2035` for interns) | Confirms career timeline |
| Degree Study Mode | **Required** | `Regular / Full-time` vs `Distance / Part-time` | RCI & NCAHP strictly distinguish regular clinical programs from distance mode |
| Years of Clinical Experience | **Required** | `0–60` (`0` allowed for interns/freshers) | Used for tiering & supervision rules |
| SMC / NMC Reg No. + Council + Year | **Conditionally Required** | **Required if Psychiatrist** | Numbers can repeat across states; SMC name + reg year required for IMR check |
| RCI CRR No. + Valid-Until Year | **Conditionally Required** | **Required if Clinical / Rehab Psychologist** | Statutory requirement under RCI Act, 1992 (7-year renewal cycle) |
| Clinical Supervisor Name & ID | **Conditionally Required** | **Required if Student / Supervised Intern** | Ensures supervised care safety (Tele-MANAS / Amaha standard) |
| NCAHP UID / Allied Council ID | **Optional** | Optional if ≥ 4 chars when provided | State Allied & Healthcare Councils are still rolling out across India |
| Consultation Languages | **Required** | Multi-select (min 1 of 20 Indian/English languages) | Core seeker-to-practitioner matching criteria |
| Primary Clinical Focus Areas | **Required** | Multi-select chips (min 1, max 8) | Matches seekers by concern (Anxiety, Trauma, Burnout, OCD, etc.) |
| Consultation Mode | **Required** | `Online (Chat/Audio)` / `Online (Video)` / `In-person` / `Hybrid` | Controls scheduling & whether clinic details are required |
| Standard Session Fee (₹ / 45m) | **Required** | `₹0` – `₹20,000` (`0` = pro-bono) | Transparent fee display on verified profile |
| Therapeutic Approaches | **Optional** | Multi-select (`CBT`, `DBT`, `ACT`, `REBT`, etc.) | Helps seekers looking for specific evidence-based modalities |
| Free 8–10 min "Talk Now" Opt-In | **Optional** | Boolean toggle (default `true`) | Connects professionals to `psycBridge`'s nightly zero-commission Talk Now queue |
| Association Membership | **Optional** | Free text (e.g. `IPS`, `IACP`, `APA`) | Additional trust signal for non-RCI therapists |
| Malpractice / Indemnity Policy | **Optional** | Toggle + Policy No. | Emerging Indian tele-health best practice (mandatory on US platforms) |
| Short Public Bio | **Optional** | Max 500 chars | Can also be written later inside Provisional Workspace |

### Step 4 — Practice Setting, Addresses & Payouts
| Field | Requirement | Validation / Rule | Reason |
| :--- | :--- | :--- | :--- |
| Primary Practice Setting | **Required** | `Online-only` / `Private Clinic` / `Hospital OPD` / `University/NGO` | Clarifies practice environment |
| Residential KYC Address | **Required** | Line 1 (≥6 chars), City, State, 6-digit PIN (Line 2 optional) | Statutory KYC compliance; **never published to seekers** |
| Same-as-Residence Toggle | **Required** | Boolean | Allows home-based tele-practitioners to skip duplicate clinic address entry |
| Clinic Name & Clinic Address | **Conditionally Required** | **Required if In-person / Hybrid** (or separate venue) | Shown publicly only for in-person appointment bookings (like Practo) |
| Payout UPI ID / Bank Handle | **Optional** | Free text | Payouts remain locked until license audit clears |

### Step 5 — Verification Documents & Legal Declarations
| Field / Document | Requirement | Validation / Rule | Reason |
| :--- | :--- | :--- | :--- |
| Government-Issued Photo ID | **Required** | PDF / JPG / PNG ≤ 5 MB | Masked Aadhaar, PAN, Passport, or Voter ID to prevent impersonation |
| Highest Degree Certificate | **Required** | PDF / JPG / PNG ≤ 5 MB | Academic verification (bonafide/marksheet accepted for interns) |
| Council License Certificate | **Conditionally Required** | **Required for NMC & RCI**; **Optional for NCAHP & Interns** | Statutory proof of active registration |
| Digital Signature Image | **Required** | JPG / PNG ≤ 2 MB | Applied to signed tele-consult summaries / SOAP notes / RMP prescriptions |
| Clinic Establishment Proof | **Optional** | PDF / JPG / PNG ≤ 5 MB | Needed only for verified physical clinic badge |
| Supporting / Supervisor / Insurance Doc | **Optional** | PDF / JPG / PNG ≤ 5 MB | Speeds up intern or clinical review |
| Good-Standing & No-Sanctions Declaration | **Required** | Mandatory checkbox | Self-attestation against past/pending board disciplinary actions |
| MHCA 2017, Telemedicine & DPDP 2023 Consent | **Required** | Mandatory checkbox | Binding legal compliance with Indian mental health, NDPS & data privacy laws |

---

## 3. What IS Implemented (Frontend)

1. **5-Step Registration Wizard + Step 6 Provisional Receipt (`web/components/professional-register.tsx`)**
   - Route: `/professional/register` (`web/app/professional/register/page.tsx`).
   - Built-in collapsible **"View Required vs Optional Guide"** reference banner and **"⚡ Prefill Demo Clinician"** button for rapid testing.
   - Dynamic statutory council switching (`resolveStatutoryRequirement`) between **NMC**, **RCI**, **NCAHP / Allied**, and **Supervised Student Intern**.
   - Full client-side validation for every required and conditionally required field, age bounds (18–85), Indian mobile (`[6-9]\d{9}`), Indian 6-digit PIN (`[1-9]\d{5}`), file MIME types, and file size caps (5 MB docs / 2 MB signature).
   - Dual-channel OTP UI in Step 2 (Mobile OTP required, Email OTP optional, demo code `123456`).
   - Live **"Pre-check"** button on the license input calling `professionalRegistrationApi.precheckCouncilLicense`.
   - Step 6 Confirmation Receipt issuing an **Instant Provisional Workspace ID** (`#PB-PROV-XXXX`) and Application ID (`PB-APP-YYYY-XXXX`), showing the tailored PSV pipeline and Provisional Unlocked vs. Locked feature matrix, with direct links to `/professional/dashboard` and `/professional/login`.

2. **Typed Service Layer & Backend API Placeholders (`web/lib/professional-registration-api.ts` & `web/lib/api.ts`)**
   - Strongly typed payload interfaces (`ProfessionalRegistrationPayload`, `ProfessionalApplicationReceipt`, `StatutoryGroup`, `DocKind`).
   - Local browser persistence (`localStorage` keys `pb_pro_registration_draft_v2`, `pb_pro_registration_submitted_v2`, `pb_provisional_id`) so the UI works end-to-end without failing while backend endpoints are not yet built.
   - Explicit `// TODO: [BACKEND API - ADD THIS FUNCTIONALITY HERE]` blocks at every service function and component call-site.

3. **Navigation Entry Points**
   - Direct `"Register as Professional"` button added to the main Listener Desk topbar (`web/components/listener-desk.tsx` at `/`).
   - Linked from `/login` (`web/components/login-page.tsx`) and `/professional/login` (`web/components/professional-login.tsx`).

---

## 4. What Is NOT Implemented Yet (Pending Backend & Ops Work)

The current Express + PostgreSQL + Redis backend (`backend/src/`) only implements Phase 1 anonymous Seeker/Listener "Talk Now" endpoints. The following backend features have placeholder comments ready in `web/lib/professional-registration-api.ts` and `web/components/professional-register.tsx`:

| Pending Feature | Placeholder Function | Target Backend Endpoint / Component to Build |
| :--- | :--- | :--- |
| **1. Duplicate Check & Draft Persistence** | `professionalRegistrationApi.checkAndSavePersonalStep` | `POST /api/v1/professionals/register/personal` — Check unique email/phone in PostgreSQL `professionals` table and upsert `DRAFT` application record. |
| **2. Real SMS / WhatsApp & Email OTP Delivery** | `professionalRegistrationApi.sendOtp` | `POST /api/v1/professionals/otp/send` — CSPRNG 6-digit code hashed with HMAC-SHA256 in Redis (`pb:otp:pro:{channel}:{target}`, 600s TTL), rate-limited (`pb:ratelimit:otp:{target}`), sent via MSG91/Twilio & SES/Postmark. |
| **3. Server-Side OTP Verification & Onboarding Token** | `professionalRegistrationApi.verifyOtp` | `POST /api/v1/professionals/otp/verify` — Verify Redis hash, cap retries at 5, stamp `phone_verified_at` / `email_verified_at`, return short-lived onboarding JWT. |
| **4. NMC IMR / RCI CRR / NCAHP Registry Lookup** | `professionalRegistrationApi.precheckCouncilLicense` | `POST /api/v1/professionals/verify-license-precheck` — Enforce DB uniqueness on `(statutory_group, license_no, smc)` and run automated/queued Primary Source Verification against NMC IMR, RCI CRR, or ABDM HPR/NCAHP APIs. |
| **5. Encrypted India-Localized Document Storage** | `professionalRegistrationApi.uploadDocument` | `POST /api/v1/professionals/documents/presign` — Server-side MIME magic-byte validation, KMS-encrypted S3/GCS pre-signed upload in India region (`ap-south-1` for DPDP Act 2023), SHA-256 file hash stored in `professional_documents`. |
| **6. Transactional Final Submission & Session Cookie** | `professionalRegistrationApi.submitApplication` | `POST /api/v1/professionals/register/submit` — Server-side Zod/Joi validation, transactional insert into `professionals`, `professional_credentials`, `professional_addresses`, and `professional_consents`, issue `#PB-PROV-XXXX` + `HttpOnly` JWT cookie. |
| **7. Admin Credential Audit & License Renewal Worker** | *(Admin / Background Worker)* | Admin verification queue UI (`/admin`) to approve/reject `#PB-PROV-XXXX` profiles after the 15-min clinical call, plus a scheduled cron worker alerting practitioners 60 days before RCI/NCAHP license expiry. |

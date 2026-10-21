# psycBridge - Professional Login + Registration Flow (AuthFlow)
**Phase:** SDLC - 2.5 UI/Flow Spec (idea-stage, NO code yet)
**Version:** 0.1 Draft | **Date:** 2026-10-21
**Author notes source:** founder chat (all decisions in Sec 11 Decision Log)
**Inspiration:** Urban Company partner onboarding - clean numbered steps, card-based forms, sticky Continue, zero clutter, deep sector detail.
**Scope:** Professional (psychologist) side ONLY. Seeker side stays anonymous per FR-01/FR-45 - never touched by this doc.

---

## TABLE OF CONTENTS
1. [Why this doc exists](#1-why-this-doc-exists)
2. [Screen map](#2-screen-map)
3. [S0 - Login](#3-s0---login)
4. [OTP Component (shared, strict)](#4-otp-component-shared-strict)
5. [R1 - Personal Info](#5-r1---personal-info)
6. [R2 - OTP Verification](#6-r2---otp-verification)
7. [R3 - Professional Details](#7-r3---professional-details)
8. [R4 - Address](#8-r4---address)
9. [R5 - Document Uploads](#9-r5---document-uploads)
10. [R6 - Submitted (We'll Notify You)](#10-r6---submitted)
11. [Decision Log (chat -> doc)](#11-decision-log)
12. [Open Questions](#12-open-questions)

---

## 1. Why this doc exists

psycBridge needs a **verified professional network**. Seeker = 0 friction, anonymous; Professional = opposite - **trust must be earned before they touch a case**. This doc freezes the Login + Registration experience (Urban Company-style) as ONE source of truth before any code is written.

Registration principle: **fast to type, impossible to cheat.** Every screen's fields are typed-validated client-side AND re-validated server-side (frontend validation is UX, not security).

---

## 2. Screen map

```
/                          (entry splash - existing)
  |
  +-- /professional/login             S0  Login (phone + OTP)
  |     |-- [verified + approved]      -> /professional/dashboard
  |     |-- [applied, in review]       -> /professional/status
  |     +-- [never applied]            -> nudge to /professional/register
  |
  +-- /professional/status            Live application status + next steps
  |
  +-- /professional/register          R1..R6 wizard (one URL, internal steps)
        |-- R1 Personal Info
        |-- R2 OTP Verify (mobile, email fallback)
        |-- R3 Professional Details
        |-- R4 Address
        |-- R5 Documents Upload
        +-- R6 Submitted -> "We'll notify you shortly"
```

**Wizard rules (all steps):**
- Numbered progress header: `1 Personal > Verify > Professional > Address > Documents`. Done steps show tick.
- Back arrow + click-any-done-step to edit earlier answer; R2 cannot be edited, only re-OTP.
- Auto-save draft on every step-change; resume where left (same device).
- Sticky footer [Continue] button, disabled (greyed) until fields valid + touched.
- Single-column mobile-first card. Errors inline, red, human copy.
- Next step never loads until current step written to backend (idempotent step APIs - Sec 2 of design.md rules apply).

---

## 3. S0 - Login

```
[logo psycBridge]
"Professional Login"

[ Mobile number  (+91) |________| ]     <- only India V1
[          Send OTP              ]

  - - divider  OR  - -

"New to psycBridge? [Apply as a professional ->]"
```

| Element | Spec |
|---------|------|
| Phone input | +91 prefix, 10 digits, digits-only, reject letters/paste of >10 digits (sanitize silently + inline hint). Indian mobile prefix check (6-9 start) on submit. |
| Send OTP | Sends SMS OTP -> moves to OTP screen (same route, second state) using shared OTP component (Sec 4). |
| Never-applied number | Inline friendly card: "Looks like you're new -- most psychologists start here" -> button to `/professional/register`. NOT a red error. |
| Applied, in review | -> `/professional/status`: application timeline (R6 states) + "notify shortly" copy. |
| Applied, rejected | -> same status screen + reviewer note (generic reason) + [Resubmit] -> re-open R5 documents (or requested step). |
| Approved | -> doctor JWT -> `/professional/dashboard` (D0 in design.md). |
| Options below OTP | [Change number] (back), resend w/ cooldown, edit-step guard identical to R2. |

Login = OTP-only V1 (no passwords to store; matches doctor OTP log into design.md D0). Email login = Phase 2 open-question.

`/professional/status` screen content (reuse R6 layout):
```
Application #PB-2026-01342
[x] Submitted        Rcvd 21 Oct
[x] Docs received    21 Oct
[ ] Team reviewing   Usually 2-3 working days
[ ] Decision         We'll notify you shortly
[Back to home]
```

---

## 4. OTP Component (shared, strict)

One `<OtpSixBoxes/>` used in S0 + R2. This exists because "can I paste 10000000000" must be structurally impossible.

### 4.1 Structure
- **6 separate textboxes** (fixed width, generous gap, centered digits).
- Input mode `numeric`, keyboard `tel|numeric`, iOS `one-time-code` hint via `autocomplete="one-time-code"` on box 1.
- Visual states: default -> focused (brand border) -> filled -> error (red + shake 300ms) -> success tick on verify.

### 4.2 Hard typing rules (per box)
| Event | Behavior |
|-------|----------|
| Type digit | Box takes max 1 char (0-9). Letters, symbols, emojis, anything non-digit = rejected silently + tiny inline hint first time only. |
| Type when box full | Overwrites current char. |
| Next box | Auto-advance focus. |
| Backspace on empty | Focus moves to previous box. |
| Arrow L/R | Manual focus navigation. |
| Enter | Submit only if all 6 filled (else focus first empty box, no error spam). |

### 4.3 Paste/autofill sanitization (the "10000000000" kill-switch)
- Paste of ANY length and ANY content string: extract digits only (`\D` strip), then:
  - digits length >= 6: keep FIRST 6 -> spread across boxes -> focus box 6. Tail ignored, no user reminder.
  - digits length 1-5: fill from box 1, focus next unfilled box.
  - digits length 0: ignore paste, do nothing.
- Consequence: `10000000000` becomes `100000` inputs, and CANNOT be accepted as an OTP any more than a valid code could; fully disallowed shortcut like paste-to-one-box does NOT exist.
- Backend always compares a 6-char token string - a 11-char "OTP" is a client bug the UI must not permit.

### 4.4 Server rules
| Rule | Value (V1, tunable) |
|------|---------------------|
| Length | exactly 6 numeric chars |
| Expiry | 10 min |
| Attempts | 5 max -> session invalidated, must restart from phone entry; after 2 full restarts in 30 min: soft block 30 min |
| Resend cooldown | 30s -> 60s -> 120s (progressively). Counter visible on [Resend]. |
| Delivery | SMS primary; email channel in registration R2 (email verified same way) |
| Rate limit | per phone + per device fingerprint (Redis counters, NFR-02) |

---

## 5. R1 - Personal Info

```
1 Personal > 2 Verify ...

"Tell us about you"

Full name*           [................................]
Date of birth*       [ DD / MM / YYYY  (calendar picker) ]
Gender*              ( ) Female  ( ) Male  ( ) Other  ( ) Prefer not to say
State*               [Select state v]
City / location      [Use my location 📍]   [Or type address ↓]
Email*               [................................]
Phone*               [+91 |..........|]
```

Urban-style: only 7 fields on one screen, generous whitespace, optional field clearly tagged `(optional... auto-filled)`.

| Field | Required | Validation |
|-------|----------|------------|
| Full name | Yes | Max 80 chars; letters + space + dot + apostrophe; min 3 chars; trim; auto-capitalize first letters. |
| **DOB** (not age - decision D2) | Yes | Date picker; age ≥ 18 for professionals, ≥ 17 for students/interns; future/past-100yrs blocked; rejects typed garbage; stores ISO date. |
| Gender | Yes | Radio. Inclusive options. Drives soft gender-pref matching (FR-10 spirit). |
| State | Yes | Dropdown of 28 states + 8 UTs (India-first product). Stored as standard code, not free text. |
| City / location | Yes | Preferred: **Google Maps autocomplete chip "Use my location"** -> reverse-geocode fills city + shows editable chip "Bengaluru, Karnataka" (user can edit). Manual fallback: city text + pincode 6 digits (auto city-suggest). **Never blocks** if Maps API down -> plain text fallback (constraint C4 spirit: India networks). Store: label + lat/lng + pincode |
| Email | Yes | RFC-ish regex, lowercase normal, `email@ex.com` suggestive placeholder; this doubles as login + notify channel. |
| Phone | Yes | 10 digits Indian mobile, prefix 6-9; uniqueness check on blur (only kick continuing later at OTP step). |

- Continue disabled until all required valid + at least one blur per field.
- Phone must be the number user can receive OTP on (R2 verifies it).

---

## 6. R2 - OTP Verification

```
2 Personal > Verify > 3 ...

"Verify your mobile"
We sent a 6-digit code to ******7890. It expires in [09:42].

[ 4 ][ 9 ][ 2 ][ 7 ][ 8 ][ 3 ]

[ Verify ]
[ Change number ] · [Resend (0:27)]
Also verify email? Optional chip: [Verify email too]
```

- Uses shared OTP component from Sec 4 **verbatim** (6 boxes, paste-sanitizing, attempt caps).
- Auto-submit when 6th box filled (in addition to Enter) - Urban-style zero extra taps.
- Mobile verification = mandatory gate for step R3. Email OTP = optional chip (strongly encouraged, since document-decision emails landing in spam is the support headache to avoid).
- Wrong OTP -> shake + red + auto-clear all boxes + attempts remaining counter text "4 of 5 attempts left".
- Expired -> inline "Code expired, request a new one" -> boxes locked until resend.
- Expiry countdown + attempt meter always visible, neutral tone, no panic-red.

---

## 7. R3 - Professional Details

```
3 Professional

"Your practice"

Status*        ( ) Student / Intern
               ( ) Practicing professional

--- if Professional ---
Type of psychologist*     [ Clinical / Counseling ... v ]
   Other selected ->      [Type your practice ____________]
Qualification*            [ Highest degree v ] + [Other ___]
Institute / University    [.............]
Qualification year        [YYYY v]
RCI registration no.      [..............]  (only shown mandatory for Clinical - see note)
Years of experience*      [0 1 2 3 ... 40 select]
Languages known*          [search + chips multi-select, min 1 max 8]
Areas you work with       [Anxiety] [Depression] [Relationships] ... (optional tags)

--- if Student / Intern ---
Institute / College*      [.............]
Course & year*            [BSc Psych, 4th sem...]
Expected completion       [MM/YYYY]
Supervising professional  [.............] (name of RCI/licensed supervisor if any)
Languages known*          (same field as professional)
```

### 7.1 Type-of-psychologist dropdown (researched list, India-relevant)
Source: APA-recognized specialties + Indian practice reality (NIMHANS/RCI context). Prefill order = expected psycBridge volume.

| # | Option | Note |
|---|--------|------|
| 1 | Clinical Psychologist | If RCI-registered, RCI no. becomes mandatory |
| 2 | Counseling Psychologist | Highest expected volume (college/corporate) |
| 3 | Child & Adolescent Psychologist | |
| 4 | Health Psychologist | |
| 5 | Neuropsychologist | |
| 6 | Educational / School Psychologist | |
| 7 | Forensic Psychologist | |
| 8 | Industrial-Organizational Psychologist | |
| 9 | Rehabilitation Psychologist | |
| 10 | Sports Psychologist | |
| 11 | Community / Social Psychologist | |
| 12 | Psychoanalytic / Psychodynamic practitioner | |
| 13 | Couple & Family Therapist | |
| 14 | Behavioral & CBT specialist | overlaps common - allow multi-select with primary + secondary tags |
| 15 | **Other** | reveals free-text input (min 2 chars, becomes review flag for team) |

Psychiatrist = separate onboarding track later (different doc requirement: MBBS + M.D.); V1 doc keeps psychologist-only as agreed in chat.

### 7.2 Qualifications dropdown
`Diploma · BA/BSc Psych · MA/MSc/Applied · PG Diploma · M.Phil Clinical Psych · Psy.D · Ph.D · Other`
Note: RCI license upload moves to documents (R5); number captured here only for clinical track.

### 7.3 Languages known
- Multi-select with search. Seeds: English, Hindi, then 10+ scheduled Indian languages (Tamil, Telugu, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, Urdu + Other-text).
- Drives language-first matching later (FR-31 uses `lang[]` already in DesignER users table).
- Multi-select REQUIRED min 1 (you cannot match on zero languages) - this is the "locked language" intent: field locked open until typed.

### 7.4 Issues/areas tags (extra, optional)
Prebuilt chips: Anxiety, Depression, Relationship, Trauma, Child behavior, Addiction, Sleep, Workplace stress, LGBTQ-affirming, Couples, OCD, Grief... max 8. Feeds doctor profile issue tags (FR-31) without making registration heavy.

---

## 8. R4 - Address

```
4 ... > Address

[checkbox x] Professional/practice address is SAME as my residential address
   (checked by default? NO - default unchecked, above everything per decision D5)

-- Residential address --          (always shown first)
Line 1*     [.........................]
Line 2      [.........................]
City*       [.............]  PIN*  [######]
State*      [Select v]     Country: India (V1)

--- only if checkbox UNCHECKED ---
Type         ( ) Clinic  ( ) Hospital  ( ) Workplace  ( ) Home pract.
Line 1*/Line 2/City*/PIN*/State*   (same controls)

[📍 Use my location] chip helper per block (same behavior as R1)
```

- Checkbox sits at top of step per chat decision - user answers ONCE before filling anything.
- When checked: practice block collapses (aria-disabled, not just hidden pointer-wise) and "same as residential" is stamped server-side - data structure keeps BOTH address values but flags `same_as_residential=true` (reporting still possible later).
- PIN validation: exactly 6 digits + pincode-city sanity hint (soft warning only, e.g. "Bengaluru for 560001?" off-match shows confirmation chip, doesn't block).
- Maps autocomplete optional onto each address block; degrade = pure manual fields (never blocking).
- Address fields max 200 chars; trim; unicode-safe.

> **PAN / Aadhaar: removed from V1 (decision D4).** No PAN card field, no Aadhaar field, no government-ID uploads in registration. KYC document intake is parked as a future module only if a compliance need appears (e.g. e-Rx identity checks under Telepsychiatry 2020). Digitally-anchored trust in V1 comes from R5 documents + human team review instead. PAN-format (AAAAA9999A) and Aadhaar format (12 verhoeff digits) validation spec written earlier is deliberately unused for now - kept in Decision Log for reuse.

---

## 9. R5 - Document Uploads

```
5 ... > Documents

"Upload documents"
"How to name files" helper: Name_DocType_2026.pdf

┌────────────┐ ┌────────────┐ ┌────────────┐
│ Qualification │ │ Practicing  │ │ Signature  │
│ Degree       │ │ License     │ │ (for e-Rx) │
│ REQUIRED     │ │ OPTIONAL    │ │ REQUIRED   │
│ [+ Upload]   │ │ [+ Upload]  │ │ [+ Upload] │
└────────────┘ └────────────┘ └────────────┘

┌────────────┐ ┌────────────┐
│ Profile     │ │ Extra       │
│ photo       │ │ documents   │
│ OPTIONAL    │ │ (max 3)     │
└────────────┘ └────────────┘

[Submit for review]
"As soon as review clears we'll notify you on SMS + email."
```

Urban-style tiles, one drop-zone per card + a 2-line plain-language "why we ask for this" description.

| Doc | For whom | Required | Formats | Size | Other rules |
|-----|----------|----------|---------|------|-------------|
| Qualification certificate (degree/diploma) | Professionals | **Required** | PDF, JPG, PNG | 100KB-5MB | Multi-page degree = single PDF, max 4 pages; wrong file-type -> inline "PDF/JPG/PNG only" + accepted hint |
| Enrolment proof (bona fide letter / admission slip)| Students/Interns | **Required** | PDF, JPG, PNG | 100KB-5MB | Because students may not have final degree yet |
| Practicing license / RCI certificate | All | Optional | PDF, JPG, PNG | 100KB-5MB | Strongly encouraged for Clinical track; speeds up review |
| Signature scan | Professionals | **Required** | JPG, PNG (image only) | 100KB-4MB | Needed for e-prescription (Telepsychiatry 2020 support); white/plain background guidance shown as thumbnail example; must be readable, min 600px width hint |
| Profile photo | All | Optional | JPG, PNG | 100KB-4MB | Clear face or blank; used only post-approval (never shown to seekers pre-consent per FR-40) |
| Other supporting (up to 3 files) | All | Optional | PDF, JPG, PNG | 100KB-5MB each | For supervisors' letter, experience letters, etc. |

Client-side checks (before upload): extension whitelist + MIME sniff + size clamp + image auto-rotate; give immediate green tick per card when valid; server re-validates again (never trust client).
Upload failures (patchy network) keep per-file retry + partial progress (multi-part if >2MB), matching constraint C4 (cheap Android / weak India networks).
Signature + degree are the two files that gate step completion; all others optional-but-promoted.

---

## 10. R6 - Submitted ("We'll notify you shortly")

```
[simplified check]
"Application received"

Application ID PB-2026-01342
Expect a call or email within 2-3 working days.

Timeline:
  [x] Submitted      21 Oct
  [ ] Reviewing      usually 2-3 days
  [ ] Decision       we'll notify you shortly

[Back to home]    [Application status live -> /professional/status]
```

- ONE calm screen. No confetti, no "you're a doctor now" - verification is pending.
- Application ID + copy-to-clipboard; acknowledgement email + SMS fire at submit.
- Next thing they ever do: login via S0 when notified. `/professional/status` mirrors timeline.
- Admin-side note: reviewer marks `approved | rejected(note)`; rejection loops applicant back to R5 upload screen with generic reason (doc-specific reasons V1 later).

---

## 11. Decision Log (chat -> locked changes)

| # | Decision | Before | Now |
|---|----------|--------|-----|
| D1 | Login page added | doc covers registration only | S0 login via phone+OTP included |
| D2 | Age -> **DOB** | age number input | date picker, strict min/max age |
| D3 | OTP = 6 distinct boxes | single input accepts anything | strict 1-char boxes + paste sanitizing ("10000000000" impossible) |
| D4 | PAN + Aadhaar validated fields | PAN/aadhaar formats written | **REMOVED in V1**, parked as future KYC module (formats kept in git history if ever revived) |
| D5 | Address "same" checkbox | after both blocks | **moved above** both blocks; professional block collapses when ticked |
| D6 | Student/intern option added | professionals only | toggle in R3 with student-specific fields |
| D7 | Languages known field added | not present | required multiselect in R3 (drives FR-31 matching) |
| D8 | Post-address flow added | reached straight after R4 | R5 uploads -> R6 success + status page added |
| D9 | Docs upload format tightened | vague "docs" | degree required, license optional, signature required-for-eRx, named formats+limits |

---

## 12. Open Questions

1. OTP channel: SMS provider choice + cost per verified pro (~ (MSG91/Gupshup)?) - V1 volume is small, cheap.
2. Email OTP deliverability - use magic-link style instead of 6-digit email code?
3. Student/intern min age 17 vs 18 - collect supervisors' explicit written okay?
4. Google Maps: Places API free-tier cap + offline manual fallback via pincode - who owns API billing?
5. Psychiatrists: same wizard later - which fields change (MBBS, MCI/NMC reg no.)?
6. Rejection handling: how many retries before human-call instead?
7. Where does doc-verification UI live - coordinator dashboard reuse or new admin module?
8. Urban Company sends WhatsApp status updates - do we add neutral WhatsApp updates ("Application #PB-... received") later?

---

*No UI/API code yet. Next step when unlocked: fields here -> `users`-family ER additions (application table) + step-submit API per DesignER Sec 7 style.*

# 01 · Auth & Onboarding Flows: Psychologist & Client

> **Step 1 Design Document**  
> Covers: Psychologist Registration, Psychologist Login, Client/Seeker Registration, Client/Seeker Login.

---

## 🏗️ Architectural Overview & Dual-Role Model

The platform operates around two distinct user roles with different trust levels and data requirements:

```mermaid
flowchart TD
    subgraph AuthPortal ["Unified or Role-Specific Gateway"]
        Landing["Landing Page"]
        Landing -->|"Join as a Practitioner"| PsycReg["Psychologist Registration"]
        Landing -->|"Sign in as Practitioner"| PsycLogin["Psychologist Login"]
        Landing -->|"Find a Psychologist / Start"| ClientReg["Client Registration"]
        Landing -->|"Sign in as Client"| ClientLogin["Client Login"]
    end

    subgraph Portals ["Post-Auth Destinations"]
        PsycReg --> PsycVerify["Verification & Credential Review"]
        PsycVerify --> PsycDash["Psychologist Dashboard"]
        PsycLogin --> PsycDash
        ClientReg --> ClientDash["Client / Seeker Dashboard"]
        ClientLogin --> ClientDash
    end
```

---

## 1. Psychologist Registration Flow

Because psychologists deal with vulnerable populations and clinical ethics, registration requires higher friction and credential verification compared to clients.

### Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor P as Psychologist
    participant UI as Web Frontend
    participant Auth as Auth API
    participant DB as PostgreSQL
    participant Admin as Compliance / Board

    P->>UI: Enters Basic Info (Name, Professional Email, Phone, Password)
    UI->>Auth: POST /api/auth/psychologist/register
    Auth->>DB: Create User (Role: PSYCHOLOGIST, Status: PROVISIONAL)
    Auth-->>UI: Issue Instant Makeshift ID (e.g. #PB-PROV-8492) + Session JWT
    P->>UI: Step 2-5: Professional Profile, Address & Credential Uploads
    UI->>Auth: POST /api/psychologist/credentials
    Auth->>DB: Store License Info, Degree Hash & Documents
    Auth-->>Admin: Queue for 24-48 hr verification audit
    UI-->>P: Screen R6: "Instant Provisional Access Active! You can explore dashboard now."
    P->>UI: Clicks "Enter Workspace (Setup Mode)" -> Instant Dashboard Access
```

### ⚡ Instant Provisional Access & Feature Locking Matrix

To prevent friction and keep psychologists engaged, we do **not** lock therapists out while their credentials undergo manual review. Instead, they receive an **Instant Makeshift ID** (`#PB-PROV-XXXX`) and immediate dashboard access in **Setup/Sandbox Mode**.

| Feature | Provisional / Makeshift ID Status | Fully Verified Status |
|---------|-----------------------------------|-----------------------|
| **Dashboard Navigation & UI** | ✅ Unlocked (explore freely) | ✅ Unlocked |
| **Profile, Bio & Photo Setup** | ✅ Unlocked | ✅ Unlocked |
| **Calendar & Working Hours Config** | ✅ Unlocked | ✅ Unlocked |
| **Video/Mic Tele-health Pre-flight Test**| ✅ Unlocked (test camera/audio) | ✅ Unlocked |
| **Sample SOAP Notes & Case Templates** | ✅ Unlocked (sandbox practice) | ✅ Unlocked |
| **Accepting Live Paying Clients** | ❌ **LOCKED** (badge: "Pending Audit") | ✅ **ACTIVE** |
| **Instant Matching Pool / Walk-ins** | ❌ **LOCKED** | ✅ **ACTIVE** |
| **Appearing in Public Therapist Search**| ❌ **LOCKED** | ✅ **ACTIVE** |
| **Bank Account Payouts / Withdrawals** | ❌ **LOCKED** | ✅ **ACTIVE** |

> **Provisional Banner in Dashboard**:  
> Displays a persistent, friendly alert at top:  
> `⚠️ Provisional Workspace (#PB-PROV-8492) — You are in setup mode. Real client consultations unlock once your clinical license clears verification.`


### Data Fields & Validation

| Step | Field | Type | Validation / Requirement |
|------|-------|------|--------------------------|
| **Step 1: Account** | Full Name | String | Required, Min 3 chars |
| | Work Email | Email | Valid business/personal email, unique |
| | Phone Number | String | E.164 format (+91...), OTP verified |
| | Password | String | Min 10 chars, uppercase, lowercase, special char |
| **Step 2: Professional** | License / Registration Number | String | e.g. RCI / State Medical Board registration |
| | Primary Specialization | Multi-select | Anxiety, Depression, Trauma/PTSD, Couples, LGBTQ+, Child/Adolescent |
| | Highest Degree | Enum/String | M.Phil Clinical Psych, Psy.D, Ph.D, M.A./M.Sc Counseling |
| | Years of Clinical Experience | Number | Non-negative integer |
| | Proof Document | File (PDF/Image) | Government ID / Degree certificate / License scan (encrypted storage) |
| **Step 3: Consultation Defaults** | Session Fee / Rate | Currency | Default rate per 45-min or 60-min session |
| | Languages Spoken | Multi-select | English, Hindi, Bengali, Tamil, etc. |

### UI Wireframe: Psychologist Registration

```
+-----------------------------------------------------------------------+
|  psycBridge for Professionals                                        |
+-----------------------------------------------------------------------+
|                                                                       |
|         [ Step 1: Account ]  ---  (Step 2: Credentials)  ---  (Review)|
|                                                                       |
|  Join our network of verified, licensed psychologists                 |
|                                                                       |
|  Full Legal Name:            [ Dr. / Ms. / Mr.                    ]   |
|  Professional Email:         [ doctor@clinic.com                  ]   |
|  Mobile Number:              [ +91 98765 43210        [Verify OTP]]   |
|  Create Password:            [ ••••••••••••••••••                 ]   |
|                                                                       |
|  [ Continue to Professional Verification -> ]                         |
|                                                                       |
|  Already registered? [Log in to Practitioner Portal]                  |
+-----------------------------------------------------------------------+
```

---

## 2. Psychologist Login Flow

Psychologists hold sensitive client records and clinical notes; security requires strict session protection.

### Flow & Security Features
- **Identifier**: Work Email or Phone Number.
- **Authentication**: Password + optional 2FA (SMS OTP or Authenticator TOTP).
- **Session Handling**: HttpOnly, Secure, SameSite=Strict cookies containing a signed JWT / Session token.
- **Auto-Lock**: Inactivity logout after 30 minutes of idle time to safeguard HIPAA/tele-health privacy.

### UI Wireframe: Psychologist Login

```
+-----------------------------------------------------------------------+
|  psycBridge Practitioner Portal                                       |
+-----------------------------------------------------------------------+
|                                                                       |
|                       PRACTITIONER SIGN IN                            |
|                                                                       |
|  Work Email / Mobile:        [ doctor@clinic.com                  ]   |
|  Password:                   [ ••••••••••••••••••                 ]   |
|                                                                       |
|  [ ] Remember this device for 14 days        [Forgot password?]       |
|                                                                       |
|  [ Sign In to Workspace ]                                             |
|                                                                       |
|  New practitioner? [Apply to join psycBridge]                         |
+-----------------------------------------------------------------------+
```

---

## 3. Client / Seeker Registration Flow

Clients need minimal friction, emotional comfort, and maximum privacy. If registration is too long or intimidating, distressed users drop off.

### Principles:
1. **Low Friction**: Only essential credentials initially (Name/Alias, Email or Phone, Password).
2. **Pseudonym / Alias Support**: Clients can use a chosen display name rather than legal name for anonymity.
3. **Optional Intake / Needs Quiz**: 3 simple preference tags (e.g. "Feeling overwhelmed", "Relationship stress") that can be skipped and completed later.

### Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor C as Client / Seeker
    participant UI as Web Frontend
    participant Auth as Auth API
    participant DB as PostgreSQL

    C->>UI: Clicks "Get Started / Find Psychologist"
    UI->>C: Prompts Display Name, Email/Mobile, Password
    C->>UI: Submits credentials
    UI->>Auth: POST /api/auth/client/register
    Auth->>DB: Create User (Role: CLIENT, Status: ACTIVE)
    Auth-->>UI: Returns Session & JWT
    UI->>C: Optional 2-question intake ("What brings you here?")
    C-->>UI: Selects tags or skips
    UI->>UI: Redirects immediately to Client Dashboard
```

### UI Wireframe: Client Registration

```
+-----------------------------------------------------------------------+
|  psycBridge                                                           |
+-----------------------------------------------------------------------+
|                                                                       |
|                        START YOUR JOURNEY                             |
|          Safe, private, and matched with licensed therapists          |
|                                                                       |
|  Display Name (or Alias):    [ Alex                               ]   |
|  Email or Mobile Number:     [ alex@example.com                   ]   |
|  Password:                   [ ••••••••••••••••••                 ]   |
|                                                                       |
|  Your privacy is 100% protected. Encrypted & HIPAA compliant.         |
|                                                                       |
|  [ Create Free Account & Match ]                                      |
|                                                                       |
|  Already have an account? [Sign In]                                   |
+-----------------------------------------------------------------------+
```

---

## 4. Client / Seeker Login Flow

- **Identifier**: Email or Mobile.
- **Authentication**: Password or 1-Click Magic Link / OTP.
- **Fast Re-entry**: Distressed clients must be able to log in and reach their therapist or active session in under 10 seconds.

### UI Wireframe: Client Login

```
+-----------------------------------------------------------------------+
|  psycBridge                                                           |
+-----------------------------------------------------------------------+
|                                                                       |
|                          WELCOME BACK                                 |
|                                                                       |
|  Email or Mobile:            [ alex@example.com                   ]   |
|  Password:                   [ ••••••••••••••••••                 ]   |
|                                                                       |
|  [ Log In ]                                                           |
|                                                                       |
|  [ Sign in with 1-Time WhatsApp / SMS Code ]                          |
|                                                                       |
|  New to psycBridge? [Get Started with a Psychologist]                 |
+-----------------------------------------------------------------------+
```

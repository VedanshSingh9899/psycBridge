# 02 · User Personas & Journey Maps: Psychologist & Client

---

## 1. Primary Persona: The Licensed Psychologist ("Dr. Maya")

- **Background**: Clinical or Counseling Psychologist with 4+ years of experience.
- **Goals**:
  - Focus on therapy without running a complex marketing and billing operation.
  - Maintain a manageable client roster with zero scheduling conflicts.
  - Keep confidential case notes in a secure, digital format.
- **Pain Points**:
  - Administrative overhead (Google Meet links expiring, WhatsApp client boundaries blurring).
  - Last-minute cancellations with zero financial protection.
  - Insecure platforms that don't comply with health data standards.

---

## 2. Secondary Persona: The Client / Seeker ("Aarav")

- **Background**: 24-year-old young professional struggling with work burnout and acute anxiety.
- **Goals**:
  - Find a qualified therapist who specializes in anxiety.
  - Book a session and connect privately without awkward intake phone calls.
  - Feel safe and in control of their personal identity.
- **Pain Points**:
  - Stigma around visiting physical clinics.
  - Ambiguous therapist credentials on social media or directories.
  - Complicated platforms demanding tons of personal information before even showing available slots.

---

## 3. End-to-End Intersecting Journey

```mermaid
sequenceDiagram
    autonumber
    actor C as Client (Aarav)
    actor P as Psychologist (Dr. Maya)
    participant Platform as psycBridge Platform

    Note over P,Platform: Practitioner Setup Phase
    P->>Platform: Registers with License & Specialty (Step 1)
    Platform->>Platform: Verification & Approval
    P->>Platform: Logs in (Step 2) & sets availability in Dashboard (Step 6)

    Note over C,Platform: Client Onboarding Phase
    C->>Platform: Lands on Landing Page (Step 5)
    C->>Platform: Registers with display alias (Step 3)
    C->>Platform: Logs in (Step 4) & views Client Dashboard (Step 7)

    Note over C,P: Connection & Consultation Phase
    C->>Platform: Books open slot with Dr. Maya
    Platform-->>P: Syncs to Dr. Maya's Schedule
    Platform-->>C: Sends confirmation & room countdown
    C->>Platform: Clicks "Join Video Room" at 04:00 PM
    P->>Platform: Clicks "Enter Consultation Room" at 04:00 PM
    P->>C: Conducts 45-min Tele-health Session
    P->>Platform: Writes private SOAP Case Note post-session
```

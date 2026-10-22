# 03 · Psychologist Dashboard Specification

> **Step 1 Design Document**  
> Covers: Information architecture, clinician workflow, UI wireframes, appointment management, clinical SOAP notes, and **Dual-State Mode (Provisional Sandbox vs. Verified Live)**.

---

## 🎯 Clinician Experience Objectives

1. **Zero Waiting Frustration (Makeshift ID / Provisional Mode)**:
   - Newly registered psychologists are issued an instant Provisional ID (e.g., `#PB-PROV-8492`).
   - They enter their dashboard immediately without waiting 48 hours for review, allowing them to configure profile, fees, calendar, and test audio/video before seeing real clients.
2. **Clinical Day-at-a-Glance**:
   - 5-second scan of today's appointments, time countdowns, and quick consultation room access.
3. **Availability State Machine**:
   - `Available for On-Demand Walk-ins` (instant venting/crisis consult pool).
   - `Scheduled Only` (only receives calendar bookings).
   - `Off Duty` (all notifications and calls silenced).
4. **Encrypted SOAP Notes & Client Roster**:
   - Isolated, client-keyed clinical note editor (Subjective, Objective, Assessment, Plan).

---

## 🔒 Dual-State Mode (Provisional vs. Verified)

```mermaid
stateDiagram-v2
    [*] --> ProvisionalMode: Instant Registration Complete
    ProvisionalMode --> VerifiedLiveMode: Clinical Board Approves License

    state ProvisionalMode {
        [*] --> SetupProfile: Bio, Photo, Specialties
        SetupProfile --> SetAvailability: Weekly Hours & Rate
        SetAvailability --> TestEquipment: Pre-flight Camera & Mic Test
        TestEquipment --> SandboxNotes: Explore SOAP Templates
        note right of ProvisionalMode
          Live Client Matching: LOCKED
          Public Directory Listing: LOCKED
          Payout Withdrawals: LOCKED
        end note
    }

    state VerifiedLiveMode {
        [*] --> AcceptWalkIns: Toggle Online Pool
        AcceptWalkIns --> ConductTelehealth: 1-Click Consultation Room
        ConductTelehealth --> SignSOAPNotes: Digital Signature Stamp
        SignSOAPNotes --> CollectPayouts: Automated Payout Transfer
    }
```

---

## 🖥️ Layout & Navigation Specification

```
+-------------------------------------------------------------------------------------------------------------------------+
| [Logo] psycBridge Clinician | [Status: 🟡 Provisional Setup] | Search Clients... | [Equipment Test] [Dr. Maya Sen ▼]      |
+-------------------------------------------------------------------------------------------------------------------------+
| ⚠️  PROVISIONAL MODE (ID: #PB-PROV-8492): Your license is under clinical review (24-48h). Real client matching unlocks  |
|     once verified. In the meantime, customize your profile, set consultation hours, and test your audio/video below.    |
+-------------------------------------------------------------------------------------------------------------------------+
| Sidebar        | Main Clinical Workspace                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------ |
| 📊 Overview    | Welcome back, Dr. Maya!                                                                                |
| 📅 Calendar    |                                                                                                        |
| 👥 Clients     | [ 🟡 Status: In Setup Mode (Walk-ins Locked) ]      [ 🎥 Run Camera & Mic Diagnostic Test ]              |
| 📝 SOAP Notes  | ------------------------------------------------------------------------------------------------------ |
| 💰 Earnings    | [ Today's Consultation Schedule ]                                                                     |
| ⚙️ Profile      | Time     | Client Name       | Mode       | Status             | Action                            |
|                | 04:00 PM | [Demo] Test Client| Video Call | Sandbox Test       | [ 🎥 Launch Test Room ]           |
|                | 05:30 PM | Pending Match     | Voice Call | Awaiting Approval  | [ 🔒 Locked until Verified ]      |
|                | ------------------------------------------------------------------------------------------------------ |
|                | [ Quick Setup Progress: 3 of 4 Completed ]                                                             |
|                | [x] Profile & Credentials Submitted   [x] Set Consultation Fees (₹1,500/hr)                            |
|                | [x] Weekly Availability Hours Set     [ ] Test Video Call Pre-Flight Check                             |
|                | ------------------------------------------------------------------------------------------------------ |
|                | [ Clinical SOAP Note Workspace (Preview Template) ]                                                   |
|                | S (Subjective): Client presents with somatic symptoms of work burnout and nocturnal anxiety...        |
|                | O (Objective): Flat affect, psychomotor agitation noted in initial speech cadence...                   |
|                | A (Assessment): Generalized anxiety disorder symptoms congruent with DSM-5 criteria...                 |
|                | P (Plan): Introduce 4-7-8 diaphragmatic breathing; assign 7-day thought record exercise...             |
+-------------------------------------------------------------------------------------------------------------------------+
```

---

## 📑 Core Modules Detailed

### 1. The Provisional Mode Banner
- Clearly explains their current state with their **Makeshift Practitioner ID**.
- Displays an estimated time to review completion (e.g. "Usually 24–48 hours").
- Once verified by admin, the banner smoothly flips to a green confirmation:
  `✓ Verified Practitioner (RCI #A58921) — You are now live in the client matching pool.`

### 2. Live Availability Controller
Three distinct toggle states:
- **🟢 Available for Walk-Ins**: Real-time WebSocket connection to the seeker matching queue. The therapist can take on-demand 15 or 45-min clients immediately.
- **🔵 Scheduled Consultations Only**: System only accepts pre-booked calendar slots; walk-in notifications are muted.
- **⚪ Off Duty / Do Not Disturb**: Mutes all incoming pings and marks doctor profile as away.

### 3. Tele-Health Consultation Launchpad
- 10 minutes before a session, the card illuminates.
- A "Pre-Flight Check" button tests:
  - WebRTC camera stream
  - Microphone input volume bar
  - Network latency & packet jitter (< 150ms recommended)
- 1-click **[ Enter Room ]** launches the encrypted peer-to-peer or relay session.

### 4. SOAP Clinical Case Notes
- Encrypted with a symmetric key derived from the psychologist's session token and client record hash.
- Standard four-quadrant layout:
  - **Subjective (S)**: Patient's self-reported feelings and mood ratings.
  - **Objective (O)**: Observable clinical demeanor.
  - **Assessment (A)**: Diagnostic impressions, DSM/ICD alignment.
  - **Plan (P)**: Interventions, cognitive behavioral exercises, next session date.
- Stamped with the doctor's verified digital signature hash upon locking.

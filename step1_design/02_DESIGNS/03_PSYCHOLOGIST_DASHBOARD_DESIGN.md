# 03 · Psychologist Dashboard Specification

> **Step 1 Design Document**  
> Covers: Information architecture, clinician workflow, UI wireframes, appointment management, and clinical note security.

---

## 🎯 Clinician Experience Objectives

1. **Zero Clutter**: Minimize administrative fatigue; clinical day-at-a-glance should be readable in 5 seconds.
2. **Instant Consultation Launch**: 1-click entry into encrypted tele-health video/chat consultation rooms.
3. **Availability Control**: Toggle between "Online / Accepting Instant Calls", "Scheduled Appointments Only", or "Off Duty".
4. **Confidential Clinical Notes (SOAP)**: Private space for session observations that only the psychologist can access.

---

## 🖥️ Layout & Navigation Structure

```
+---------------------------------------------------------------------------------------------------------+
| [Logo] psycBridge Clinician | [Status: ● Accepting Sessions] | Search Clients... | [Notifications] [Dr. Maya ▼] |
+---------------------------------------------------------------------------------------------------------+
| Sidebar        | Main Clinical Workspace                                                               |
| -------------- | -------------------------------------------------------------------------------------- |
| 📊 Overview    | Welcome back, Dr. Maya! You have 3 appointments scheduled today.                       |
| 📅 Calendar    |                                                                                        |
| 👥 Clients     | [ 🟢 Status: Accepting Walk-ins ]   [ 🕒 Next: Aarav K. in 15 mins ]                   |
| 📝 Case Notes  | -------------------------------------------------------------------------------------- |
| 💰 Payouts     | [ Today's Appointments ]                                                              |
| ⚙️ Settings    | Time     | Client Name | Mode       | Status     | Action                            |
|                | 04:00 PM | Aarav K.    | Video Call | Confirmed  | [ 🎥 Enter Consultation Room ]   |
|                | 05:30 PM | Sneha M.    | Voice Call | Confirmed  | [ View Notes ] [ Reschedule ]    |
|                | 07:00 PM | Rahul V.    | Chat       | Requested  | [ Accept ] [ Decline ]           |
|                | -------------------------------------------------------------------------------------- |
|                | [ Quick Stats ]                                                                        |
|                | Total Hours This Month: 34 hrs | Active Clients: 14 | Earnings: ₹42,500 [Withdraw]    |
|                | -------------------------------------------------------------------------------------- |
|                | [ Recent Client Case Notes ]                                                          |
|                | • Aarav K. (Session #4): Homework given on cognitive restructuring.                    |
|                | • Sneha M. (Session #2): Phobia exposure hierarchy reviewed.                           |
+---------------------------------------------------------------------------------------------------------+
```

---

## 📑 Core Modules of the Psychologist Dashboard

### 1. Top Bar & Availability Switch
- **Practitioner Status Switch**:
  - `Available for On-Demand Vent/Consult` (places psychologist in instant matching pool).
  - `Booked / Scheduled Only` (only receives pre-booked appointment pings).
  - `Offline / Off Duty` (mutes incoming notifications).

### 2. Appointment & Queue Manager
- Clear timeline view of the day with countdown timers for upcoming sessions.
- Direct tele-health launchpad:
  - System test button (Audio/Video/Mic check) 5 minutes before session.
  - One-click launch into the WebRTC Consultation Room.

### 3. Client Case Management & Notes (SOAP Format)
Psychologists require structured clinical note taking:
- **S (Subjective)**: Client's reported feelings, mood scale (1-10).
- **O (Objective)**: Clinician observations, affect, speech patterns.
- **A (Assessment)**: Diagnostic impression / progress against goals.
- **P (Plan)**: Interventions used (CBT, ACT, Psychodynamic), assigned homework, next session date.
> **Security Note**: Notes are encrypted in the database with client-specific keys and are never exposed to the client or unauthorized staff.

### 4. Availability & Rate Configuration
- Set recurring weekly consultation hours (e.g., Mon–Thu 4:00 PM – 9:00 PM).
- Set buffer times between sessions (e.g., 10 minutes decompression).
- Set custom fee per session type (45 min, 60 min, or sliding scale).

# 04 · Client / Seeker Dashboard Specification

> **Step 1 Design Document**  
> Covers: User experience, calming interface hierarchy, session launchpad, therapist relationship card, and self-care tools.

---

## 🎯 Client Experience Objectives

1. **Emotional Sanctuary**: The UI must feel soothing, non-clinical, and compassionate (gentle typography, generous whitespace, soft neutral palette).
2. **Instant Clarity on "What Do I Do Next?"**:
   - If an appointment is coming up: bold countdown and 1-click `[ Join Session ]`.
   - If no appointment: 1-click `[ Book Session with Dr. Maya ]` or `[ Talk to an Available Therapist Now ]`.
3. **Control & Autonomy**: The client can easily reschedule, view homework/journal notes, and change privacy preferences without having to contact support.

---

## 🖥️ Layout & Navigation Structure

```
+---------------------------------------------------------------------------------------------------------+
| [Logo] psycBridge           My Care      Find Therapists      Resources       |  [Notifications] [Alex ▼]|
+---------------------------------------------------------------------------------------------------------+
| Main Sanctuary Canvas                                                                                   |
| ------------------------------------------------------------------------------------------------------- |
|                                                                                                         |
|  Good evening, Alex. 🌿                                                                                 |
|  "Take a breath. You don't have to carry it all today."                                                  |
|                                                                                                         |
|  +---------------------------------------------------------------------------------------------------+  |
|  | 🌟 UPCOMING APPOINTMENT                                                                           |  |
|  | Today at 04:00 PM (In 22 minutes) · 45-min Video Consultation                                     |  |
|  | With Dr. Maya Sen (Clinical Psychologist)                                                          |  |
|  |                                                                                                   |  |
|  | [ 🎥 Join Video Room (Opens in 17 mins) ]          [ 💬 Send Message to Dr. Maya ]  [ Reschedule ] |  |
|  +---------------------------------------------------------------------------------------------------+  |
|                                                                                                         |
|  +---------------------------------------+  +--------------------------------------------------------+  |
|  | 🩺 My Psychologist                    |  | 🧘 Daily Grounding & Journal                           |  |
|  |                                       |  |                                                        |  |
|  | [Avatar] Dr. Maya Sen, M.Phil Clinical|  | How is your mood right now?                            |  |
|  | Next available slot: Thursday 5:00 PM |  | [ 😔 Down ]  [ 😐 Neutral ]  [ 🌿 Calm ]  [ ⚡ Anxious ]|  |
|  | Specialty: Anxiety, CBT, Work Stress  |  |                                                        |  |
|  |                                       |  | [ ✍️ Open Today's Private Journal Entry ]              |  |
|  | [ Book Next Session ]                 |  | [ 🎧 2-min Box Breathing Exercise ]                    |  |
|  +---------------------------------------+  +--------------------------------------------------------+  |
|                                                                                                         |
|  +---------------------------------------------------------------------------------------------------+  |
|  | 📚 My Session History & Reflections                                                               |  |
|  | • Oct 18, 2026: Session #3 — Identified automatic negative thoughts (CBT Thought Record)          |  |
|  | • Oct 11, 2026: Session #2 — Sleep hygiene routine and breathing pacing                            |  |
|  | • Oct 04, 2026: Session #1 — Initial intake & goal setting                                        |  |
|  +---------------------------------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------------------------------+
```

---

## 📑 Core Modules of the Client Dashboard

### 1. The Welcome & Check-In Zone
- Soft emotional greeting tailored to time of day.
- Lightweight mood tap: Records daily emotional trajectory (saved locally/privately; client can choose to share the trend chart with their psychologist).

### 2. The Appointment Action Card
- High-contrast visual focus.
- Displays mode: Video, Audio, or Text Chat.
- In-browser pre-flight check: Verifies browser permissions for camera and microphone before the session starts so there is zero tech panic.
- Quick exit & emergency button always visible.

### 3. Psychologist Relationship Hub
- Keeps the connection with the client's therapist continuous, not transactional.
- Direct secure asynchronous messaging (for quick check-ins, homework questions, or rescheduling).

### 4. Grounding & Self-Care Tools
- Built-in interactive grounding tools (Box Breathing visualizer, 5-4-3-2-1 sensory grounding guide) for moments of acute panic or stress between sessions.
- Private client journal: completely client-owned, encrypted at rest.

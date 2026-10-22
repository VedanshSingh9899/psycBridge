# 02 · Landing Page Design Specification

> **Step 1 Design Document**  
> Covers: Information architecture, copy structure, section-by-section wireframes, and dual CTAs for Psychologists and Clients.

---

## 🎯 Strategic Purpose of the Landing Page

The landing page must balance two critical goals:
1. **Empathy & Trust for Clients**: Create an immediate sense of warmth, safety, clinical credibility, and zero-intimidation access to therapy.
2. **Professional Rigor for Psychologists**: Clearly communicate that this is a professional tele-psychology operating system with verified licensing, secure scheduling, and seamless client consultations.

---

## 📐 Page Structure & Section Breakdown

```mermaid
flowchart TD
    Nav["1. Top Navigation Bar (Dual Entry Points)"]
    Hero["2. Hero Section (Warm Headline + Primary Client CTA + Therapist Badge)"]
    TrustBar["3. Credential & Trust Badges (Verified RCI/Licenses, Encrypted)"]
    HowItWorksClient["4. How It Works for Clients (3 Simple Steps)"]
    TherapistValue["5. Dedicated Section for Psychologists (Practitioner Workspace Value)"]
    Specializations["6. Therapy Specializations (Anxiety, Depression, Trauma, Relationships)"]
    Testimonials["7. Real Stories & Clinical Impact"]
    Footer["8. Crisis Disclaimers, Helplines & Dual Links"]

    Nav --> Hero --> TrustBar --> HowItWorksClient --> TherapistValue --> Specializations --> Testimonials --> Footer
```

---

## 🖥️ Wireframe & Layout Specification

### 1. Navigation Bar
```
+-------------------------------------------------------------------------------------------------+
| [psycBridge Logo]   Find a Therapist   Specializations   About Us   |   [For Psychologists]  [Login]|
+-------------------------------------------------------------------------------------------------+
```
- **Left**: Brand logo + simple anchor navigation links.
- **Right**:
  - `[ For Psychologists ]` button (takes practitioners to registration / workspace).
  - `[ Log In ]` dropdown / modal (offers "Sign in as Client" or "Sign in as Psychologist").

---

### 2. Hero Section
```
+-------------------------------------------------------------------------------------------------+
|                                                                                                 |
|   MENTAL HEALTH CARE THAT MEETS YOU WHERE YOU ARE                                               |
|                                                                                                 |
|   Connect with licensed, verified psychologists for private,                                    |
|   evidence-based therapy on your schedule.                                                      |
|                                                                                                 |
|   [ 🌿 Find Your Psychologist Today ]       [ 🩺 I am a Licensed Practitioner -> ]              |
|                                                                                                 |
|   ✓ 100% Private & HIPAA Compliant   ✓ Verified Credentials   ✓ Zero Waiting-Room Stress        |
|                                                                                                 |
+-------------------------------------------------------------------------------------------------+
```
- **Primary Client CTA**: `Find Your Psychologist Today` -> routes to Client Registration / Matching Intake.
- **Secondary Practitioner CTA**: `I am a Licensed Practitioner` -> routes to Psychologist Registration.

---

### 3. How It Works (For Clients)
```
+-------------------------------------------------------------------------------------------------+
|                               HOW PSYCBRIDGE WORKS FOR YOU                                      |
|                                                                                                 |
|      [ Step 1: Tell Us What's Up ]       [ Step 2: Choose Your Match ]    [ Step 3: Begin Healing ]|
|   Answer 3 quick preference questions   Browse verified profiles,          1-on-1 private video,   |
|   or request instant matching.          specialties, and open slots.       voice, or text session. |
|                                                                                                 |
+-------------------------------------------------------------------------------------------------+
```

---

### 4. For Psychologists: "Practice Without Administrative Burnout"
```
+-------------------------------------------------------------------------------------------------+
|                                  BUILT FOR MODERN PSYCHOLOGISTS                                 |
|                                                                                                 |
|   Focus entirely on your clients. We handle the infrastructure.                                 |
|                                                                                                 |
|   • Verified Client Pipeline: Connect with motivated clients matched to your clinical specialty.|
|   • HIPAA & Tele-health Security: End-to-end encrypted video and clinical documentation.         |
|   • Calendar & Auto-Payments: Zero awkward billing conversations; automated payouts.            |
|                                                                                                 |
|   [ Apply to Join as a Psychologist ]                                                           |
|                                                                                                 |
+-------------------------------------------------------------------------------------------------+
```

---

### 5. Emergency Safety Banner & Footer
```
+-------------------------------------------------------------------------------------------------+
|  ⚠️ IF YOU ARE IN AN IMMEDIATE CRISIS: psycBridge is not an emergency hotline.                 |
|  Call National Emergency: 112 | Tele-MANAS: 14416 | Vandrevala Foundation: +91 9999 666 555     |
+-------------------------------------------------------------------------------------------------+
|  psycBridge © 2026                 Privacy Policy | Terms of Practice | Clinician Guidelines   |
+-------------------------------------------------------------------------------------------------+
```

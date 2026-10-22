# Step 1: Thinking & Design Workspace

> **Current Scope: Psychologist-First Platform Design**  
> All existing files and old ideas remain untouched. Previous docs are imported into [`imported_md/`](./imported_md/).  
> This directory houses the step-by-step thinking, UX wireframes, system models, and flow specifications.

---

## 🗺️ Step 1 Design Roadmap (In Exact Requested Order)

| Step | Design Specification | File | Focus |
|:---:|----------------------|------|-------|
| **1** | **Psychologist Registration** | [`02_DESIGNS/01_AUTH_AND_ONBOARDING_FLOWS.md`](02_DESIGNS/01_AUTH_AND_ONBOARDING_FLOWS.md#1-psychologist-registration-flow) | Multi-step credential onboarding, RCI/License verification, specialties |
| **2** | **Psychologist Login** | [`02_DESIGNS/01_AUTH_AND_ONBOARDING_FLOWS.md`](02_DESIGNS/01_AUTH_AND_ONBOARDING_FLOWS.md#2-psychologist-login-flow) | Secure clinician authentication, 2FA, session timeout protection |
| **3** | **Client / Seeker Registration** | [`02_DESIGNS/01_AUTH_AND_ONBOARDING_FLOWS.md`](02_DESIGNS/01_AUTH_AND_ONBOARDING_FLOWS.md#3-client--seeker-registration-flow) | Low-friction intake, alias/pseudonym support, privacy-first onboarding |
| **4** | **Client / Seeker Login** | [`02_DESIGNS/01_AUTH_AND_ONBOARDING_FLOWS.md`](02_DESIGNS/01_AUTH_AND_ONBOARDING_FLOWS.md#4-client--seeker-login-flow) | Rapid re-entry, password / OTP login |
| **5** | **Landing Page** | [`02_DESIGNS/02_LANDING_PAGE_DESIGN.md`](02_DESIGNS/02_LANDING_PAGE_DESIGN.md) | Dual-value proposition (Client therapy search & Psychologist practice hub) |
| **6** | **Psychologist Dashboard** | [`02_DESIGNS/03_PSYCHOLOGIST_DASHBOARD_DESIGN.md`](02_DESIGNS/03_PSYCHOLOGIST_DASHBOARD_DESIGN.md) | Schedule, live availability toggle, 1-click video room, SOAP case notes |
| **7** | **Client / Seeker Dashboard** | [`02_DESIGNS/04_CLIENT_DASHBOARD_DESIGN.md`](02_DESIGNS/04_CLIENT_DASHBOARD_DESIGN.md) | Calming sanctuary, next appointment card, therapist hub, mood tracker |

---

## 📁 Directory Layout

```
step1_design/
├── README.md                           # This blueprint & status tracker
├── 01_THINKING/                        # First-principles problem & persona models
│   ├── 01_VISION_AND_PROBLEM.md        # Psychologist-first platform value proposition
│   └── 02_USER_PERSONAS_AND_JOURNEYS.md# Psychologist vs. Client user journeys
├── 02_DESIGNS/                         # The 7 design blueprints
│   ├── 01_AUTH_AND_ONBOARDING_FLOWS.md # Steps 1-4: Registration & Login flows
│   ├── 02_LANDING_PAGE_DESIGN.md       # Step 5: Dual landing page layout & copy
│   ├── 03_PSYCHOLOGIST_DASHBOARD_DESIGN.md # Step 6: Clinician workspace
│   ├── 04_CLIENT_DASHBOARD_DESIGN.md   # Step 7: Client sanctuary workspace
│   ├── 01_SYSTEM_ARCHITECTURE.md       # Real-time WebRTC / WebSocket infrastructure
│   └── 03_DATA_AND_SECURITY_MODEL.md   # HIPAA/Tele-health privacy & clinical note encryption
└── imported_md/                        # Complete imported archive of previous markdown files
```

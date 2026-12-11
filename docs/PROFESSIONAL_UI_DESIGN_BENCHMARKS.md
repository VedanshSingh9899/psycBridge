# Real-World Professional Registration UI/UX Benchmarks (Cross-Industry)

> Compiled from production onboarding and KYC registration portals across **Healthcare**, **Fintech / Merchant KYC**, **Freelance Marketplaces**, **Local Services**, and **Creator / Expert SaaS** platforms.
> Purpose: Replace generic dark/purple AI templates with proven, high-trust production patterns, color palettes, typography scales, input boxes, and step layouts.

---

## 1. Cross-Industry Platform Breakdown (Palettes, Fonts & Box Designs)

### A. Healthcare & Doctor Onboarding

#### 1. Practo Pro (India — Doctors, Psychologists, Clinics)
- **Color Palette:**
  - Primary Navy: `#263077` (headers, structural anchors)
  - Accent Cyan: `#14BEF0` / `#2CB7DF` (CTAs, links, active tabs)
  - Canvas / Surface: `#FFFFFF` (cards) and `#F5FAFA` (soft clinical off-white canvas)
  - Ink: `#28328C` / `#333333`
- **Typography:** Camphor / Inter / Helvetica Neue (clean geometric sans-serif).
- **Box & Form Design:**
  - Single-column progressive disclosure on mobile; clean white card split-view on desktop.
  - Thin-bordered inputs (`border-radius: 8px`), specialty/location pickers, explicit clinic verification section, blocky rounded-corner action buttons.

#### 2. Zocdoc & Doctolib (US / EU — Physicians & Therapists)
- **Color Palette:**
  - Zocdoc Deep Medical Blue: `#002B49`, Canvas `#F4F6F8`, Cards `#FFFFFF`
  - Doctolib Deep Trust Blue/Teal: `#002366`, Verified Green `#059669`, Muted Helper Gray `#6B7280`, Light Gray Cards `#F9FAFB`
- **Typography:** Inter / SF Pro / Roboto (`24px–32px` tight-tracked headings, `14px` medium labels, `12px–13px` muted helper notes explaining *why* a license ID is required).
- **Box & Form Design:**
  - Left sidebar task checklist (`3 of 5 tasks complete`) + white centered form sheet.
  - 2-column desktop grids for paired short fields (`City` + `ZIP`, `First` + `Last`); clickable selection cards instead of giant dropdowns for practice modality.

---

### B. Fintech & KYC Identity Verification (High-Trust Document Flows)

#### 3. Stripe Connect (Global — Independent Contractors, Businesses, Creators)
- **Color Palette:**
  - Primary Ink / Deep Navy: `#0A2540`
  - Primary Accent: `#635BFF` (Electric Indigo)
  - Page Canvas: `#F6F8FA` (Cool neutral off-white — the gold standard for clean KYC forms)
  - Card Surface: `#FFFFFF` with `1px solid #E5E7EB` hairline border (minimal shadow, crisp separation)
  - Body / Labels: `#425466`, Placeholders: `#9CA3AF`
  - Feedback: Success `#059669` / `#10B981`, Error `#DC2626` on `#FEF2F2`
- **Typography:** Söhne / Inter (`20px–24px` weight `600` titles, `14px` weight `500` labels strictly *above* inputs, `12px` helper text, monospace for IDs/codes).
- **Box & Form Design:**
  - Centered card (`max-width: 540px–640px`) or persistent left milestone rail + white right panel.
  - Input height `40px–44px`, `border-radius: 6px–8px`, `1px solid #E5E7EB`, smooth `2px–3px` outer focus ring.
  - Real-time formatting + inline green checkmark icons inside verified fields.
  - KYC Upload Dropzones: `2px dashed #CBD5E1`, subtle `#F8FAFC` fill, explicit format/size hint (`PDF or JPG, Max 5 MB`).
  - Bottom footer bar separated by hairline rule (`Back` text/ghost left, primary `Save & Continue` with spinner right).

#### 4. Razorpay Partner / Merchant KYC (India — PAN, Aadhaar, Bank, Establishment)
- **Color Palette:**
  - Header / Authority Navy: `#0C2340`
  - Tech Cobalt Accent: `#3399CC`
  - Canvas: `#F8FAFC`, Cards: `#FFFFFF`
  - Text: `#111827` headings, `#4B5563` labels
- **Typography:** Inter / Poppins.
- **Box & Form Design:**
  - Milestone stepper (`1. Business Details → 2. Owner KYC → 3. Bank Account`).
  - Auto-uppercase formatting for statutory IDs (PAN/GSTIN/IFSC), contextual tooltips ("Why we ask for this"), and clear inline error banners.

---

### C. Freelance & Expert Marketplaces

#### 5. Upwork & Fiverr Pro (Global — Consultants, Engineers, Designers, Writers)
- **Color Palette:**
  - **Upwork:** Action Green `#14A800` / `#108A00`, Canvas `#F4F5F7`, Card `#FFFFFF`, Ink `#0D1116`, Muted `#5E6D55`
  - **Fiverr:** Emerald `#1DBF73`, Canvas `#FAFAFA`, Ink `#222325`, Warning/Badge `#FF7640`
- **Typography:** Inter / Plus Jakarta Sans (`24px` bold `700` step headers, `13px` semibold `600` labels, `14px` input text).
- **Box & Form Design:**
  - Centered white card (`max-width: 640px–720px`, soft `0 20px 25px -5px rgba(0,0,0,0.05)` elevation, `16px` radius).
  - Clickable visual category cards instead of cluttered dropdowns.
  - Subtle **"Draft saved automatically"** indicator in header + `Step X of Y` progress bar to stop user drop-off.

#### 6. Topmate (India — Consultants, Mentors, Coaches, Creators)
- **Color Palette:**
  - Light Surface `#FFFFFF`, Slate Text `#0F172A`, Crisp Hairline Borders `#E2E8F0`
  - Interactive Blue/Violet Accents (`#3B82F6` / `#0F172A` high-contrast primary actions)
- **Typography:** Inter / Plus Jakarta Sans / Outfit (strong weight contrast).
- **Box & Form Design:**
  - Centered onboarding box with pill-shaped expertise/topic tags, handle claim inputs (`topmate.io/...`), and modular calendar/payout blocks.

---

### D. Local Services, Hosts & Scheduling SaaS

#### 7. Urban Company Partner (India — Home & Wellness Professionals)
- **Color Palette:**
  - Primary Violet: `#6E42E5`, Soft Wash `#F5F2FD`, Lavender `#C5B4F5`
  - Canvas `#FFFFFF`, Bands `#F5F5F5`, Ink `#0F0F0F`, Body `#545454`, Success `#07794C`
- **Typography:** Inter / System Sans scaled for dense mobile viewports.
- **Box & Form Design:**
  - Phone + OTP fast gate → GPS city/zone detection → thick-bordered selection chips → sticky bottom `Continue` button.

#### 8. Airbnb Host & Cal.com / Notion (Minimalist SaaS Precision)
- **Color Palette:**
  - **Cal.com / Notion:** Pure White `#FFFFFF`, Crisp Ink/CTA `#111111`, Subtle Input/Box Surface `#F7F7F7` / `#FAFAFA`, Hairline Border `#DDDDDD`, Sharp Focus Border `#111111`, Secondary Ink `#6A6A6A`.
  - **Airbnb Host:** Coral Accent `#FF385C` on `#FFFFFF` / `#F7F7F7` with `#222222` ink and `2px` active selection borders (`#FFF8F9` selected fill).
- **Typography:** Inter + Monospace (`SF Mono` / `IBM Plex Mono`) for step numbers and codes.
- **Box & Form Design:**
  - Rigid **8pt spacing grid** (`4, 8, 12, 16, 24, 32px`).
  - Selection cards: resting `1px solid #DDDDDD`, hover `#6A6A6A`, selected `2px solid` primary border with corner check.
  - Crisp `10px` radius buttons (`Back` outlined white button left, solid primary CTA right) divided by a `1px` border line.

---

## 2. Common UI Laws Across ALL Real-World Professional Sites

1. **Light, Calm, High-Contrast Canvas (`#F6F8FA` / `#FFFFFF`)**
   - *Zero* production KYC/onboarding portals (Stripe, Practo, Zocdoc, Upwork, Urban Company, Razorpay, Airbnb, Cal.com) use dark-purple neon gradients for multi-step registration forms. Light neutral canvases (`#F6F8FA`) paired with white `#FFFFFF` cards maximize form readability and institutional trust.
2. **Hairline Borders Over Heavy Drop Shadows**
   - Modern registration containers use `1px solid #E2E8F0` (or `#DDDDDD`) and subtle 1–4px shadows rather than glowing dark borders.
3. **Persistent Left Step Rail (Desktop) + Linear Top Bar (Mobile)**
   - Stripe Connect / Zocdoc / Doctolib style: showing all 5 steps in a clean left sidebar (`1. Personal`, `2. Verify Contact`, `3. Credentials`, `4. Practice & Address`, `5. Documents`) keeps long professional applications feeling structured and predictable.
4. **Crisp Rectangular Inputs (`42px–44px` height, `6px–8px` radius)**
   - Clean label positioned strictly **above** the input, plain `*` for required, muted `(Optional)` inline in normal gray text — never loud uppercase badges slapped on every field.
5. **Monospace Only for Codes, PINs, Phones & Registration IDs**
   - `IBM Plex Mono` / `SF Mono` for OTP digits, `+91` phone numbers, 6-digit PINs, RCI CRR numbers, and SMC/NMC IDs prevents visual misreading (Stripe & Razorpay pattern).
6. **Split Footer Navigation (`Back` Left, Primary CTA Right)**
   - Separated by a clean `1px` top border inside the card.

---

## 3. Compiled Design System Chosen for `psycBridge` Practitioner Onboarding

Combining **Stripe Connect** (layout clarity & KYC boxes), **Zocdoc / Practo Pro** (clinical trust), and **Cal.com** (crisp borders & spacing):

| Token | Hex / Value | Role |
| :--- | :--- | :--- |
| `--pb-canvas` | `#F6F8FA` | Page background (neutral cool off-white, zero glare) |
| `--pb-card` | `#FFFFFF` | Main form card & input background |
| `--pb-subtle` | `#F8FAFC` / `#F1F5F9` | Secondary panels, dropzone backgrounds, optional blocks |
| `--pb-ink` | `#0A2540` | Headings, primary text, high-authority titles (Stripe/Zocdoc navy) |
| `--pb-body` | `#334155` | Form labels & body copy |
| `--pb-muted` | `#64748B` | Helper copy, subtitles, `(Optional)` markers |
| `--pb-border` | `#E2E8F0` / `#CBD5E1` | Hairline container borders & resting input borders |
| `--pb-primary` | `#0F5257` (hover `#0B3F43`) | Deep clinical teal-slate for primary buttons & active steps |
| `--pb-verified` | `#059669` on `#ECFDF5` | Verified OTP badge, checkmarks, active license pre-check |
| `--pb-error` | `#DC2626` on `#FEF2F2` | Validation messages & required alerts |
| **Fonts** | `Inter` + `IBM Plex Mono` | Clean UI sans-serif + tabular monospace for IDs/OTPs/fees |
| **Input Geometry** | `h-11` (`44px`), `rounded-lg` (`8px`) | Crisp rectangular controls with subtle focus ring |

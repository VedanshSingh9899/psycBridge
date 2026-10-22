# CODEBASE CONTEXT & SEMANTIC VECTOR INDEX
> **Repository:** psycBridge (`d:\psycBridge`)  
> **Purpose:** Single-source architectural context, symbol map, and dense semantic vector chunks for AI agents (Gemini, Claude, GPT, Cursor, Copilot) to query without burning tokens.  
> **Format:** Human-readable Markdown with structured `[VECTOR-CHUNK: <ID>]` anchors, dense semantic vectors, exact file paths, line references, and contracts.

---

## 🧭 Master Quick Navigation Matrix

| Topic / Concern | Vector Chunk ID | Key File Places | Primary Symbols / Routes |
| :--- | :--- | :--- | :--- |
| **System Overview & Mission** | `CHUNK:SYS_OVERVIEW` | `README.md`, `INDEX.md` | Uber/Urban Company for Indian mental health, Talk Now (P1), Care Graph (P2) |
| **Runtime Config & Tunables** | `CHUNK:CONFIG_ENV` | `backend/src/config.js`, `.env.example`, `docker-compose.yml` | Port 3000, 19-23h IST, 24h free window, 8m wrap, 10m close, 50 cap |
| **PostgreSQL Schema (Truth)** | `CHUNK:DB_SCHEMA_PG` | `backend/schema.sql`, `backend/src/common/db.js` | `devices`, `cases`, `sessions`, `messages`, `listener_presence` |
| **Redis Live Routing Layer** | `CHUNK:LIVE_REDIS` | `backend/src/common/live.js` | `pb:queue:talk-now` (LIST), `pb:listeners:online` (ZSET), `pb:free:device:{uuid}` |
| **Express App & Coordinator** | `CHUNK:BACKEND_APP` | `backend/src/app.js`, `backend/src/index.js` | `GET /api/v1/health`, `GET /api/v1/coordinator/queue` |
| **Talk Now Module (Join/Triage)** | `CHUNK:MOD_TALK_NOW` | `backend/src/modules/talk-now/routes.js`, `service.js` | `POST /talk-now/join`, `GET /talk-now/status`, `POST /talk-now/triage` |
| **Session Module (Chat/End)** | `CHUNK:MOD_SESSION` | `backend/src/modules/session/routes.js`, `service.js` | `POST /availability`, `POST /talk-now/accept`, `/session/:id/messages`, `/sessions/:id/end` |
| **Vite React Frontend SPA** | `CHUNK:FE_VITE_REACT` | `frontend/src/App.jsx`, `frontend/src/api.js` | Seeker flow, Pro desk, Coordinator, Subdomain/param routing |
| **Next.js 14 App Router UI** | `CHUNK:FE_NEXTJS_WEB` | `web/app/**`, `web/components/**`, `web/lib/api.ts` | `/seeker`, `/listener`, `/admin`, `/professional/login`, `/register` |
| **State Machines & Invariants** | `CHUNK:STATE_INVARIANTS` | `docs/specs/DesignER.md`, `docs/specs/requirements.md` | Case statuses, Triage high-risk branch, Expiry sweeps, Rate limiting |
| **Infrastructure & Docker** | `CHUNK:INFRA_DOCKER` | `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `web/Dockerfile` | Postgres 18 Alpine, Redis 7 Alpine, Node backend, Vite nginx, Next web |

---

<!-- ================================================================= -->
<!-- VECTOR CHUNKS: SEMANTIC RETRIEVAL READY                           -->
<!-- ================================================================= -->

### [VECTOR-CHUNK: CHUNK:SYS_OVERVIEW]
- **Semantic Keywords / Vectors:** `mental-health`, `psycBridge`, `teletherapy`, `anonymous`, `india-stigma`, `talk-now`, `care-graph`, `circles`, `referral-hops`, `stealth-privacy`, `founder-thesis`
- **File Places:**
  - `README.md` (L1-36): Mission, 3-min connection, 8-10 min free session, doctor circles.
  - `INDEX.md` (L1-69): Master index linking specs, tests, pitch, and guides.
  - `docs/PHASES.md`: Phase 1 (Talk Now live chat) vs Phase 2 (Circles, Briefs, Care Graph) vs Phase 3 (Payments, Chanda).
  - `docs/specs/requirements.md`: FR-01 through FR-53, NFR-01 through NFR-11.
- **Architectural Context:**
  psycBridge solves high-friction mental health care in India. Users get 1-tap anonymous entry (no phone/email/password required in Phase 1). Users get one free 8–10 minute chat/audio session per 24 hours. Cases stay owned by one anchor professional; if referred, briefs hop doctor-to-doctor (max 3 hops) within trusted peer Circles rather than abandoning the patient.

---

### [VECTOR-CHUNK: CHUNK:CONFIG_ENV]
- **Semantic Keywords / Vectors:** `config`, `environment-variables`, `ports`, `operating-hours`, `session-limits`, `queue-cap`, `talk-hours-ist`, `burn-expiry`
- **File Places:**
  - `backend/src/config.js` (L1-14):
    - `port`: `process.env.PORT || 3000`
    - `databaseUrl`: `process.env.DATABASE_URL || "postgres://postgres@localhost:5432/psycbridge"`
    - `redisUrl`: `process.env.REDIS_URL || "redis://localhost:6379"`
    - `talkHours`: `{ start: 19, end: 23, tz: "Asia/Kolkata" }` (7:00 PM to 11:00 PM IST)
    - `freeWindowSec`: `86400` (1 free session / device / 24h)
    - `sessionWrapMin`: `8` (warning trigger), `sessionMaxMin`: `10` (hard cutoff)
    - `queueCap`: `50` (overflow returns 429 `QUEUE_FULL`)
    - `queueTimeoutMin`: `15` (offers book-later / SOS if wait exceeds 15m)
    - `messageExpiryH`: `48` (auto-burn TTL for chat messages)
  - `.env.example` & `.env`: Local Docker credentials (`POSTGRES_PASSWORD`, `DATABASE_URL`, `REDIS_URL`).
  - `docker-compose.yml`: Ports `3000` (backend), `5173` (Vite frontend), `3001` (Next.js web).

---

### [VECTOR-CHUNK: CHUNK:DB_SCHEMA_PG]
- **Semantic Keywords / Vectors:** `postgresql`, `database-schema`, `ddl`, `tables`, `devices`, `cases`, `sessions`, `messages`, `listener_presence`, `indexes`, `triggers`, `persistence`, `pgcrypto`
- **File Places:**
  - `backend/schema.sql` (L1-77): Complete Postgres DDL.
  - `backend/src/common/db.js` (L1-56): Node `pg.Pool`, query helper, sweeper `setInterval`.
- **Database Tables & Constraints:**
  1. `devices`:
     - `device_uuid TEXT PRIMARY KEY` (freeform client string in P1 like `browser-xyz`, UUID in P2).
     - `nickname VARCHAR(24) NOT NULL`, `lang VARCHAR(8) NOT NULL DEFAULT 'hi' CHECK (lang IN ('hi','en'))`.
     - `gender_pref VARCHAR(16)`, `last_free_at TIMESTAMPTZ`, `created_at TIMESTAMPTZ DEFAULT now()`.
  2. `cases`:
     - `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`.
     - `anon_device_uuid TEXT NOT NULL REFERENCES devices(device_uuid) ON DELETE CASCADE`.
     - `nickname VARCHAR(24)`, `lang VARCHAR(8)`, `gender_pref VARCHAR(16)`.
     - `risk VARCHAR(8) NOT NULL DEFAULT 'low' CHECK (risk IN ('low','med','high'))`.
     - `status VARCHAR(16) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','in_talk','post_help','owned','referring','transferred','stabilize','closed','stuck'))`.
     - `session_id UUID`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`.
     - Trigger: `trg_cases_touch` auto-updates `updated_at`.
     - Indexes: `idx_cases_status_created (status, created_at)`, `idx_cases_device (anon_device_uuid)`.
  3. `sessions`:
     - `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`.
     - `case_id UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE`.
     - `listener_id TEXT NOT NULL` (e.g. `listener-1`).
     - `channel VARCHAR(16) NOT NULL DEFAULT 'chat' CHECK (channel IN ('chat','audio'))`.
     - `started_at TIMESTAMPTZ`, `ended_at TIMESTAMPTZ`, `duration_sec INT`, `helped_vote BOOLEAN`.
     - Index: `idx_sess_case (case_id)`.
  4. `messages`:
     - `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`.
     - `session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE`.
     - `sender VARCHAR(16) NOT NULL CHECK (sender IN ('seeker','listener'))`.
     - `body_encrypted TEXT NOT NULL` (stores plaintext in Phase 1, encrypted in Phase 2).
     - `created_at TIMESTAMPTZ`, `expires_at TIMESTAMPTZ DEFAULT now() + INTERVAL '48 hours'`.
     - Sweeper: `db.startSweepers()` deletes rows where `expires_at <= now()` hourly.
     - Indexes: `idx_msg_sess_created (session_id, created_at)`, `idx_msg_expiry (expires_at)`.
  5. `listener_presence` (Legacy fallback table; live state managed via Redis ZSET).

---

### [VECTOR-CHUNK: CHUNK:LIVE_REDIS]
- **Semantic Keywords / Vectors:** `redis`, `ephemeral-state`, `in-memory`, `live-routing`, `presence-heartbeat`, `fifo-queue`, `rate-limit`, `free-device-window`
- **File Places:**
  - `backend/src/common/live.js` (L1-112): Redis client connection and routing primitives.
- **Keys & Data Structures:**
  - `pb:listeners:online` (ZSET):
    - `member`: `listener_id`
    - `score`: Epoch millisecond timestamp of last heartbeat.
    - Pruned automatically: entries older than `STALE_MS = 90000` (90 sec) removed via `zRemRangeByScore`.
    - Methods: `heartbeat(listener_id)`, `onlineCount()`, `onlineList()`.
  - `pb:queue:talk-now` (LIST):
    - FIFO list of `case_id` strings.
    - Pushed on join: `rPush(Q, case_id)`.
    - Removed on accept: `lRem(Q, 0, case_id)`.
    - Rank / Position lookup: `lPos(Q, case_id)` (+1 for 1-based index).
    - Self-healing: `queueRankOrPush(case_id)` restores lost queue item on Redis restart.
  - `pb:free:device:{uuid}` (STRING):
    - Key created via `SET pb:free:device:{uuid} "1" NX EX 86400`.
    - Enforces 1 free session per device per 24 hours.
    - Rejection throws HTTP 429 `code: FREE_LIMIT` with remaining TTL `retry_after_sec`.
    - Rollback: `releaseFree(uuid)` releases lock if DB transaction fails during `join()`.

---

### [VECTOR-CHUNK: CHUNK:BACKEND_APP]
- **Semantic Keywords / Vectors:** `express-server`, `middleware`, `cors`, `coordinator-queue`, `healthcheck`, `json-body-parser`, `error-handling`
- **File Places:**
  - `backend/src/app.js` (L1-49): Express application initialization.
  - `backend/src/index.js` (L1-32): Process startup, DB check, Redis connect, sweeper start.
- **Top-Level Endpoints:**
  - `GET /api/v1/health`: Returns `{ ok: true, phase: 1, scope: "talk-now", time: ISO }`.
  - `GET /api/v1/coordinator/queue`: Live admin view querying Redis `queueList()` and enriching from Postgres `cases` table:
    ```json
    {
      "queue_len": 2,
      "online_listeners": ["listener-1"],
      "cases": [{ "id": "...", "nickname": "...", "risk": "low", "status": "queued" }]
    }
    ```
    Filters out high-risk and non-queued cases.

---

### [VECTOR-CHUNK: CHUNK:MOD_TALK_NOW]
- **Semantic Keywords / Vectors:** `talk-now`, `join-flow`, `queue-entry`, `triage`, `high-risk-sos`, `eta-calculation`, `operating-hours-check`
- **File Places:**
  - `backend/src/modules/talk-now/routes.js` (L1-36): Router mapping for join, status, triage.
  - `backend/src/modules/talk-now/service.js` (L1-119): Business logic for queue admission and risk triage.
- **API Contracts:**
  1. `POST /api/v1/talk-now/join`
     - **Input:** `{ device_uuid: string, nickname?: string, lang?: "hi"|"en", gender_pref?: string }`
     - **Validation:** `device_uuid` required; `lang` must be `"hi"` or `"en"`.
     - **Guard:** Checks `queueLen() < queueCap` (50), else 429 `QUEUE_FULL`.
     - **Lock:** Calls `live.reserveFree(device_uuid, 86400)`.
     - **DB:** Upserts `devices`, inserts row into `cases (status='queued')`.
     - **Output:** `{ case_id, nickname, position, online_count, eta_min, hours_open, next_slot }`.
  2. `GET /api/v1/talk-now/status?case_id=<UUID>`
     - **Output:** `{ case_id, status, position, online_count, eta_min, hours_open, next_slot, risk, session_id, sos: [{ name, phone }] }`.
     - Note: `position = 0` if accepted or high-risk.
  3. `POST /api/v1/talk-now/triage`
     - **Input:** `{ case_id: string, unsafe_self: "yes" | "no" | "skip" }`
     - **Logic:**
       - `"yes"`: Sets `cases.risk = 'high'`, removes case from Redis queue, returns `{ action: "sos", helplines: [...], auto_page: true }`.
       - `"no"`: Sets `cases.risk = 'low'`, keeps in queue, returns `{ action: "queue" }`.
       - `"skip"` / default: Risk remains unchanged, returns `{ action: "queue" }`.

---

### [VECTOR-CHUNK: CHUNK:MOD_SESSION]
- **Semantic Keywords / Vectors:** `session-lifecycle`, `listener-accept`, `chat-messages`, `heartbeat`, `end-session`, `helped-vote`, `post-help-offers`
- **File Places:**
  - `backend/src/modules/session/routes.js` (L1-39): Heartbeat, accept, messages, end endpoints.
  - `backend/src/modules/session/service.js` (L1-93): Session state transitions and message persistence.
- **API Contracts:**
  1. `POST /api/v1/availability`
     - **Input:** `{ listener_id?: string }` (defaults to `"listener-1"`).
     - **Output:** `{ online_count: number, queue_len: number }`.
  2. `POST /api/v1/talk-now/accept` *(Route quirk: defined in session router, mounted under `/api/v1`)*
     - **Input:** `{ case_id: string, listener_id?: string, channel?: "chat"|"audio" }`
     - **Logic:** Locks case row with `FOR UPDATE`. If `risk === 'high'`, returns 409 conflict. Updates `cases.status = 'in_talk'`, creates `sessions` record, updates `cases.session_id`. Removes case from Redis queue.
     - **Output:** `{ session_id, alias, lang, risk, wrap_at_min: 8, close_at_min: 10 }`.
  3. `GET /api/v1/session/:id/messages`
     - **Output:** `{ session_id, messages: [{ id, sender, body, created_at, expires_at }] }`. Filters `expires_at > now()`.
  4. `POST /api/v1/session/:id/messages`
     - **Input:** `{ sender: "seeker"|"listener", body: string }` (max 2000 chars).
     - **Output:** Newly inserted message object with 48h expiry.
  5. `POST /api/v1/sessions/:id/end` *(Route quirk: plural `/sessions/:id/end`)*
     - **Input:** `{ helped_vote?: boolean }`
     - **Logic:** Updates `sessions.ended_at = now()`, calculates `duration_sec`, stores `helped_vote`, sets `cases.status = 'post_help'`.
     - **Output:** `{ session_id, duration_sec, helped_vote, next: ["reminder_optional", "create_account_optional", "book_again_optional"] }`.

---

### [VECTOR-CHUNK: CHUNK:FE_VITE_REACT]
- **Semantic Keywords / Vectors:** `frontend-vite`, `react-spa`, `subdomain-routing`, `seeker-view`, `listener-desk`, `coordinator-dashboard`, `timer-polling`
- **File Places:**
  - `frontend/src/App.jsx` (L1-1244): Complete multi-role application.
  - `frontend/src/api.js` (L1-74): REST API client with error mapping (`friendlyJoinError`).
  - `frontend/src/components/Navbar.jsx`: Top navigation and mode switcher.
- **Architecture & Portals:**
  - Routes based on `window.location.hostname` or query parameter `?app=`:
    - `seeker`: Seeker Talk Now interface (`step`: `join` -> `triage` -> `queue` -> `chat` -> `done`).
    - `pro`: Listener Desk (`pro.localhost:5173`) with listener presence heartbeat, FIFO queue display, case accept button, two-way chat with 8m wrap warning and 10m cutoff.
    - `admin`: Coordinator dashboard (`admin.localhost:5173`) protected by demo passcode `admin-123`, inspecting real-time queue and listener counts.
  - Polling interval: 2000ms for queue status and message sync.

---

### [VECTOR-CHUNK: CHUNK:FE_NEXTJS_WEB]
- **Semantic Keywords / Vectors:** `nextjs-app-router`, `web-portal`, `tailwind-v4`, `shadcn-ui`, `seeker-portal`, `listener-desk-next`, `professional-auth`, `admin-portal`
- **File Places:**
  - `web/app/seeker/page.tsx` & `web/components/seeker-home.tsx`: Modern seeker landing page, Talk Now modal, audio pause exercises, safety check, and active chat interface.
  - `web/app/listener/page.tsx` & `web/components/listener-desk.tsx`: Professional desk featuring availability toggle, live case queue cards, triage risk badges, active session chat panel, and referral handoff mocks.
  - `web/app/admin/page.tsx` & `web/components/admin-dashboard.tsx`: Administrative overview with system stats, queue wait timers, and active listener telemetry.
  - `web/app/professional/login/page.tsx`, `register/page.tsx`, `web/components/professional-login.tsx`, `professional-otp.tsx`, `professional-register.tsx`: Phone/OTP authentication workflows for psychologists and psychiatrists (Urban Company model).
  - `web/lib/api.ts` (L1-150): Full TypeScript client with typed interfaces (`JoinRes`, `StatusRes`, `TriageRes`, `AcceptRes`, `QueueRes`, `ChatMsg`) and local storage device UUID persistence.

---

### [VECTOR-CHUNK: CHUNK:STATE_INVARIANTS]
- **Semantic Keywords / Vectors:** `state-machine`, `case-lifecycle`, `invariants`, `edge-cases`, `privacy-rules`, `safety-escalation`
- **Core Rules:**
  1. **Anonymity First:** Seeker devices never supply names, phone numbers, or passwords during Phase 1. Nicknames are auto-generated (e.g. `CalmFox42`).
  2. **1 Free Session / 24 Hours:** Guarded atomically in Redis via `SET NX EX 86400`. If violated, returns HTTP 429 with `retry_after_sec`.
  3. **High-Risk Triage Isolation:** If a user selects `unsafe_self: "yes"`, the case status becomes `stabilize`/`high-risk`, the case is **immediately evicted from the normal queue**, and the user receives emergency SOS helpline numbers (AASRA, Vandrevala Foundation, Tele-MANAS). Listeners cannot accept high-risk cases via normal queue accept (enforced by 409 check in `accept`).
  4. **Strict Session Timeouts:** Free sessions wrap conversationally at minute 8 (`wrap_at_min: 8`), and are bounded at minute 10 (`close_at_min: 10`).
  5. **Data Ephemerality (Burn Sweeper):** All chat message rows have an `expires_at` column set to `created_at + 48 hours`. Background interval cleans expired messages automatically.

---

### [VECTOR-CHUNK: CHUNK:INFRA_DOCKER]
- **Semantic Keywords / Vectors:** `docker-compose`, `containers`, `microservices`, `networking`, `volumes`, `healthchecks`
- **Service Topography:**
  - `postgres`: Container `postgres:18-alpine`, port 5432 internal, mounted volume `pgdata`, initializes `backend/schema.sql`.
  - `redis`: Container `redis:7-alpine`, port 6379 internal, mounted volume `redisdata`, runs `--appendonly yes`.
  - `backend`: Node 18 Express, exposed on host port `3000:3000`. Connects to `postgres:5432` and `redis:6379`.
  - `frontend`: Vite React built with Nginx, exposed on host port `5173:80`. Connects to `http://localhost:3000/api/v1`.
  - `web`: Next.js 14 App Router, exposed on host port `3001:3000`. Connects to `http://localhost:3000/api/v1`.

---

## 🗂️ File Tree to Vector Chunk Reference

```text
d:\psycBridge/
├── CODEBASE_CONTEXT.md                <-- [THIS FILE: Master Semantic Index]
├── CODEBASE_CHUNKS.json               <-- [Vector Ingestion Dataset]
├── llms.txt                           <-- [Standard LLM Crawl Manifest]
├── INDEX.md                           <-- Spec index & doc pointer
├── README.md                          <-- Project vision & pitch
├── docker-compose.yml                 <-- [CHUNK:INFRA_DOCKER]
├── .env.example                       <-- [CHUNK:CONFIG_ENV]
│
├── backend/
│   ├── schema.sql                     <-- [CHUNK:DB_SCHEMA_PG] (PostgreSQL DDL)
│   ├── src/
│   │   ├── app.js                     <-- [CHUNK:BACKEND_APP] (Express routes & CORS)
│   │   ├── config.js                  <-- [CHUNK:CONFIG_ENV] (Tunables & timing)
│   │   ├── index.js                   <-- [CHUNK:BACKEND_APP] (Server boot & sweepers)
│   │   ├── common/
│   │   │   ├── db.js                  <-- [CHUNK:DB_SCHEMA_PG] (PG Pool & sweeper)
│   │   │   ├── live.js                <-- [CHUNK:LIVE_REDIS] (Redis queue & presence)
│   │   │   └── store.js               <-- Nickname generator & date helpers
│   │   └── modules/
│   │       ├── talk-now/
│   │       │   ├── routes.js          <-- [CHUNK:MOD_TALK_NOW] (/join, /status, /triage)
│   │       │   └── service.js         <-- [CHUNK:MOD_TALK_NOW] (Join/Triage logic)
│   │       └── session/
│   │           ├── routes.js          <-- [CHUNK:MOD_SESSION] (/accept, /messages, /end)
│   │           └── service.js         <-- [CHUNK:MOD_SESSION] (Chat & lifecycle)
│
├── frontend/
│   ├── src/
│   │   ├── api.js                     <-- [CHUNK:FE_VITE_REACT] (Vite API client)
│   │   ├── App.jsx                    <-- [CHUNK:FE_VITE_REACT] (All 3 portals in Vite)
│   │   └── components/Navbar.jsx      <-- [CHUNK:FE_VITE_REACT]
│   └── vite.config.js                 <-- Dev server configuration
│
├── web/
│   ├── lib/
│   │   └── api.ts                     <-- [CHUNK:FE_NEXTJS_WEB] (Typed client & interfaces)
│   ├── components/
│   │   ├── seeker-home.tsx            <-- [CHUNK:FE_NEXTJS_WEB] (Seeker portal UI)
│   │   ├── listener-desk.tsx          <-- [CHUNK:FE_NEXTJS_WEB] (Doctor/Listener desk)
│   │   ├── admin-dashboard.tsx        <-- [CHUNK:FE_NEXTJS_WEB] (Admin monitoring)
│   │   ├── professional-login.tsx     <-- [CHUNK:FE_NEXTJS_WEB] (OTP login UI)
│   │   ├── professional-otp.tsx       <-- [CHUNK:FE_NEXTJS_WEB] (OTP verification)
│   │   └── professional-register.tsx  <-- [CHUNK:FE_NEXTJS_WEB] (Pro registration)
│   └── app/
│       ├── page.tsx                   <-- Landing redirect
│       ├── seeker/page.tsx            <-- Seeker page
│       ├── listener/page.tsx          <-- Listener desk page
│       └── admin/page.tsx             <-- Admin dashboard page
│
└── docs/
    ├── API.md                         <-- Verified API contract
    ├── HOW-TO-RUN.md                  <-- Setup & reproduction guide
    ├── SEED.md                        <-- Demo seed guide & script
    └── specs/
        ├── requirements.md            <-- FRs & NFRs specification
        ├── design.md                  <-- System design & module topology
        └── DesignER.md                <-- Entity-Relationship & Security model
```

# HOW-TO-RUN — psycBridge Phase 1.5

> Goal: full stack running locally in ~5 min. Docker path needs no local
> Postgres/Redis/passwords — everything ships in `docker-compose.yml`.

## 1. Prerequisites

- **Docker Desktop** (running) — check with `docker info`
- **Node.js 18+** — only for the local-dev path (§3); check with `node -v`
- A browser (Chrome/Edge)
- Ports **3000** (backend), **5173** (frontend) and **3001** (web) free

## 2. Run everything (Docker — recommended)

```powershell
cd D:\psycBridge
Copy-Item .env.example .env -Force   # once; edit POSTGRES_PASSWORD if you like
docker compose up -d --build
```

You should see 4 containers `Up`:

```
docker ps --format "{{.Names}} {{.Status}}"
# psycbridge-postgres-1 (healthy) — PG 18, truth: devices/cases/sessions/messages
# psycbridge-redis-1 (healthy)    — live routing: presence, queue, free-window
# psycbridge-backend-1            — http://localhost:3000
# psycbridge-frontend-1           — http://localhost:5173 (+ pro./admin. subdomains)
```

Verify:

```powershell
Invoke-RestMethod http://localhost:3000/api/v1/health
# @{ok=True; phase=1; scope=talk-now; time=...}
```

Open the 3 links (1 codebase, hostname decides the site):

| URL | Site |
|-----|------|
| `http://localhost:5173/` | seeker — Talk Now |
| `http://pro.localhost:5173/` | listener desk — OTP login (demo code `123456`, or bypass) |
| `http://admin.localhost:5173/` | coordinator — passcode `admin-123` |

No hosts-file edit needed — Chrome/Edge resolve `*.localhost` to loopback.
`?app=seeker|pro|admin` overrides the hostname routing anywhere.

Data **persists** across restarts (named volumes `pgdata`, `redisdata`).
Wipe it: `docker compose down -v`. Logs: `docker compose logs -f backend`.

### Click-path in the UI

1. **Talk Now** (seeker tab) → join → triage → queue (`No`/`Skip` stay queued, `Yes` → SOS)
2. **Pro link**: login → Available → **Accept next** → chat 8–10 min → End → after-screen (follow-up / notes / Full)
3. **Chat** poll 2 s both sides · wrap script at 8 min · 👍/👎 vote on seeker side

## 3. Run without Docker (local dev)

Needs local Postgres 16+ and Redis 6+ running.

```powershell
# backend
$env:DATABASE_URL = "postgres://postgres:<pwd>@localhost:5432/psycbridge"
$env:REDIS_URL = "redis://localhost:6379"   # default, optional
psql -h localhost -U postgres -c "CREATE DATABASE psycbridge;"
psql -h localhost -U postgres -d psycbridge -f backend/schema.sql
cd backend; npm install; npm run dev        # -> http://localhost:3000

# frontend (second terminal)
cd frontend; npm install; npm run dev -- --host --port 5173
```

Backend fails fast on boot if PG or Redis is unreachable (see the hint it prints).

## 4. Design mockup previews (Next.js `web` app)

Every HTML mockup from `step1_design/02_DESIGNS/mockups/` has been ported to
React + Tailwind in `web/components/designs/`, previewable at the routes below.

```powershell
cd web; npm install; npm run dev   # -> http://localhost:3001
```

In Docker (already the case): `docker compose up -d --build web` exposes it at
`http://localhost:3001`. Point it at a local backend with
`web/.env.local` → `NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1`.

| URL | Ported mockup |
|-----|---------------|
| `http://localhost:3001/designs` | index of all design ports |
| `http://localhost:3001/designs/client-talk-now` | `client_talk_now.html` — 0-click Talk Now, queue, post-help |
| `http://localhost:3001/designs/client-auth` | `client_auth.html` — sanctuary register / sign-in |
| `http://localhost:3001/designs/psychologist-registration` | `psychologist_registration.html` — 5-step wizard |
| `http://localhost:3001/designs/psychologist-login` | `psychologist_login.html` — Password / Quick-OTP |
| `http://localhost:3001/designs/psychologist-dashboard` | `psychologist_dashboard.html` — Clinician OS (provisional/verified switcher) |

Production check: `cd web; npm run build` (all routes prerender statically,
including the 6 `/designs` pages).

## 5. Full API flow (copy-paste PowerShell)

```powershell
# 1. join (nickname auto-made if omitted, lang hi|en)
$j = Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/v1/talk-now/join `
  -ContentType "application/json" `
  -Body '{"device_uuid":"demo-dev-1","nickname":"QuietFox12","lang":"hi"}'
$j | ConvertTo-Json -Depth 5
$caseId = $j.case_id

# 2. queue status
Invoke-RestMethod "http://localhost:3000/api/v1/talk-now/status?case_id=$caseId"

# 3. triage (yes|no|skip — yes routes to SOS, removes from queue)
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/v1/talk-now/triage `
  -ContentType "application/json" `
  -Body (@{case_id=$caseId; unsafe_self="no"} | ConvertTo-Json)

# 4. listener heartbeat + accept (any id works in Phase 1, no auth yet)
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/v1/availability `
  -ContentType "application/json" -Body '{"listener_id":"listener-1"}'
$a = Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/v1/talk-now/accept `
  -ContentType "application/json" `
  -Body (@{case_id=$caseId; listener_id="listener-1"} | ConvertTo-Json)
$ses = $a.session_id

# 5. chat (polling)
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/v1/session/$ses/messages `
  -ContentType "application/json" -Body '{"sender":"seeker","body":"hello, need help"}'
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/v1/session/$ses/messages `
  -ContentType "application/json" -Body '{"sender":"listener","body":"I am here, take your time"}'
Invoke-RestMethod http://localhost:3000/api/v1/session/$ses/messages

# 6. end + vote
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/v1/sessions/$ses/end `
  -ContentType "application/json" -Body '{"helped_vote":true}'

# 7. coordinator peek (queue debug, no auth in Phase 1)
Invoke-RestMethod http://localhost:3000/api/v1/coordinator/queue
```

Or run all of the above at once: `powershell -ExecutionPolicy Bypass -File docs/seed.demo.ps1`

## 6. Config you may want to change

Backend tunables in `backend/src/config.js` (rebuild/restart after edit);
infra URLs via env (`DATABASE_URL`, `REDIS_URL`, `PORT`):

| Key | Default | Meaning |
|-----|---------|---------|
| `talkHours` | 19–23 IST | soft window; outside it `hours_open=false` + `next_slot` is returned (join still allowed) |
| `freeWindowSec` | 86400 | 1 free session per `device_uuid` per 24 h → `429 FREE_LIMIT` + `retry_after_sec` (Redis `free:device:*`) |
| `sessionWrapMin` / `sessionMaxMin` | 8 / 10 | wrap prompt / hard close (returned as `wrap_at_min`, `close_at_min` on accept) |
| `queueCap` | 50 | join over cap → `429 QUEUE_FULL` |
| `messageExpiryH` | 48 | chats auto-burned (hourly sweeper) |

## 7. Troubleshooting

| Symptom | Cause → fix |
|---------|-------------|
| `ECONNREFUSED localhost:3000` | backend not running → `docker compose up -d` (or `cd backend; npm run dev`) |
| `FATAL: cannot reach Postgres/Redis` on boot | DB layer down → `docker compose up -d redis postgres`; local path: check `DATABASE_URL`/`REDIS_URL` |
| `429 FREE_LIMIT` on join | same `device_uuid` joined <24 h ago → use a new `device_uuid` (every test run needs a fresh one) |
| `429 QUEUE_FULL` | 50 people in queue → drain via accepts, or wipe (`down -v` on docker) |
| `409 high-risk: use SOS flow` on accept | triage was `yes` → that case left the queue on purpose; join a new one |
| `404 case/session not found` | wrong id, or data wiped (`down -v`) → join again |
| Frontend shows nothing / CORS | backend must be on `:3000`; `VITE_API_URL` build-arg (docker) or `.env` (local) must match it |
| `hours_open=false` | you're outside 19–23 IST — expected, join still works, ETA points at next slot |
| `pro.localhost` doesn't resolve | use Chrome/Edge (resolves `*.localhost` natively); else add `127.0.0.1 pro.localhost admin.localhost` to hosts (admin rights) |

## 8. What's NOT running here

Sockets, LiveKit, real OTP/SMS, payments, P2 Circle/Brief/booking modules
(`TODO.md` placeholders only). Message bodies are stored **plaintext** in PG
until Phase 2 encryption. See `API.md` § mapping for the PG↔Redis split.

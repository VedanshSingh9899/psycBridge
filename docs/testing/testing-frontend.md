# Testing — frontend (3 links, 1 codebase)

> Stack must be running (`docker compose up -d`).
> Setup → [HOW-TO-RUN.md](../HOW-TO-RUN.md). API equivalent of each click → [testing-backend.md](testing-backend.md).

## Open it

| URL | Site |
|-----|------|
| `http://localhost:5173/` | seeker |
| `http://pro.localhost:5173/` | listener desk (OTP demo code `123456`, or bypass link) |
| `http://admin.localhost:5173/` | coordinator (passcode `admin-123`) |

All talk to `http://localhost:3000/api/v1` (baked via `VITE_API_URL` at build).

## Click-path (seeker)

| # | Click | Expect to see |
|---|-------|---------------|
| 1 | **Talk Now** | queue card: `N listener(s) online • ~Y min wait`, position `#1` |
| 2 | Triage **No** / **Skip** | stays queued |
| 3 | Triage **Yes** | SOS screen — case leaves queue (accept will `409` after this, by design) |
| 4 | Wait for accept (or accept via pro desk) | chat opens, 10-min timer, wrap note ≤2 min left |
| 5 | Type + send | message appears; other side sees it after poll (~2 s) |
| 6 | **End chat** → **👍/👎** | vote message; session over (`post_help`) |

## Click-path (listener desk)

| # | Click | Expect to see |
|---|-------|---------------|
| 1 | Login (OTP `123456` or demo bypass) | `Available / Paused / Full` switch |
| 2 | **Available** | heartbeat live; queue count updates |
| 3 | **Accept next person** (or per-case Accept / Skip) | session opens, alias + lang + triage flag only |
| 4 | **Ask supervisor** / wrap script / silence nudge | ping timestamp; copy-paste close line at 8 min |
| 5 | **End session** → **Offer follow-up** / notes / Close | Schedule + My Clients + Today cards update |

Skip snoozes a case 60 s to the bottom — never drops it (backend queue untouched).

## Two-tab test (queue + live chat feel)

1. Seeker link in **two tabs** (each generates its own `device_uuid`, so no rate-limit clash).
2. Tab A: Talk Now → `pos #1`. Tab B: Talk Now → `pos #2`.
3. Pro link: **Accept next** → first case leaves; other tab's position drops on next poll (~3–5 s).
4. Chat seeker ↔ listener — both poll the same session, full thread on both sides.

## What this UI does NOT do (Phase 2+)

Real OTP/SMS, doctor accounts, audio/video, referral/brief screens.
Listener My Clients / follow-ups / notes are **browser-local** (localStorage);
only queue/session/chat/votes live in PG+Redis ([PHASES.md](../PHASES.md)).

# 01 · System Architecture (Design Draft)

> *Architectural thinking for real-time peer matching, low-latency communication, and resilient session state handling.*

---

## 1. High-Level Concept Diagram

```mermaid
flowchart TD
    subgraph Client ["Client Layer"]
        SeekerApp["Seeker Web UI (Low Friction)"]
        ListenerApp["Listener Console (Status & Controls)"]
    end

    subgraph Gateway ["Gateway & API"]
        API["REST / Fastify API Server"]
        WS["Real-Time Gateway (WebSocket / Socket.io)"]
    end

    subgraph State ["Real-Time State & Queue"]
        Redis["Redis (Active Queue, Presence, Locks)"]
    end

    subgraph Database ["Persistent Data Store"]
        Postgres["PostgreSQL / Prisma ORM"]
    end

    SeekerApp --> API
    SeekerApp <--> WS
    ListenerApp --> API
    ListenerApp <--> WS
    API --> Redis
    API --> Postgres
    WS --> Redis
```

---

## 2. Real-Time Matching Engine Design

1. **Queueing Strategy**:
   - FIFO vs. Skill/Topic-weighted matching.
   - Fallback timeout (what happens if no listener answers within 90 seconds?).
2. **Presence & Heartbeats**:
   - How listener availability is verified before assigning a seeker.
3. **Session Lifecycle States**:
   - `QUEUED` -> `RESERVED` -> `CONNECTING` -> `ACTIVE` -> `WRAPPING_UP` -> `COMPLETED` / `ABORTED`.

---

## 3. Communication Technology

- **Phase 1 Chat**: WebSocket based, ephemeral or minimal encrypted persistence.
- **Phase 2 Audio/Voice**: WebRTC peer-to-peer with TURN relay (e.g. LiveKit or Agora or self-hosted STUN/TURN).

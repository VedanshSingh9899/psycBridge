# 03 · Data & Security Model (Step 1 Design)

> *Privacy-first data architecture, masking rules, and zero-knowledge session principles.*

---

## 1. Zero-Footprint Principles

1. **Seeker Anonymity**:
   - Seekers generate an ephemeral UUID or session token stored only in memory or temporary cookies.
   - No PII (phone number, real name, email) is mandatory for starting a peer venting session.
2. **Ephemeral Chat Retention**:
   - Chat logs either self-destruct upon session completion, or are kept only in encrypted form for a maximum of 24-48 hours strictly for safety/abuse audit, after which they are permanently purged.
3. **Emergency Red-Flag Interventions**:
   - Client-side and server-side crisis keyword filters (e.g., self-harm indicators) immediately surface national helpline contacts without shaming or blocking the user.

---

## 2. Minimal Entity Model

```mermaid
erDiagram
    SEEKER_SESSION ||--o| LISTENER : "matched with"
    SEEKER_SESSION ||--o{ CHAT_MESSAGE : "contains"
    SEEKER_SESSION ||--o| SESSION_FEEDBACK : "produces"

    SEEKER_SESSION {
        uuid id PK
        string status "QUEUED, ACTIVE, COMPLETED, CANCELLED"
        string topic_tag
        datetime queued_at
        datetime started_at
        datetime ended_at
    }

    LISTENER {
        uuid id PK
        string handle
        string status "AVAILABLE, BUSY, OFFLINE"
        int total_sessions
        float rating_score
    }

    CHAT_MESSAGE {
        uuid id PK
        uuid session_id FK
        string sender_role "seeker or listener"
        text content
        datetime sent_at
    }

    SESSION_FEEDBACK {
        uuid id PK
        uuid session_id FK
        int rating
        text gratitude_note
    }
```

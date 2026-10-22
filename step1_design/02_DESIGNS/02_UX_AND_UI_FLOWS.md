# 02 · UX & UI Screen Flows

> *Visual layout concepts, wireframe states, and screen transitions for Step 1 design.*

---

## 1. Core Screen States

### Screen 1: The Landing / Instant Action
- Minimalist hero with warm, calming visual palette (soft emerald, lavender, or warm slate).
- Single primary CTA: `[ Talk to Someone Now ]`
- Micro-inputs (optional): "What's on your mind?" (Pills: Anxiety, Work/College stress, Relationships, Just venting, Feeling lonely).
- Calming micro-copy: "No email required. 100% anonymous."

### Screen 2: Waiting Room / Queue
- Real-time connection feedback ("Matching with a trained peer listener...").
- Grounding UI: 4-7-8 breathing animation or calming audio toggle.
- Option to cancel queue anytime with 1 click.

### Screen 3: Connected Session (Chat / Voice)
- Top bar: Anonymous avatar, timer (e.g., 15:00 countdown with extension option), SOS / Quick Exit button.
- Main area: Real-time message thread or voice audio visualizer.
- Bottom bar: Message input, emoji reactions, end session button.

### Screen 4: Graceful Debrief / Reflection
- Thank you & grounding check-in: "How are you feeling now compared to when you started?"
- Gratitude note / optional tip / chanda contribution.
- Helpful external crisis hotlines clearly visible if deeper support is needed.

---

## 2. Wireframe State Machine

```mermaid
stateDiagram-v2
    [*] --> Landing
    Landing --> Queue: Click 'Talk Now'
    Queue --> Session: Listener Accepts
    Queue --> Landing: Cancel or Timeout
    Session --> Debrief: Timer End or User Ends
    Session --> Landing: Panic / Quick Exit
    Debrief --> [*]
```

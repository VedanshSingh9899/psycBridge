const express = require("express");
const talkNow = require("./modules/talk-now/routes");
const session = require("./modules/session/routes");
const auth = require("./modules/auth/routes");

const app = express();
app.use(express.json({ limit: "32kb" }));

// CORS open for Phase 1 local dev (frontend/index.html -> localhost:3001)
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

app.get("/api/v1/health", (req, res) => res.json({ ok: true, phase: 1, scope: "talk-now", time: new Date().toISOString() }));

app.use("/api/v1/talk-now", talkNow);
app.use("/api/v1", session); // mounts /talk-now/accept, /session/:id/messages, /sessions/:id/end

// Minimal coordinator peek for Phase 1 testing (no auth yet).
// Order comes from Redis queue:talk-now; rows from PG (skips stale ids).
app.get("/api/v1/coordinator/queue", async (req, res) => {
  const db = require("./common/db");
  const live = require("./common/live");
  const ids = await live.queueList();
  let rows = [];
  if (ids.length) {
    const r = await db.query(
      `SELECT id, anon_device_uuid, nickname, lang, gender_pref, risk, status,
              created_at, updated_at, session_id FROM cases WHERE id = ANY($1)`,
      [ids]
    );
    const byId = new Map(r.rows.map((c) => [String(c.id), c]));
    rows = ids.map((id) => byId.get(String(id))).filter(Boolean)
      .filter((c) => c.status === "queued" && c.risk !== "high");
  }
  res.json({
    queue_len: rows.length,
    online_listeners: await live.onlineList(),
    cases: rows,
  });
});

// 404
app.use((req, res) => res.status(404).json({ code: "NOT_FOUND", message: req.path }));

module.exports = app;

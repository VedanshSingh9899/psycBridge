// Postgres pool + Phase 1 queue/presence helpers.
// Queue == cases WHERE status='queued' AND risk<>'high' ORDER BY created_at
// (high-risk leaves the queue on triage, same as the old in-memory store).
// Presence == listener_presence (replaces Redis listener:{id}:online EX 60).

const { Pool } = require("pg");
const config = require("../config");

const pool = new Pool({ connectionString: config.databaseUrl });

pool.on("error", (e) => console.error("[pg] idle client error:", e.message));

async function check() {
  await pool.query("SELECT 1");
}

async function prunePresence(q) {
  await q.query(
    "DELETE FROM listener_presence WHERE last_heartbeat < now() - INTERVAL '90 seconds'"
  );
}

async function onlineCount(q) {
  const { rows } = await q.query(
    "SELECT COUNT(*)::int AS n FROM listener_presence WHERE last_heartbeat > now() - INTERVAL '90 seconds'"
  );
  return rows[0].n;
}

async function queueLen(q) {
  const { rows } = await q.query(
    "SELECT COUNT(*)::int AS n FROM cases WHERE status='queued' AND risk <> 'high'"
  );
  return rows[0].n;
}

// Hourly burn of expired chats (mirrors burn_expired() in DesignER Sec 4).
function startSweepers() {
  setInterval(async () => {
    try {
      await pool.query("DELETE FROM messages WHERE expires_at <= now()");
    } catch (e) {
      console.error("[pg] sweeper error:", e.message);
    }
  }, 3600 * 1000).unref();
}

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
  check,
  prunePresence,
  onlineCount,
  queueLen,
  startSweepers,
};

const app = require("./app");
const config = require("./config");
const db = require("./common/db");
const live = require("./common/live");

const mask = (u) => String(u).replace(/:[^:@/]+@/, ":***@");

(async () => {
  try {
    await db.check();
    console.log("psycBridge backend on Postgres:", mask(config.databaseUrl));
  } catch (e) {
    console.error("FATAL: cannot reach Postgres at", mask(config.databaseUrl));
    console.error("Hint: set $env:DATABASE_URL (and $env:PGPASSWORD), create DB, run schema.sql. " + e.message);
    process.exit(1);
  }
  try {
    await live.connect();
    await live.check();
    console.log("psycBridge backend on Redis:", mask(config.redisUrl));
    // Re-list PG-queued cases if Redis restarted empty.
    const { rows } = await db.query(
      "SELECT id FROM cases WHERE status='queued' AND risk <> 'high' ORDER BY created_at"
    );
    await live.rehydrate(rows.map((r) => r.id));
  } catch (e) {
    console.error("FATAL: cannot reach Redis at", mask(config.redisUrl));
    console.error("Hint: docker start psycbridge-redis (or set $env:REDIS_URL). " + e.message);
    process.exit(1);
  }
  db.startSweepers();
  app.listen(config.port, () => {
    console.log(`psycBridge backend Phase 1.5 on http://localhost:${config.port}`);
    console.log(`health: http://localhost:${config.port}/api/v1/health`);
  });
})();

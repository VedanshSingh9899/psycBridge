// Phase 1.5: persistence moved to Postgres (see schema.sql + common/db.js).
// This module keeps only stateless helpers. API contracts are unchanged.

function nowIso() { return new Date().toISOString(); }

function randomNickname() {
  const adj = ["Quiet", "Calm", "Soft", "Brave", "Kind", "Still"];
  const animal = ["Fox", "Deer", "Owl", "Finch", "Turtle", "Moth"];
  const n = Math.floor(Math.random() * 90 + 10);
  return adj[Math.floor(Math.random() * adj.length)] + animal[Math.floor(Math.random() * animal.length)] + n;
}

module.exports = { nowIso, randomNickname };

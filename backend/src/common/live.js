// Live routing layer on Redis. PG stays the source of truth for cases/sessions/messages;
// Redis holds only ephemeral routing state (spec: presence, queue:talk-now, free:device).
//
// Keys:
//   pb:listeners:online      ZSET member=listener_id score=heartbeat ms (prune >90s, ~ SCARD)
//   pb:queue:talk-now         LIST of case_ids, FIFO (RPUSH / LREM / LPOS)
//   pb:free:device:{uuid}     STRING EX 86400 (1 free session / device / 24h)

const { createClient } = require("redis");
const config = require("../config");

const Q = "pb:queue:talk-now";
const LS = "pb:listeners:online";
const STALE_MS = 90000;
const freeKey = (uuid) => `pb:free:device:${uuid}`;

let client = null;

async function connect() {
  client = createClient({ url: config.redisUrl });
  client.on("error", (e) => console.error("[redis]", e.message));
  await client.connect();
}

async function check() {
  await client.ping();
}

// --- presence ---
async function pruneListeners() {
  await client.zRemRangeByScore(LS, 0, Date.now() - STALE_MS);
}

async function onlineCount() {
  await pruneListeners();
  return await client.zCard(LS);
}

async function onlineList() {
  await pruneListeners();
  return await client.zRange(LS, 0, -1);
}

async function heartbeat(listener_id) {
  await client.zAdd(LS, { score: Date.now(), value: listener_id });
  await pruneListeners();
  return { online_count: await client.zCard(LS), queue_len: await queueLen() };
}

// --- queue ---
async function queuePush(case_id) {
  await client.rPush(Q, case_id);
}

async function queueRemove(case_id) {
  await client.lRem(Q, 0, case_id);
}

async function queueLen() {
  return await client.lLen(Q);
}

async function queueList() {
  return await client.lRange(Q, 0, -1);
}

// 1-based position, null if not in queue
async function queueRank(case_id) {
  const i = await client.lPos(Q, case_id);
  return i === null || i === undefined ? null : Number(i) + 1;
}

// Self-heal: re-add if PG says queued but Redis lost it (e.g. Redis restart)
async function queueRankOrPush(case_id) {
  let r = await queueRank(case_id);
  if (r === null) {
    await queuePush(case_id);
    r = await queueRank(case_id);
  }
  return r ?? 1;
}

// --- free window ---
async function reserveFree(device_uuid, windowSec) {
  const ok = await client.set(freeKey(device_uuid), "1", { NX: true, EX: windowSec });
  if (!ok) {
    const ttl = await client.ttl(freeKey(device_uuid));
    const e = new Error("free limit");
    e.status = 429;
    e.code = "FREE_LIMIT";
    e.retry_after_sec = ttl > 0 ? ttl : windowSec;
    throw e;
  }
}

async function releaseFree(device_uuid) {
  await client.del(freeKey(device_uuid));
}

// On boot: if Redis is empty but PG still holds queued cases, re-list them.
async function rehydrate(case_ids) {
  if (case_ids.length && (await queueLen()) === 0) {
    await client.rPush(Q, case_ids);
    console.log(`[redis] rehydrated queue with ${case_ids.length} case(s) from PG`);
  }
}

module.exports = {
  connect, check, heartbeat, onlineCount, onlineList,
  queuePush, queueRemove, queueLen, queueList, queueRank, queueRankOrPush,
  reserveFree, releaseFree, rehydrate,
};

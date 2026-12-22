import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { MAX_EVENTS_PER_VISIT, chileDay, outsideReferrer, recordRequest, visitorId } from "./record.js";
import { REPORT } from "./report.js";

/** The part of D1's API the tracker uses, over an in-memory SQLite. */
function testDb() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync(new URL("../migrations/0001_visits.sql", import.meta.url), "utf8"));
  const statement = (sql, args = []) => ({
    bind: (...a) => statement(sql, a),
    first: async (column) => sqlite.prepare(sql).get(...args)?.[column] ?? null,
    run: async () => sqlite.prepare(sql).run(...args),
  });
  return {
    prepare: (sql) => statement(sql),
    batch: async (list) => { for (const s of list) await s.run(); },
    all: (sql) => sqlite.prepare(sql).all().map((r) => ({ ...r })),
  };
}

const NOW = new Date("2026-12-22T18:00:00Z");
const CHROME = "Mozilla/5.0 (Macintosh) Chrome/143.0.0.0 Safari/537.36";
const VIEW = { kind: "view", path: "/" };
const CLICK = { kind: "click", path: "/", section: "projects", control: "out:nw-demo.crfrsr.io" };

function post(db, body, { origin = "https://crfrsr.io", now = NOW, ...headers } = {}) {
  const request = new Request(`${origin}/api/visits`, {
    method: "POST",
    headers: { Origin: origin, "User-Agent": CHROME, "CF-Connecting-IP": "203.0.113.7", "CF-IPCountry": "CL", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  return recordRequest(request, db, now).then((r) => r.status);
}

const report = (db, title) => db.all(REPORT.find((t) => t.title.startsWith(title)).sql);

test("a visit: arrival, page views and clicks, without the address", async () => {
  const db = testDb();
  assert.equal(await post(db, { src: "cv", referrer: "https://www.linkedin.com", events: [VIEW] }), 204);
  await post(db, { src: null, referrer: "https://crfrsr.io", events: [CLICK, { ...VIEW, path: "/blog/" }] });
  await post(db, { events: [] }, { now: new Date(NOW.getTime() + 90_000) });

  const [visit] = report(db, "Recent visitors");
  assert.equal(visit.src, "cv");
  assert.equal(visit.referrer, "https://www.linkedin.com");
  assert.equal(visit.clicks, 1);
  assert.equal(visit.seconds, 90);
  assert.equal(visit.paths, "/,/blog/");
  const perDay = report(db, "Visitors per day");
  assert.deepEqual(perDay, [{ day: "2026-12-22", visitors: 1, explored: 1, clicked: 1, views: 2 }]);
  assert.equal(report(db, "What visitors clicked")[0].control, "out:nw-demo.crfrsr.io");
  assert.ok(!JSON.stringify([db.all("SELECT * FROM visits"), db.all("SELECT * FROM events")]).includes("203.0.113.7"));
  for (const t of REPORT) db.all(t.sql);
});

test("the owner's browsers are reported apart", async () => {
  const db = testDb();
  await post(db, { events: [VIEW] }, { Cookie: "a=b; crfrsr_owner=1" });
  assert.deepEqual(report(db, "Visitors per day"), []);
  assert.deepEqual(report(db, "Owner's own"), [{ day: "2026-12-22", visits: 1, events: 1 }]);
});

test("refuses what the page's script doesn't send", async () => {
  const db = testDb();
  assert.equal(await post(db, { events: [VIEW] }, { Origin: "https://evil.example" }), 403);
  assert.equal(await post(db, "x".repeat(9_000)), 413);
  for (const bad of [
    "not json",
    "null",
    {},
    { events: Array(21).fill(VIEW) },
    { events: [null] },
    { events: [{ kind: "view", path: "https://x" }] },
    { events: [{ kind: "other", path: "/" }] },
    { events: [{ ...CLICK, control: "Text on screen, $1.000" }] },
    { events: [{ kind: "click", path: "/" }] },
  ]) assert.equal(await post(db, bad), 400, JSON.stringify(bad));
  assert.deepEqual(db.all("SELECT * FROM visits"), []);
});

test("stores nothing for bots, preview deployments or without a database", async () => {
  const db = testDb();
  assert.equal(await post(db, { events: [VIEW] }, { "User-Agent": "Googlebot/2.1" }), 204);
  assert.equal(await post(db, { events: [VIEW] }, { origin: "https://abc.nw-tracker.pages.dev" }), 204);
  assert.equal(await post(undefined, { events: [VIEW] }), 204);
  assert.deepEqual(db.all("SELECT * FROM visits"), []);
});

test("a visitor's events of a day are capped", async () => {
  const db = testDb();
  for (let i = 0; i < MAX_EVENTS_PER_VISIT / 20 + 2; i++) await post(db, { events: Array(20).fill(CLICK) });
  assert.equal(db.all("SELECT COUNT(*) AS n FROM events")[0].n, MAX_EVENTS_PER_VISIT);
});

test("visitor ids change with the day; days are Chile's", async () => {
  const id = (day) => visitorId("salt", day, "203.0.113.7", CHROME);
  assert.equal(await id("2026-12-22"), await id("2026-12-22"));
  assert.notEqual(await id("2026-12-22"), await id("2026-12-23"));
  assert.equal(chileDay(new Date("2026-12-23T02:00:00Z")), "2026-12-22");
});

test("referrers keep their origin only", () => {
  assert.equal(outsideReferrer("https://mail.example/inbox?id=1"), "https://mail.example");
  assert.equal(outsideReferrer("https://www.crfrsr.io/blog/"), null);
  assert.equal(outsideReferrer("javascript:alert(1)"), null);
});

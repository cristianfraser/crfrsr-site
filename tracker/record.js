// Anonymous visit log of crfrsr.io, on the model of nw-tracker's demo. What js/visits.js sends is
// stored in D1 (migrations/) without cookies for visitors and without the IP address:
//
// - A visitor id is hmac(daily key, ip|user-agent), and the daily key comes from a stored salt and
//   the day, so a visitor can't be followed from one day to the next.
// - A referrer is kept as its origin only.
// - Clicks are the names the code gives a section and a control, never text on screen.

const SITE_HOSTS = ["crfrsr.io", "www.crfrsr.io"];
const LOCAL_HOSTS = ["localhost", "127.0.0.1"];
const BOT_UA = /bot|crawler|spider|slurp|monitor|preview|curl|wget|headless|uptime|probe/i;

const MAX_BODY = 8_000;
export const MAX_BATCH = 20;
/** The endpoint is public and its rows are kept: a visitor's events of the day past this are dropped. */
export const MAX_EVENTS_PER_VISIT = 500;

const PATH = /^\/[\w\-./~%]{0,200}$/;
const NAME = /^[\w.:/#-]{1,80}$/;
const SRC = /^[\w.-]{1,40}$/;

const OWNER_COOKIE = "crfrsr_owner";

/** 400 days is the longest a browser keeps a cookie. On the site's own domain it covers www too. */
export function ownerCookie(url) {
  const site = SITE_HOSTS.includes(url.hostname) ? "; Domain=crfrsr.io; Secure" : "";
  return `${OWNER_COOKIE}=1; Max-Age=${400 * 24 * 3600}; Path=/; HttpOnly; SameSite=Lax${site}`;
}

const isOwner = (request) =>
  (request.headers.get("Cookie") ?? "").split(";").some((c) => c.trim() === `${OWNER_COOKIE}=1`);

/** The calendar day in Chile, YYYY-MM-DD. */
export const chileDay = (now) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago" }).format(now);

/** The origin of an outside referrer; null for the site itself. */
export function outsideReferrer(raw) {
  if (typeof raw !== "string" || !URL.canParse(raw)) return null;
  const url = new URL(raw);
  if (!/^(https?|android-app):$/.test(url.protocol) || SITE_HOSTS.includes(url.hostname)) return null;
  return `${url.protocol}//${url.host}`.slice(0, 200);
}

const optionalName = (v) => v == null || (typeof v === "string" && NAME.test(v));

function isEvent(e) {
  if (typeof e !== "object" || e === null || typeof e.path !== "string" || !PATH.test(e.path)) return false;
  if (e.kind === "view") return e.section == null && e.control == null;
  return e.kind === "click" && optionalName(e.section) && optionalName(e.control) && (e.section ?? e.control) != null;
}

/** The parsed body, or null when it isn't what js/visits.js sends. */
export function parseBody(text) {
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof body !== "object" || body === null || !Array.isArray(body.events)) return null;
  if (body.events.length > MAX_BATCH || !body.events.every(isEvent)) return null;
  return {
    events: body.events,
    src: typeof body.src === "string" && SRC.test(body.src) ? body.src : null,
    referrer: outsideReferrer(body.referrer),
  };
}

async function hmac(key, message) {
  const utf8 = new TextEncoder();
  const bytes = typeof key === "string" ? utf8.encode(key) : key;
  const k = await crypto.subtle.importKey("raw", bytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, utf8.encode(message)));
}

const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");

export async function visitorId(salt, day, ip, userAgent) {
  return hex(await hmac(await hmac(salt, day), `${ip}|${userAgent}`)).slice(0, 16);
}

async function visitorSalt(db) {
  const read = () => db.prepare("SELECT value FROM meta WHERE key = 'visitor_salt'").first("value");
  const stored = await read();
  if (stored) return stored;
  const fresh = hex(crypto.getRandomValues(new Uint8Array(32)));
  // Two first visits at once: one insert wins, and both read that one.
  await db.prepare("INSERT OR IGNORE INTO meta (key, value) VALUES ('visitor_salt', ?)").bind(fresh).run();
  return read();
}

const empty = (status) => new Response(null, { status });

/** Stores one batch. 204 also when nothing is stored: a bot, a preview deployment, no database. */
export async function recordRequest(request, db, now) {
  const url = new URL(request.url);
  if (request.headers.get("Origin") !== url.origin) return empty(403);
  const text = await request.text();
  if (text.length > MAX_BODY) return empty(413);
  const body = parseBody(text);
  if (!body) return empty(400);

  const userAgent = (request.headers.get("User-Agent") ?? "").trim();
  if (!db || ![...SITE_HOSTS, ...LOCAL_HOSTS].includes(url.hostname)) return empty(204);
  if (!userAgent || BOT_UA.test(userAgent)) return empty(204);

  const day = chileDay(now);
  const at = now.toISOString();
  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  const visitor = await visitorId(await visitorSalt(db), day, ip, userAgent);

  // No events: the page was hidden with nothing new to tell. It only dates the visit's end.
  if (body.events.length === 0) {
    await db.prepare("UPDATE visits SET last_seen_at = ? WHERE day = ? AND visitor = ?").bind(at, day, visitor).run();
    return empty(204);
  }

  const stored = await db
    .prepare("SELECT event_count FROM visits WHERE day = ? AND visitor = ?")
    .bind(day, visitor)
    .first("event_count");
  const events = body.events.slice(0, Math.max(0, MAX_EVENTS_PER_VISIT - (stored ?? 0)));
  if (events.length === 0) return empty(204);

  const insert = db.prepare("INSERT INTO events (at, visitor, kind, path, section, control) VALUES (?, ?, ?, ?, ?, ?)");
  await db.batch([
    // src and referrer keep their first value: they describe the arrival.
    db
      .prepare(
        `INSERT INTO visits (day, visitor, src, referrer, country, user_agent, owner, first_seen_at, last_seen_at, event_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (day, visitor) DO UPDATE SET
           src = COALESCE(visits.src, excluded.src),
           referrer = COALESCE(visits.referrer, excluded.referrer),
           owner = MAX(visits.owner, excluded.owner),
           last_seen_at = excluded.last_seen_at,
           event_count = visits.event_count + excluded.event_count`
      )
      .bind(day, visitor, body.src, body.referrer, request.headers.get("CF-IPCountry"), userAgent.slice(0, 300),
        isOwner(request) ? 1 : 0, at, at, events.length),
    ...events.map((e) => insert.bind(at, visitor, e.kind, e.path, e.section ?? null, e.control ?? null)),
  ]);
  return empty(204);
}

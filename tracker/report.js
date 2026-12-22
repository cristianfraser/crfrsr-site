// The tables of `npm run visits` (scripts/visits.js). A visitor is one browser on one day, and only
// one that ran the page's script: scanners and most crawlers don't. The owner's marked browsers
// (/api/owner) are left out everywhere but in their own table.

const VISITS = `
  WITH counts AS (
    SELECT visitor, SUM(kind = 'view') AS views, SUM(kind = 'click') AS clicks,
           COUNT(DISTINCT CASE WHEN kind = 'view' THEN path END) AS pages,
           GROUP_CONCAT(DISTINCT CASE WHEN kind = 'view' THEN path END) AS paths
    FROM events GROUP BY visitor
  ),
  seen AS (
    SELECT v.day, v.visitor, v.country, v.user_agent, v.first_seen_at,
           COALESCE(v.src, '(none)') AS src, COALESCE(v.referrer, '(direct)') AS referrer,
           CAST(ROUND((julianday(v.last_seen_at) - julianday(v.first_seen_at)) * 86400) AS INTEGER) AS seconds,
           c.views, c.clicks, c.pages, c.paths
    FROM visits v JOIN counts c ON c.visitor = v.visitor
    WHERE v.owner = 0
  )`;

const arrivals = (column) =>
  `${VISITS} SELECT ${column}, COUNT(*) AS visitors, SUM(clicks > 0) AS clicked
   FROM seen GROUP BY ${column} ORDER BY visitors DESC LIMIT 20`;

export const REPORT = [
  {
    title: "Visitors per day (explored = 2+ pages; clicked = used something)",
    sql: `${VISITS} SELECT day, COUNT(*) AS visitors, SUM(pages >= 2) AS explored, SUM(clicks > 0) AS clicked, SUM(views) AS views
          FROM seen GROUP BY day ORDER BY day DESC LIMIT 60`,
  },
  {
    title: "Recent visitors (seconds = arriving to last leaving or hiding a page)",
    sql: `${VISITS} SELECT day, substr(first_seen_at, 12, 8) AS utc, visitor, country, src, referrer, clicks, seconds, paths,
            substr(REPLACE(REPLACE(user_agent, 'Mozilla/5.0 ', ''), 'AppleWebKit/537.36 (KHTML, like Gecko) ', ''), 1, 90) AS browser
          FROM seen ORDER BY first_seen_at DESC LIMIT 40`,
  },
  {
    title: "Pages",
    sql: `${VISITS} SELECT e.path, COUNT(*) AS views, COUNT(DISTINCT e.visitor) AS visitors
          FROM events e JOIN seen s ON s.visitor = e.visitor WHERE e.kind = 'view'
          GROUP BY e.path ORDER BY visitors DESC, views DESC LIMIT 40`,
  },
  {
    title: "What visitors clicked (link: a page here; out: another site)",
    sql: `${VISITS} SELECT e.path, e.section, e.control, COUNT(*) AS clicks, COUNT(DISTINCT e.visitor) AS visitors
          FROM events e JOIN seen s ON s.visitor = e.visitor WHERE e.kind = 'click'
          GROUP BY e.path, e.section, e.control ORDER BY visitors DESC, clicks DESC LIMIT 40`,
  },
  {
    title: "Latest clicks, each visitor's in order",
    sql: `${VISITS}, latest AS (
            SELECT * FROM events WHERE kind = 'click' AND visitor IN (SELECT visitor FROM seen) ORDER BY id DESC LIMIT 100)
          SELECT s.day, l.visitor, s.country, substr(l.at, 12, 8) AS utc, l.path, l.section, l.control
          FROM latest l JOIN seen s ON s.visitor = l.visitor ORDER BY s.first_seen_at DESC, l.visitor, l.id`,
  },
  { title: "Arrivals by src tag", sql: arrivals("src") },
  { title: "Arrivals by referrer", sql: arrivals("referrer") },
  {
    title: "Owner's own visits (browsers marked at /api/owner)",
    sql: `SELECT day, COUNT(*) AS visits, SUM(event_count) AS events FROM visits WHERE owner = 1
          GROUP BY day ORDER BY day DESC LIMIT 30`,
  },
];

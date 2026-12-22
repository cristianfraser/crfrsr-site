-- One row per visitor and day: the visitor id is a keyed hash whose key changes daily.
CREATE TABLE visits (
  day TEXT NOT NULL,
  visitor TEXT NOT NULL,
  src TEXT,
  referrer TEXT,
  country TEXT,
  user_agent TEXT,
  owner INTEGER NOT NULL DEFAULT 0 CHECK (owner IN (0, 1)),
  first_seen_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  event_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, visitor)
);

-- Page views and clicks in the order they came (id).
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  visitor TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('view', 'click')),
  path TEXT NOT NULL,
  section TEXT,
  control TEXT
);
CREATE INDEX events_visitor ON events (visitor);

-- visitor_salt: the secret behind the visitor ids, generated on the first visit.
CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);

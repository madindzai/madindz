-- MADINDZ D1 schema (mirror of ensureD1Schema in _worker.js).
-- The bound databases shipped with no tables while the code queries
-- devices/memories/messages/audit. Create-if-missing only: this file
-- never drops or alters existing data. Apply manually with:
--   wrangler d1 execute madindz-db --remote --file=schema.sql
-- The Worker also runs the same statements once per isolate, so the
-- live database self-heals on the first request after deploy.
CREATE TABLE IF NOT EXISTS devices(
  id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  last_seen INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS memories(
  id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS memories_device ON memories(device_id, created_at);
CREATE TABLE IF NOT EXISTS messages(
  id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL,
  role TEXT,
  text TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS messages_device ON messages(device_id, created_at);
CREATE TABLE IF NOT EXISTS audit(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event TEXT NOT NULL,
  detail TEXT,
  created_at INTEGER NOT NULL
);

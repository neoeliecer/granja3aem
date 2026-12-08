-- Granja 3AEM — Esquema D1
CREATE TABLE IF NOT EXISTS bitacora (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  slug       TEXT UNIQUE NOT NULL,
  title      TEXT NOT NULL,
  category   TEXT NOT NULL DEFAULT 'general',   -- 'general' | 'tortas'
  excerpt    TEXT DEFAULT '',
  content    TEXT DEFAULT '',
  image      TEXT DEFAULT '',
  tags       TEXT DEFAULT '',
  published  INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS blog (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  slug       TEXT UNIQUE NOT NULL,
  title      TEXT NOT NULL,
  excerpt    TEXT DEFAULT '',
  content    TEXT DEFAULT '',
  image      TEXT DEFAULT '',
  author     TEXT DEFAULT 'Granja 3AEM',
  tags       TEXT DEFAULT '',
  published  INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_bitacora_cat ON bitacora (category, published);
CREATE INDEX IF NOT EXISTS idx_blog_pub     ON blog (published);

-- =============================================================================
-- Lead Up Socially Focus (leadupnews.com) — Cloudflare D1 (SQLite) Schema
-- Run via Cloudflare Dashboard -> D1 -> Console (or: wrangler d1 execute ...)
-- =============================================================================

CREATE TABLE IF NOT EXISTS staff_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('editor', 'reporter')) DEFAULT 'reporter',
  beat TEXT NOT NULL DEFAULT 'General Assignment',
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  headline TEXT NOT NULL,
  deck TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'local', 'national', 'world', 'politics', 'social-issues', 'sports', 'entertainment'
  )),
  tags_json TEXT NOT NULL DEFAULT '[]',
  author_id TEXT,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL DEFAULT 'Reporter',
  author_beat TEXT NOT NULL DEFAULT 'Newsroom',
  location TEXT NOT NULL DEFAULT 'New Delhi',
  body_json TEXT NOT NULL DEFAULT '[]',
  pull_quote TEXT,
  image_url TEXT,
  image_caption TEXT,
  image_credit TEXT,
  youtube_url TEXT,
  status TEXT NOT NULL CHECK (status IN ('draft', 'scheduled', 'published')) DEFAULT 'draft',
  scheduled_at TEXT,
  published_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  read_time_minutes INTEGER NOT NULL DEFAULT 3,
  is_breaking INTEGER NOT NULL DEFAULT 0,
  is_lead INTEGER NOT NULL DEFAULT 0,
  is_secondary INTEGER NOT NULL DEFAULT 0,
  is_brief INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_articles_status_published
  ON articles (status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_category
  ON articles (category, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_breaking
  ON articles (is_breaking);

CREATE TABLE IF NOT EXISTS videos (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'local', 'national', 'world', 'politics', 'social-issues', 'sports', 'entertainment'
  )),
  duration TEXT NOT NULL DEFAULT '04:00',
  description TEXT NOT NULL DEFAULT '',
  youtube_url TEXT NOT NULL,
  thumbnail_url TEXT,
  published_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS broadcast_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  is_live INTEGER NOT NULL DEFAULT 0,
  live_title TEXT NOT NULL DEFAULT 'Evening Newsroom Desk: Daily Policy & Civic Briefing',
  live_description TEXT NOT NULL DEFAULT 'Tune in for our daily desk briefing covering municipal infrastructure, parliamentary highlights, and correspondent dispatches.',
  live_youtube_url TEXT NOT NULL DEFAULT 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO broadcast_settings (id, is_live) VALUES (1, 0);

CREATE TABLE IF NOT EXISTS sponsors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  cta_label TEXT NOT NULL DEFAULT 'Learn More',
  href TEXT NOT NULL DEFAULT '/advertise',
  position TEXT NOT NULL CHECK (position IN (
    'header', 'between-sections', 'in-article', 'footer'
  )),
  logo_url TEXT,
  monogram TEXT NOT NULL DEFAULT 'SP',
  active INTEGER NOT NULL DEFAULT 1,
  start_date TEXT NOT NULL,
  end_date TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('contact', 'advertise', 'correction')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  organization TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('new', 'reviewed', 'resolved')) DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

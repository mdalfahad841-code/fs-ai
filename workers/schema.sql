CREATE TABLE IF NOT EXISTS spam_numbers (
  phone_hash TEXT PRIMARY KEY,
  label TEXT,
  category TEXT,
  report_count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS spam_rate_limits (
  rate_key TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL DEFAULT 0
);

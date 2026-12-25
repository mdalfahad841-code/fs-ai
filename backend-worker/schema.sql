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
CREATE TABLE IF NOT EXISTS spam_safe_votes (
  phone_hash TEXT PRIMARY KEY,
  safe_count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

-- Account API. No plaintext phone/email/OTP/session token at rest:
-- number_hmac = HMAC-SHA256(HASH_PEPPER, client numberHash);
-- email_enc / backup_key_wrapped = base64(iv || AES-GCM ciphertext),
-- AES key = SHA-256(HASH_PEPPER); code_hmac = HMAC(HASH_PEPPER,
-- numberHash+email+code); token_hash = SHA-256(session token).
-- backup_blob is client-encrypted. NOT end-to-end: the HASH_PEPPER
-- holder can decrypt email_enc and unwrap backup_key_wrapped.
CREATE TABLE IF NOT EXISTS acct_users (
  id TEXT PRIMARY KEY,
  number_hmac TEXT NOT NULL UNIQUE,
  country_iso TEXT,
  email_hash TEXT,
  email_enc TEXT,
  google_sub_hash TEXT,
  backup_blob TEXT,
  backup_key_wrapped TEXT,
  backup_updated_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS acct_otps (
  number_hmac TEXT NOT NULL,
  email_hash TEXT NOT NULL,
  email_enc TEXT NOT NULL,
  country_iso TEXT,
  code_hmac TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  PRIMARY KEY (number_hmac, email_hash)
);
CREATE TABLE IF NOT EXISTS acct_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_acct_sessions_user ON acct_sessions (user_id);

-- Community name (v1.6.0): opt-in name per hashed number.
-- Shown only at >=3 distinct reporters with same name_norm.
-- reporter_hash is SHA-256 of the random install id (or IP
-- fallback), never shown. No raw number, no reporter identity.
CREATE TABLE IF NOT EXISTS community_names (
  phone_hash TEXT NOT NULL,
  name_norm TEXT NOT NULL,
  name_display TEXT NOT NULL,
  reporter_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (phone_hash, name_norm, reporter_hash)
);

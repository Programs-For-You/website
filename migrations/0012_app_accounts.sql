-- Student accounts for the Programs For You app (Mac and Windows): "Sign in with Google" when the app opens.
-- Kept apart from `users` (admins of this website): a student signing in never becomes an admin or an access request.

-- One row per Google account. google_sub is Google's permanent id, so a changed email still finds the same person.
CREATE TABLE app_users (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  google_sub   TEXT NOT NULL UNIQUE,
  email        TEXT NOT NULL,                 -- stored lowercase, refreshed at every sign-in
  name         TEXT NOT NULL,
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  last_seen_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Signed-in copies of the app. The app holds a random token; only its SHA-256 is stored.
CREATE TABLE app_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,                -- unix seconds; pushed forward while the app is used
  created_at INTEGER NOT NULL
);
CREATE INDEX app_sessions_user ON app_sessions(user_id);

-- One-time codes from the browser sign-in back to the app (60 seconds, used once). challenge = SHA-256 of a secret
-- only the app knows (PKCE), so a code seen by anything else on the computer is useless.
CREATE TABLE app_codes (
  code_hash  TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  challenge  TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

-- What the app saves for each person: their school setup (bell times, periods and the class in each) as JSON,
-- and their Schoology calendar link, encrypted with the APP_LINK_KEY secret (AES-GCM) because it works like a password.
CREATE TABLE app_profiles (
  user_id        INTEGER PRIMARY KEY REFERENCES app_users(id) ON DELETE CASCADE,
  setup          TEXT,                        -- JSON, or NULL before the first save
  schoology_link TEXT,                        -- "v1:<iv hex>:<ciphertext hex>", or NULL
  updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

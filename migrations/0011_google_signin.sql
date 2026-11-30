-- Sign in with Google (admins only). google_sub is Google's permanent id for the person; it is filled in the first time
-- they sign in with Google, so later sign-ins still work if they change the email on their Google account.
ALTER TABLE users ADD COLUMN google_sub TEXT;
CREATE UNIQUE INDEX users_google_sub ON users(google_sub) WHERE google_sub IS NOT NULL;

-- Someone without an account signed in with Google. An Admin 1 approves (makes them an account) or declines in /admin.
-- Declined rows are kept so the same person clicking again doesn't email the admins again.
CREATE TABLE access_requests (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  email      TEXT NOT NULL UNIQUE,             -- stored lowercase
  name       TEXT NOT NULL,
  google_sub TEXT NOT NULL,
  declined   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Downloads per file per day (UTC), for the dashboard charts. `downloads` keeps the all-time totals;
-- this starts counting from when it was added, so older downloads only show in the totals.
CREATE TABLE download_days (
  file  TEXT NOT NULL,
  day   TEXT NOT NULL,              -- YYYY-MM-DD, Eastern time (America/New_York)
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (file, day)
);
CREATE INDEX download_days_day ON download_days(day);

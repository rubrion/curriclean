-- Limits on "Jobs for you", so an account can't copy the postings wholesale
-- (src/services/jobLimits.ts).

-- Searches and full-posting reads per user per UTC day. Rows older than a week are deleted.
CREATE TABLE IF NOT EXISTS job_quota (
  user_id  TEXT    NOT NULL,
  day      TEXT    NOT NULL,            -- YYYY-MM-DD (UTC)
  searches INTEGER NOT NULL DEFAULT 0,
  reads    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);

-- Postings a user got in their own search results: only these (or saved ones)
-- can be read in full or saved, for 24 hours. Ids only, never the CV.
CREATE TABLE IF NOT EXISTS job_seen (
  user_id TEXT NOT NULL,
  job_id  TEXT NOT NULL,
  seen_at TEXT NOT NULL,
  PRIMARY KEY (user_id, job_id)
);
CREATE INDEX IF NOT EXISTS ix_job_seen_user_time ON job_seen (user_id, seen_at);

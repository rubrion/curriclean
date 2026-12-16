-- Applications saved from "Jobs for you" point at the posting in harvest
-- (id '<source>:<external_id>') and its page. The posting's text is copied to
-- description, so the application keeps it after the posting closes.
ALTER TABLE applications ADD COLUMN job_id TEXT;
ALTER TABLE applications ADD COLUMN job_url TEXT;
CREATE INDEX IF NOT EXISTS ix_applications_user_job ON applications (user_id, job_id);

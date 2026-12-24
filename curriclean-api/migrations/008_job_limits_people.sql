-- job_quota rows now belong to a person rather than an account: user_id holds
-- a hash of the canonical email (src/services/jobLimits.ts), so aliases of one
-- mailbox (dots, +tags) share one quota. The day index serves the daily
-- totals across everyone.
CREATE INDEX IF NOT EXISTS ix_job_quota_day ON job_quota (day);
DELETE FROM job_quota;

import type { Context } from "hono";
import type { Env, HonoVariables } from "../types";

/**
 * Limits on "Jobs for you", so an account can't copy the postings wholesale:
 * searches and full-posting reads per day, bursts per minute (Workers Rate
 * Limiting: per account, and per IP across accounts), and a posting can only
 * be read in full or saved if the user got it in their own results in the last
 * day (or already saved it), so ids can't be walked.
 */
export const DAILY_SEARCHES = 30;
export const DAILY_READS = 100;
const SEEN_HOURS = 24;

type C = Context<{ Bindings: Env; Variables: HonoVariables }>;
export type Limited = { status: 429; detail: "JOBS_DAILY_LIMIT" | "RATE_LIMITED" } | null;

const today = () => new Date().toISOString().slice(0, 10);
const since = (hours: number) => new Date(Date.now() - hours * 3600_000).toISOString();

/**
 * Bursts: per account always; per IP only for requests that carry the
 * client's IP. MCP calls come in from the AI provider's shared servers, so
 * they are limited per account only.
 */
export async function burst(c: C, kind: "search" | "read"): Promise<Limited> {
  const userId = c.get("userId");
  const perUser = kind === "search" ? c.env.JOBS_SEARCH_RL : c.env.JOBS_READ_RL;
  if (!(await perUser.limit({ key: userId })).success) return { status: 429, detail: "RATE_LIMITED" };
  const ip = c.req.header("cf-connecting-ip");
  if (ip && !(await c.env.JOBS_IP_RL.limit({ key: ip })).success) return { status: 429, detail: "RATE_LIMITED" };
  return null;
}

/** Counts one search or read for today; refused (and not counted) past the day's limit. */
export async function spend(env: Env, userId: string, kind: "searches" | "reads"): Promise<Limited> {
  const max = kind === "searches" ? DAILY_SEARCHES : DAILY_READS;
  const row = await env.DB.prepare(
    `INSERT INTO job_quota (user_id, day, ${kind}) VALUES (?, ?, 1)
     ON CONFLICT (user_id, day) DO UPDATE SET ${kind} = ${kind} + 1 WHERE ${kind} < ?
     RETURNING ${kind} AS n`
  )
    .bind(userId, today(), max)
    .first<{ n: number }>();
  return row ? null : { status: 429, detail: "JOBS_DAILY_LIMIT" };
}

/** Gives back a search that failed on harvest's side. */
export async function refund(env: Env, userId: string, kind: "searches" | "reads"): Promise<void> {
  await env.DB.prepare(`UPDATE job_quota SET ${kind} = MAX(${kind} - 1, 0) WHERE user_id = ? AND day = ?`)
    .bind(userId, today())
    .run();
}

/** Remembers the postings a search returned to this user, and forgets old ones. */
export async function rememberSeen(env: Env, userId: string, jobIds: string[]): Promise<void> {
  const now = new Date().toISOString();
  const weekAgo = new Date(Date.now() - 7 * 86400_000).toISOString().slice(0, 10);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM job_seen WHERE user_id = ? AND seen_at < ?").bind(userId, since(SEEN_HOURS)),
    env.DB.prepare("DELETE FROM job_quota WHERE user_id = ? AND day < ?").bind(userId, weekAgo),
    ...(jobIds.length
      ? [
          env.DB.prepare(
            `INSERT INTO job_seen (user_id, job_id, seen_at) SELECT ?, value, ? FROM json_each(?)
             ON CONFLICT (user_id, job_id) DO UPDATE SET seen_at = excluded.seen_at`
          ).bind(userId, now, JSON.stringify(jobIds)),
        ]
      : []),
  ]);
}

/** Whether this user got the posting in their own results in the last day. */
export async function wasSeen(env: Env, userId: string, jobId: string): Promise<boolean> {
  const row = await env.DB.prepare("SELECT 1 AS ok FROM job_seen WHERE user_id = ? AND job_id = ? AND seen_at >= ?")
    .bind(userId, jobId, since(SEEN_HOURS))
    .first<{ ok: number }>();
  return !!row;
}

import { Hono } from "hono";
import { z } from "zod";
import { ApplicationRow, Env, HonoVariables, SENIORITIES } from "../types";
import { jwtMiddleware } from "../lib/auth";
import { burst, person, pruneQuota, refund, rememberSeen, spend, wasSeen } from "../services/jobLimits";

/**
 * "Jobs for you": postings from harvest that fit the user's CV, and saving one
 * as an application. The CV text goes to harvest for this one match and is not
 * stored anywhere.
 */
const jobs = new Hono<{ Bindings: Env; Variables: HonoVariables }>();
jobs.use("*", jwtMiddleware());

const JOB_ID = /^[a-z0-9-]{1,32}:[A-Za-z0-9._-]{1,128}$/;

const MatchSchema = z.object({
  cv_text: z.string().min(50),
  country: z.string().regex(/^[A-Z]{2}$/).optional(),
  workplace: z.enum(["remote", "hybrid", "on-site"]).optional(),
  seniority: z.enum(SENIORITIES).optional(),
  // A Brazilian state (UF); only with country BR.
  state: z.string().regex(/^[A-Z]{2}$/).optional(),
  limit: z.number().int().min(1).max(30).default(30),
});

// ── POST /jobs/match ──────────────────────────────────────────────────────────

jobs.post("/match", async (c) => {
  const parsed = MatchSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ detail: "VALIDATION_ERROR", errors: parsed.error.flatten() }, 422);
  }
  const { cv_text, country, workplace, seniority, limit } = parsed.data;
  const state = country === "BR" ? parsed.data.state : undefined;
  const userId = c.get("userId");
  const who = await person(c.env, userId);
  if (!who) return c.json({ detail: "UNAUTHORIZED" }, 401);
  if (who.disposable) return c.json({ detail: "JOBS_EMAIL_NOT_ALLOWED" }, 403);

  const limited = (await burst(c, "search")) ?? (await spend(c.env, who, "searches"));
  if (limited) return c.json({ detail: limited.detail }, limited.status);
  c.executionCtx.waitUntil(pruneQuota(c.env));

  let matches;
  const query = { text: cv_text, country, workplace, seniority, state, limit };
  try {
    // One retry: Harvest's database resets for a moment when its scraping runs peak.
    matches = await c.env.HARVEST.matchJobs(query).catch(async () => {
      await new Promise((r) => setTimeout(r, 800));
      return c.env.HARVEST.matchJobs(query);
    });
  } catch (err) {
    console.error("[jobs] match failed", err instanceof Error ? err.message : err);
    await refund(c.env, who, "searches");
    return c.json({ detail: "JOBS_UNAVAILABLE" }, 503);
  }
  // Only postings returned here can then be read in full or saved.
  await rememberSeen(c.env, userId, matches.map((m) => m.id));

  // Which of them the user already saved, to link to the application instead.
  const saved = new Map<string, string>();
  if (matches.length) {
    const { results } = await c.env.DB.prepare(
      `SELECT id, job_id FROM applications
       WHERE user_id = ? AND job_id IN (SELECT value FROM json_each(?))`
    )
      .bind(c.get("userId"), JSON.stringify(matches.map((m) => m.id)))
      .all<{ id: string; job_id: string }>();
    for (const r of results) saved.set(r.job_id, r.id);
  }

  return c.json(
    matches.map(({ score: _score, ...m }) => ({ ...m, application_id: saved.get(m.id) ?? null }))
  );
});

// ── POST /jobs/save ───────────────────────────────────────────────────────────

const SaveSchema = z.object({ job_id: z.string().regex(JOB_ID) });

jobs.post("/save", async (c) => {
  const parsed = SaveSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ detail: "VALIDATION_ERROR", errors: parsed.error.flatten() }, 422);
  }
  const userId = c.get("userId");
  const { job_id } = parsed.data;

  const existing = await c.env.DB.prepare("SELECT id FROM applications WHERE user_id = ? AND job_id = ?")
    .bind(userId, job_id)
    .first<{ id: string }>();
  if (existing) return c.json({ application_id: existing.id });

  // Saving copies the full posting: only for postings this user got in their own results.
  if (!(await wasSeen(c.env, userId, job_id))) return c.json({ detail: "NOT_FOUND" }, 404);
  const who = await person(c.env, userId);
  if (!who) return c.json({ detail: "UNAUTHORIZED" }, 401);
  const limited = (await burst(c, "read")) ?? (await spend(c.env, who, "reads"));
  if (limited) return c.json({ detail: limited.detail }, limited.status);

  let found;
  try {
    found = await c.env.HARVEST.job(job_id);
  } catch (err) {
    console.error("[jobs] lookup failed", err instanceof Error ? err.message : err);
    return c.json({ detail: "JOBS_UNAVAILABLE" }, 503);
  }
  if (!found) return c.json({ detail: "NOT_FOUND" }, 404);
  const { job } = found;

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await c.env.DB.prepare(
    `INSERT INTO applications (id, user_id, company, title, description, applied_at, status, job_id, job_url, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'saved', ?, ?, ?, ?)`
  )
    .bind(
      id,
      userId,
      job.company.slice(0, 255),
      job.title.slice(0, 255),
      job.description || job.title,
      now,
      job_id,
      job.url,
      now,
      now
    )
    .run();
  return c.json({ application_id: id }, 201);
});

// ── GET /jobs/posting?id= ─────────────────────────────────────────────────────

/** Longest description returned: enough for any real posting, bounded for AI apps (MCP get_job). */
const DESCRIPTION_CHARS = 15_000;

/**
 * One posting in full, open or closed (a posting closed over 30 days ago
 * comes from harvest's archive, a few seconds slower). Ids contain a colon,
 * so the id is a query parameter.
 */
jobs.get("/posting", async (c) => {
  const jobId = c.req.query("id") ?? "";
  if (!JOB_ID.test(jobId)) return c.json({ detail: "VALIDATION_ERROR" }, 422);
  const userId = c.get("userId");

  // A saved posting can always be read; any other only if this user got it in their own results.
  const saved = await c.env.DB.prepare("SELECT id FROM applications WHERE user_id = ? AND job_id = ?")
    .bind(userId, jobId)
    .first<{ id: string }>();
  if (!saved) {
    if (!(await wasSeen(c.env, userId, jobId))) return c.json({ detail: "NOT_FOUND" }, 404);
    const who = await person(c.env, userId);
    if (!who) return c.json({ detail: "UNAUTHORIZED" }, 401);
    const limited = (await burst(c, "read")) ?? (await spend(c.env, who, "reads"));
    if (limited) return c.json({ detail: limited.detail }, limited.status);
  }

  let found;
  try {
    found = await c.env.HARVEST.job(jobId);
  } catch (err) {
    console.error("[jobs] posting failed", err instanceof Error ? err.message : err);
    return c.json({ detail: "JOBS_UNAVAILABLE" }, 503);
  }
  if (!found) return c.json({ detail: "NOT_FOUND" }, 404);
  const { job } = found;
  const open = found.tier === "hot" && !job.removed_at;

  return c.json({
    id: job.id,
    title: job.title,
    company: job.company,
    location: job.location ?? null,
    country: job.country ?? null,
    workplace: job.workplace ?? null,
    employment_type: job.employment_type ?? null,
    posted_at: job.posted_at ?? null,
    seniority: job.seniority ?? null,
    salary: job.salary_currency
      ? { min: job.salary_min ?? null, max: job.salary_max ?? null, currency: job.salary_currency, period: job.salary_period ?? "month" }
      : null,
    url: job.url,
    open,
    closed_at: open ? null : (job.removed_at ?? null),
    description: (job.description ?? "").slice(0, DESCRIPTION_CHARS),
    application_id: saved?.id ?? null,
  });
});

// ── GET /jobs/status/:application_id ──────────────────────────────────────────

/**
 * Whether the posting behind a saved application is still open. A posting
 * closed over 30 days ago is looked up in harvest's archive, which takes a few
 * seconds.
 */
jobs.get("/status/:application_id", async (c) => {
  const app = await c.env.DB.prepare("SELECT job_id FROM applications WHERE id = ? AND user_id = ?")
    .bind(c.req.param("application_id"), c.get("userId"))
    .first<Pick<ApplicationRow, "job_id">>();
  if (!app?.job_id) return c.json({ detail: "NOT_FOUND" }, 404);

  let found;
  try {
    found = await c.env.HARVEST.job(app.job_id);
  } catch (err) {
    console.error("[jobs] status failed", err instanceof Error ? err.message : err);
    return c.json({ detail: "JOBS_UNAVAILABLE" }, 503);
  }
  if (!found) return c.json({ open: null, closed_at: null });
  // Only closed postings leave D1, so one found in the archive is closed.
  const open = found.tier === "hot" && !found.job.removed_at;
  return c.json({ open, closed_at: open ? null : (found.job.removed_at ?? null) });
});

export default jobs;

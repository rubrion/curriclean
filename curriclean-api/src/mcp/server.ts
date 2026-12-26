/**
 * /mcp — CurriClean for AI tools (Claude, ChatGPT…) over MCP, behind OAuth
 * (src/index.ts, src/mcp/authorize.ts).
 *
 * Each tool calls the same REST routes the web app uses, in-process, with a
 * short-lived token for the user who connected the tool: same validation,
 * same credits, same caching, no second code path.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import app from "../app";
import { signJwt } from "../lib/auth";
import { Env, SENIORITIES } from "../types";
import { MODEL_DISCLOSURE } from "../services/llm";

/** What the OAuth grant carries (mcp/authorize.ts). */
export interface McpProps {
  userId: string;
  clientName: string;
}

const STATUSES = ["saved", "applied", "interviewing", "offer", "rejected", "withdrawn"] as const;
const SITE = "https://curriclean.com";

const text = (v: unknown) => ({ content: [{ type: "text" as const, text: typeof v === "string" ? v : JSON.stringify(v, null, 2) }] });
const error = (msg: string) => ({ ...text(msg), isError: true });

/** API error body → a sentence the model can relay. */
function explain(status: number, body: Record<string, unknown>): string {
  switch (body?.detail) {
    case "NOT_FOUND":
      return "No application with that id in this account.";
    case "INSUFFICIENT_CREDITS":
      return `Not enough credits: this needs ${body.needed}, the account has ${body.have}. The daily free credit resets at midnight UTC; more credits can be bought at ${SITE}/billing.`;
    case "DAILY_TOKEN_LIMIT":
      return "The account reached today's AI usage limit. It resets at midnight UTC.";
    case "ANALYSIS_REQUIRED":
      return "This application has no fit analysis yet; tailoring targets the gaps that analysis finds.";
    case "JOBS_DAILY_LIMIT":
      return "The account reached today's limit for job searches or full postings. It resets at midnight UTC; saved applications stay readable.";
    case "JOBS_EMAIL_NOT_ALLOWED":
      return "Job search isn't available for accounts on a temporary email address. Sign up with a permanent email to use it.";
    case "RATE_LIMITED":
      return "Too many job requests in a short time. Wait a minute before trying again.";
    case "JOBS_UNAVAILABLE":
      return "CurriClean's job listings didn't answer this time. Trying again usually works.";
    case "LLM_ERROR":
      return "The AI model didn't answer this time. Trying again usually works.";
    case "VALIDATION_ERROR":
      return `Invalid input: ${JSON.stringify(body.errors ?? {})}`;
    default:
      return `CurriClean returned an error (${status}).`;
  }
}

type Call = (method: string, path: string, body?: unknown) => Promise<{ ok: boolean; status: number; data: any }>;

/** A caller for the REST app, signed as the connected user. */
async function caller(env: Env, ctx: ExecutionContext, userId: string): Promise<Call> {
  const token = await signJwt({ sub: userId, via: "mcp" }, env.JWT_SECRET);
  return async (method, path, body) => {
    const res = await app.fetch(
      new Request(`https://api.curriclean.com${path}`, {
        method,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
      ctx
    );
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  };
}

/** List view: no long job description, just what picks an application. */
const brief = (a: any) => ({
  id: a.id,
  company: a.company,
  title: a.title,
  status: a.status,
  applied_at: a.applied_at,
  fit_score: a.analysis?.score ?? null,
  has_tailored_cv: !!a.tailored,
  updated_at: a.updated_at,
});

const full = (a: any) => ({ ...a, open_in_curriclean: `${SITE}/applications/${a.id}` });

const idInput = { application_id: z.string().min(1).describe("Application id (from list_applications or create_application).") };
const cvInput = {
  ...idInput,
  cv_text: z.string().min(50).describe("The signed-in user's own CV as plain text, which they shared in the chat. Used for this run only; CurriClean never stores it."),
  language: z.enum(["en", "pt"]).default("en").describe("Language of the result: en (English) or pt (Portuguese)."),
  force: z.boolean().default(false).describe("Run again even when this CV was already analysed for this job, instead of returning the saved result."),
};

function buildServer(call: Call): McpServer {
  const server = new McpServer(
    { name: "CurriClean", version: "1.0.0" },
    {
      instructions:
        "CurriClean helps a job seeker find open jobs, track applications and check how well their CV fits each job. " +
        "To find jobs: find_jobs with the user's CV text returns open postings that fit it, best first; get_job gives " +
        "one posting in full. There are two ways to check fit. You can compare the CV with the posting yourself after " +
        "get_job: nothing is saved. Or save it with save_job (or create_application for a job found elsewhere, with " +
        "its full description) and run analyze_fit, which stores a fit score, strengths, gaps and interview questions " +
        "on the application and uses the user's credits (get_credits shows the balance); tailor_cv then rewrites CV " +
        "bullets for the gaps. Ask the user for their CV text when you don't have it; it is used for each call and " +
        "never stored. Use only the user's own CV: CurriClean helps a job seeker with their own search and is not for " +
        "screening, scoring or ranking other people. Keep statuses current with update_application as the user moves " +
        "through the process.",
    }
  );

  server.registerTool(
    "list_applications",
    {
      title: "List applications",
      description: "The user's job applications, newest first: company, title, status, date applied and fit score.",
      inputSchema: { status: z.enum(STATUSES).optional().describe("Only applications with this status.") },
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async ({ status }) => {
      const r = await call("GET", `/applications${status ? `?status=${status}` : ""}`);
      return r.ok ? text((r.data as any[]).map(brief)) : error(explain(r.status, r.data));
    }
  );

  server.registerTool(
    "get_application",
    {
      title: "Get application",
      description: "One application in full: the job description, status, dates, its fit analysis and tailored CV suggestions, when they exist.",
      inputSchema: idInput,
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async ({ application_id }) => {
      const r = await call("GET", `/applications/${encodeURIComponent(application_id)}`);
      return r.ok ? text(full(r.data)) : error(explain(r.status, r.data));
    }
  );

  server.registerTool(
    "get_stats",
    {
      title: "Job search stats",
      description: "Totals for the user's search: applications by status, average fit score, scores over time and credits spent.",
      inputSchema: {},
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async () => {
      const r = await call("GET", "/applications/stats");
      return r.ok ? text(r.data) : error(explain(r.status, r.data));
    }
  );

  server.registerTool(
    "get_credits",
    {
      title: "Credits",
      description: "The account's credit balance, today's free credit left and what each AI action costs.",
      inputSchema: {},
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async () => {
      const r = await call("GET", "/billing");
      if (!r.ok) return error(explain(r.status, r.data));
      const b = r.data;
      return text({
        unlimited: b.unlimited,
        wallet_credits: b.credits,
        daily_free_credit_left: b.daily_credit_left,
        daily_free_credit: b.daily_credit,
        prices: { analyze_fit: b.prices.analysis, tailor_cv: b.prices.tailor },
        buy_credits: `${SITE}/billing`,
      });
    }
  );

  server.registerTool(
    "create_application",
    {
      title: "Save a job application",
      description: "Saves a job to the user's tracker with its company, title and full job description.",
      inputSchema: {
        company: z.string().min(1).max(255),
        title: z.string().min(1).max(255).describe("Job title."),
        description: z.string().min(1).describe("The full job description, as posted."),
        status: z.enum(STATUSES).default("saved").describe("saved (not applied yet), applied, interviewing, offer, rejected or withdrawn."),
        applied_at: z.string().datetime().optional().describe("ISO 8601 date-time it was applied to or saved; default now."),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async ({ applied_at, ...rest }) => {
      const r = await call("POST", "/applications", { ...rest, applied_at: applied_at ?? new Date().toISOString() });
      return r.ok ? text(full(r.data)) : error(explain(r.status, r.data));
    }
  );

  server.registerTool(
    "update_application",
    {
      title: "Update application",
      description: "Changes an application's status, company, title, job description or date. Only the fields given change; they replace the old values.",
      inputSchema: {
        ...idInput,
        status: z.enum(STATUSES).optional(),
        company: z.string().min(1).max(255).optional(),
        title: z.string().min(1).max(255).optional(),
        description: z.string().min(1).optional().describe("Replaces the job description."),
        applied_at: z.string().datetime().optional(),
      },
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
    async ({ application_id, ...fields }) => {
      const r = await call("PATCH", `/applications/${encodeURIComponent(application_id)}`, fields);
      return r.ok ? text(full(r.data)) : error(explain(r.status, r.data));
    }
  );

  server.registerTool(
    "delete_application",
    {
      title: "Delete application",
      description: "Permanently deletes an application with its fit analysis and tailored CV suggestions.",
      inputSchema: idInput,
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
    async ({ application_id }) => {
      const r = await call("DELETE", `/applications/${encodeURIComponent(application_id)}`);
      return r.ok ? text({ deleted: application_id }) : error(explain(r.status, r.data));
    }
  );

  const jobIdInput = {
    job_id: z.string().regex(/^[a-z0-9-]{1,32}:[A-Za-z0-9._-]{1,128}$/).describe("Posting id (job_id) from find_jobs."),
  };

  server.registerTool(
    "find_jobs",
    {
      title: "Find jobs that fit my CV",
      description:
        "Open job postings that fit the user's own CV, best first, from company career pages and job boards " +
        "(mostly Brazil, plus the US, Europe and Portugal). Returns each posting's id, title, company, location, " +
        "work model, seniority, pay (as posted, or else a typical range from similar postings, marked as an estimate), " +
        "link, a short excerpt and, if the user already saved it, its application id. Filters: country, Brazilian " +
        "state, work model and seniority. For the user's own job search only.",
      inputSchema: {
        cv_text: z.string().min(50).describe("The signed-in user's own CV as plain text, which they shared in the chat. Used for this search only; CurriClean never stores it."),
        country: z.string().regex(/^[A-Z]{2}$/).optional().describe("Only postings in this country, as an ISO code: BR, PT, US, GB, DE…"),
        workplace: z.enum(["remote", "hybrid", "on-site"]).optional().describe("Only postings with this work model."),
        seniority: z.enum(SENIORITIES).optional().describe("Only postings at this level: intern (internships, apprenticeships), junior, mid, senior, lead (tech lead, staff, specialist) or manager (coordinator, manager, head, director)."),
        state: z.string().regex(/^[A-Z]{2}$/).optional().describe("Only postings in this Brazilian state, as its UF: SP, RJ, MG… Needs country BR."),
        limit: z.number().int().min(1).max(30).default(10).describe("How many postings, 1 to 30."),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async (args) => {
      const r = await call("POST", "/jobs/match", args);
      if (!r.ok) return error(explain(r.status, r.data));
      const jobs = r.data as any[];
      if (jobs.length === 0) return text("No open postings fit these filters. Try without the state, seniority, country or work model.");
      return text(
        jobs.map((j) => ({
          job_id: j.id,
          title: j.title,
          company: j.company,
          location: j.location ?? ([j.city, j.state].filter(Boolean).join(", ") || null),
          country: j.country,
          workplace: j.workplace,
          seniority: j.seniority,
          salary: j.salary
            ? { min: j.salary.min, max: j.salary.max, currency: j.salary.currency, period: j.salary.period }
            : null,
          salary_estimate: j.salary_estimate
            ? {
                per_month: { low: j.salary_estimate.p25, typical: j.salary_estimate.p50, high: j.salary_estimate.p75 },
                currency: j.salary_estimate.currency,
                based_on_postings: j.salary_estimate.n,
                note: "Not stated in the posting: typical pay of similar postings that do state it.",
              }
            : null,
          posted_at: j.posted_at,
          url: j.url,
          excerpt: j.excerpt,
          saved_as_application: j.application_id,
        }))
      );
    }
  );

  server.registerTool(
    "get_job",
    {
      title: "Get a job posting",
      description:
        "One job posting in full: title, company, location, work model, link, whether it is still open, and its full " +
        "description, to compare with the user's CV. A posting that closed over a month ago is fetched from the " +
        "archive and takes a few seconds.",
      inputSchema: jobIdInput,
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async ({ job_id }) => {
      const r = await call("GET", `/jobs/posting?id=${encodeURIComponent(job_id)}`);
      if (r.status === 404) return error("No posting with that id.");
      return r.ok ? text(r.data) : error(explain(r.status, r.data));
    }
  );

  server.registerTool(
    "save_job",
    {
      title: "Save a job to my applications",
      description:
        "Saves a posting from find_jobs to the user's tracker as a 'saved' application with its full description and " +
        "link, or returns the existing application if it was saved before.",
      inputSchema: jobIdInput,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ job_id }) => {
      const r = await call("POST", "/jobs/save", { job_id });
      if (r.status === 404) return error("No posting with that id.");
      if (!r.ok) return error(explain(r.status, r.data));
      const id = r.data.application_id;
      return text({ application_id: id, open_in_curriclean: `${SITE}/applications/${id}` });
    }
  );

  server.registerTool(
    "analyze_fit",
    {
      title: "Check my CV against a job",
      description:
        "Helps the user prepare their own application: compares the user's own CV with the job description of one of " +
        "their saved applications and returns a fit score (0-100), a summary, the user's strengths, the gaps to work on " +
        "and likely interview questions. Saves the result on that application, replacing the previous one; the same CV " +
        "for the same job returns the saved result unless force is set. For the user's own job search only, not for " +
        "evaluating or ranking other candidates. " + MODEL_DISCLOSURE,
      inputSchema: cvInput,
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
    },
    async ({ application_id, force, ...body }) => {
      const r = await call("POST", `/applications/${encodeURIComponent(application_id)}/match${force ? "?force=true" : ""}`, body);
      return r.ok ? text({ ...r.data, open_in_curriclean: `${SITE}/applications/${application_id}` }) : error(explain(r.status, r.data));
    }
  );

  server.registerTool(
    "tailor_cv",
    {
      title: "Tailor CV",
      description:
        "Suggests a headline, a summary and rewritten CV bullets (original, improved, reason) aimed at the gaps of the " +
        "application's fit analysis, plus keywords from the job, and saves them on the application, replacing the " +
        "previous ones. Needs a fit analysis on the application. The same CV returns the saved result unless force is " +
        "set. Works on the user's own CV only. " + MODEL_DISCLOSURE,
      inputSchema: cvInput,
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
    },
    async ({ application_id, force, ...body }) => {
      const r = await call("POST", `/applications/${encodeURIComponent(application_id)}/tailor${force ? "?force=true" : ""}`, body);
      return r.ok ? text({ ...r.data, open_in_curriclean: `${SITE}/applications/${application_id}` }) : error(explain(r.status, r.data));
    }
  );

  return server;
}

/** The /mcp handler the OAuth provider calls with the grant's props. */
export const mcpHandler = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext & { props?: McpProps }): Promise<Response> {
    const p = ctx.props;
    if (!p?.userId) return new Response("unauthorized", { status: 401 });
    // The grant outlives the account: still there?
    const user = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(p.userId).first();
    if (!user) {
      return new Response(JSON.stringify({ error: "access_revoked" }), { status: 403, headers: { "Content-Type": "application/json" } });
    }
    const server = buildServer(await caller(env, ctx, p.userId));
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    await server.connect(transport);
    return transport.handleRequest(request);
  },
};

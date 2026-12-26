export type ApplicationStatus =
  | "saved"
  | "applied"
  | "interviewing"
  | "offer"
  | "rejected"
  | "withdrawn";

// ── Database row shapes ───────────────────────────────────────────────────────

export interface UserRow {
  id: string;
  email: string;
  email_verified: string | null;
  password_hash: string | null;
  name: string | null;
  image: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApplicationRow {
  id: string;
  user_id: string;
  company: string;
  title: string;
  description: string;
  applied_at: string;
  status: ApplicationStatus;
  analysis: string | null;
  analysis_hash: string | null;
  analysis_updated_at: string | null;
  tailored: string | null;
  tailored_hash: string | null;
  tailored_updated_at: string | null;
  job_id: string | null;
  job_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface TokenUsageRow {
  id: string;
  user_id: string;
  day: string;
  tokens_in: number;
  tokens_out: number;
  credits_used: number;
  created_at: string;
  updated_at: string;
}

export interface VerificationTokenRow {
  identifier: string;
  token: string;
  expires: string;
}

// ── API response shapes ───────────────────────────────────────────────────────

export interface UserOut {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  email_verified: boolean;
}

// ── Cloudflare bindings ───────────────────────────────────────────────────────

export interface Env {
  // Bindings
  DB: D1Database;
  BUDGET_KV: KVNamespace;
  AI: Ai;
  EMAIL: SendEmail;
  OAUTH_KV: KVNamespace;
  /** Workers Rate Limiting on "Jobs for you" (src/services/jobLimits.ts). */
  JOBS_SEARCH_RL: RateLimit;
  JOBS_READ_RL: RateLimit;
  JOBS_IP_RL: RateLimit;
  /** Job postings: the harvest Worker's HarvestApi entrypoint (rubrion/harvest). */
  HARVEST: Fetcher & HarvestApi;
  /** Injected by workers-oauth-provider (src/index.ts). */
  OAUTH_PROVIDER: import("@cloudflare/workers-oauth-provider").OAuthHelpers;

  // Secrets (set via wrangler secret put)
  JWT_SECRET: string;
  AUTH_SHARED_SECRET: string;
  /** Turnstile widget "CurriClean sign-up" (src/lib/turnstile.ts). */
  TURNSTILE_SECRET?: string;
  /** Comma-separated sites a sign-up's Turnstile token may come from. */
  TURNSTILE_HOSTNAMES?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;

  // Vars (non-sensitive, set in wrangler.jsonc)
  DAILY_TOKEN_BUDGET: string;
  CV_PDF_MAX_BYTES: string;
  FRONTEND_URL: string;
  EMAIL_FROM: string;
  FREE_DAILY_CREDITS?: string;
  UNLIMITED_FOR?: string;
  STRIPE_PUBLISHABLE_KEY?: string;
  /** Domain-check token from the OpenAI plugin dashboard. */
  OPENAI_APPS_CHALLENGE?: string;
  /** Domain-check tokens from Google's Connected Console (comma-separated). */
  GOOGLE_CONNECTED_APPS_TOKENS?: string;
}

// ── Harvest (service binding) ─────────────────────────────────────────────────

/** A posting matched to a CV. Mirrors JobMatch in rubrion/harvest src/datasets/jobs/vectors.ts. */
export interface JobMatch {
  id: string;
  score: number;
  title: string;
  company: string;
  location: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  workplace: string | null;
  employment_type: string | null;
  url: string;
  posted_at: string | null;
  excerpt: string;
  seniority: Seniority | null;
  /** Pay the posting states. */
  salary: { min: number | null; max: number | null; currency: string; period: string; source: "api" | "text" } | null;
  /** For a posting that states no pay: what similar postings (role, level, country) state, per month. */
  salary_estimate: {
    p25: number;
    p50: number;
    p75: number;
    currency: string;
    period: "month";
    n: number;
    companies: number;
    anyLevel: boolean;
  } | null;
}

export const SENIORITIES = ["intern", "junior", "mid", "senior", "lead", "manager"] as const;
export type Seniority = (typeof SENIORITIES)[number];

/** The fields of a posting this app reads, from D1 (hot) or the archive. */
export interface HarvestJob {
  id: string;
  title: string;
  company: string;
  description: string;
  url: string;
  removed_at: string | null;
  location?: string | null;
  country?: string | null;
  workplace?: string | null;
  employment_type?: string | null;
  posted_at?: string | null;
  seniority?: Seniority | null;
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string | null;
  salary_period?: string | null;
}

/** RPC methods of harvest's HarvestApi entrypoint that this app calls. */
export interface HarvestApi {
  matchJobs(query: {
    text: string;
    country?: string;
    workplace?: "remote" | "hybrid" | "on-site";
    seniority?: Seniority;
    /** A Brazilian state (UF). */
    state?: string;
    limit?: number;
  }): Promise<JobMatch[]>;
  job(id: string): Promise<{ tier: "hot" | "archive"; job: HarvestJob } | null>;
  catalog(perSource?: number): Promise<{
    sources: { source: string; open: number }[];
    companies: { source: string; company: string; open: number }[];
  }>;
}

// ── Hono context variable types ───────────────────────────────────────────────

export interface HonoVariables {
  userId: string;
}

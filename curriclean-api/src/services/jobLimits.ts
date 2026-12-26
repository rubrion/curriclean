import type { Context } from "hono";
import type { Env, HonoVariables } from "../types";

/**
 * Limits on "Jobs for you", so nobody can copy the postings wholesale:
 * - searches and full-posting reads per day, per person: aliases of one
 *   mailbox (Gmail dots, +tags) share one quota, and accounts younger than
 *   NEW_ACCOUNT_DAYS get a smaller one;
 * - throwaway-email domains get no job search;
 * - bursts per minute (Workers Rate Limiting: per account, and per IP across
 *   accounts);
 * - a ceiling on searches and reads across everyone per day, in case many
 *   accounts are used together;
 * - a posting can only be read in full or saved if the user got it in their
 *   own results in the last day (or already saved it), so ids can't be walked.
 * Account sign-ups per IP are limited in routes/auth.ts (signupAllowed).
 */
export const DAILY_SEARCHES = 30;
export const DAILY_READS = 100;
const NEW_ACCOUNT_DAYS = 3;
const NEW_ACCOUNT_SEARCHES = 10;
const NEW_ACCOUNT_READS = 30;
/** Across everyone, per day. Far above real use; raise them as usage grows. Hitting one is logged. */
const ALL_SEARCHES = 100_000;
const ALL_READS = 100_000;
const SEEN_HOURS = 24;
/**
 * Sign-ups per IP per hour. Mobile carriers put hundreds of customers behind
 * one IP, and an ad brings many of them in the same hour; bots are stopped
 * before this, by Turnstile.
 */
export const SIGNUPS_PER_IP_HOUR = 100;
/**
 * New accounts per email domain per UTC day, outside the big mailbox
 * providers: a domain with catch-all email gives one person unlimited
 * addresses, so it can't add more than this many accounts a day. Room for a
 * university class or a company team that signs up together.
 */
export const SIGNUPS_PER_DOMAIN_DAY = 30;
const MAILBOX_PROVIDERS = new Set([
  "gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "live.com", "msn.com", "outlook.com.br",
  "hotmail.com.br", "live.com.pt", "hotmail.pt", "yahoo.com", "yahoo.com.br", "ymail.com", "icloud.com",
  "me.com", "mac.com", "aol.com", "proton.me", "protonmail.com", "pm.me", "gmx.com", "gmx.de", "gmx.net",
  "web.de", "mail.com", "zoho.com", "yandex.com", "uol.com.br", "bol.com.br", "terra.com.br", "ig.com.br",
  "globo.com", "globomail.com", "r7.com", "sapo.pt", "outlook.pt", "fastmail.com", "tutanota.com", "tuta.io",
]);

/** Throwaway-mailbox services. */
const DISPOSABLE = new Set([
  "mailinator.com", "guerrillamail.com", "guerrillamail.net", "guerrillamail.org", "sharklasers.com", "grr.la",
  "10minutemail.com", "10minutemail.net", "temp-mail.org", "tempmail.com", "tempmail.net", "temp-mail.io",
  "tempmailo.com", "tempail.com", "yopmail.com", "yopmail.net", "yopmail.fr", "getnada.com", "nada.email",
  "trashmail.com", "trashmail.de", "dispostable.com", "maildrop.cc", "mailnesia.com", "mintemail.com",
  "throwawaymail.com", "fakeinbox.com", "emailondeck.com", "mohmal.com", "mailcatch.com", "spamgourmet.com",
  "moakt.com", "burnermail.io", "inboxkitten.com", "1secmail.com", "1secmail.net", "1secmail.org",
  "emailfake.com", "fakemail.net", "tmail.ws", "tmpmail.org", "tmpmail.net", "mail.tm", "mailpoof.com",
  "discard.email", "spambox.us", "mytemp.email", "minuteinbox.com", "luxusmail.org", "byom.de",
]);

const GMAIL = new Set(["gmail.com", "googlemail.com"]);

/** One mailbox, however it is written: lowercase, no +tag, and no dots for Gmail. */
export function canonicalEmail(email: string): string {
  const [local, domain = ""] = email.trim().toLowerCase().split("@");
  let user = local.split("+")[0];
  let host = domain;
  if (GMAIL.has(host)) {
    user = user.replace(/\./g, "");
    host = "gmail.com";
  }
  return `${user}@${host}`;
}

export const isDisposable = (email: string) => DISPOSABLE.has(email.trim().toLowerCase().split("@")[1] ?? "");

async function sha256(text: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** The quota key of a mailbox: a hash of its canonical email, so the email itself isn't stored here. */
export const personKey = async (email: string) => `p:${await sha256(canonicalEmail(email))}`;

/** Whose quota a request uses: a hash of the canonical email (never the email itself), and the account's age. */
export interface Person {
  key: string;
  isNew: boolean;
  disposable: boolean;
}

export async function person(env: Env, userId: string): Promise<Person | null> {
  const row = await env.DB.prepare("SELECT email, created_at FROM users WHERE id = ?")
    .bind(userId)
    .first<{ email: string; created_at: string }>();
  if (!row) return null;
  return {
    key: await personKey(row.email),
    isNew: Date.now() - Date.parse(row.created_at) < NEW_ACCOUNT_DAYS * 86400_000,
    disposable: isDisposable(row.email),
  };
}

/**
 * Whether one more account may be created with this email's domain today.
 * The big mailbox providers aren't capped (each address there is its own
 * mailbox); throwaway domains are refused outright.
 */
export async function domainSignupAllowed(env: Env, email: string): Promise<boolean> {
  const domain = email.trim().toLowerCase().split("@")[1] ?? "";
  if (MAILBOX_PROVIDERS.has(domain)) return true;
  if (DISPOSABLE.has(domain)) return false;
  const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE lower(email) LIKE ? AND created_at >= ?")
    .bind(`%@${domain}`, new Date().toISOString().slice(0, 10))
    .first<{ n: number }>();
  return (row?.n ?? 0) < SIGNUPS_PER_DOMAIN_DAY;
}

/** Whether this IP may create another account this hour (counted in KV; a rough count is enough). */
export async function signupAllowed(env: Env, ip: string | undefined): Promise<boolean> {
  if (!ip) return true;
  const key = `signup:${ip}:${new Date().toISOString().slice(0, 13)}`;
  const n = Number((await env.BUDGET_KV.get(key)) ?? 0);
  if (n >= SIGNUPS_PER_IP_HOUR) return false;
  await env.BUDGET_KV.put(key, String(n + 1), { expirationTtl: 7200 });
  return true;
}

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

/** Counts one search or read for today; refused (and not counted) past the person's or everyone's limit. */
export async function spend(env: Env, who: Person, kind: "searches" | "reads"): Promise<Limited> {
  const max =
    kind === "searches"
      ? who.isNew ? NEW_ACCOUNT_SEARCHES : DAILY_SEARCHES
      : who.isNew ? NEW_ACCOUNT_READS : DAILY_READS;
  const total = await env.DB.prepare(`SELECT COALESCE(SUM(${kind}), 0) AS n FROM job_quota WHERE day = ?`)
    .bind(today())
    .first<{ n: number }>();
  if ((total?.n ?? 0) >= (kind === "searches" ? ALL_SEARCHES : ALL_READS)) {
    console.warn(`[jobs] daily ceiling reached for ${kind} across all users`);
    return { status: 429, detail: "JOBS_DAILY_LIMIT" };
  }
  const row = await env.DB.prepare(
    `INSERT INTO job_quota (user_id, day, ${kind}) VALUES (?, ?, 1)
     ON CONFLICT (user_id, day) DO UPDATE SET ${kind} = ${kind} + 1 WHERE ${kind} < ?
     RETURNING ${kind} AS n`
  )
    .bind(who.key, today(), max)
    .first<{ n: number }>();
  return row ? null : { status: 429, detail: "JOBS_DAILY_LIMIT" };
}

/** Gives back a search that failed on harvest's side. */
export async function refund(env: Env, who: Person, kind: "searches" | "reads"): Promise<void> {
  await env.DB.prepare(`UPDATE job_quota SET ${kind} = MAX(${kind} - 1, 0) WHERE user_id = ? AND day = ?`)
    .bind(who.key, today())
    .run();
}

/** Quota rows older than a week (once a day is enough; called from searches). */
export async function pruneQuota(env: Env): Promise<void> {
  const weekAgo = new Date(Date.now() - 7 * 86400_000).toISOString().slice(0, 10);
  await env.DB.prepare("DELETE FROM job_quota WHERE day < ?").bind(weekAgo).run();
}

/** Remembers the postings a search returned to this user, and forgets old ones. */
export async function rememberSeen(env: Env, userId: string, jobIds: string[]): Promise<void> {
  const now = new Date().toISOString();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM job_seen WHERE user_id = ? AND seen_at < ?").bind(userId, since(SEEN_HOURS)),
    ...(jobIds.length
      ? [
          env.DB.prepare(
            // WHERE true: without a WHERE, SQLite reads ON CONFLICT as a join's ON and fails ("near DO").
            `INSERT INTO job_seen (user_id, job_id, seen_at) SELECT ?, value, ? FROM json_each(?) WHERE true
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

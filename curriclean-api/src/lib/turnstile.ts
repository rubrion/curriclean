import type { Env } from "../types";

/**
 * Cloudflare Turnstile: the bot check on sign-up (widget "CurriClean sign-up").
 * The browser gets a single-use token from the widget; this asks Siteverify
 * whether it is genuine, was made for this action, and on one of our sites
 * (TURNSTILE_HOSTNAMES). Anything else, including Siteverify not answering,
 * is a refusal.
 */
export async function verifyTurnstile(env: Env, token: unknown, action: string, ip: string | undefined): Promise<boolean> {
  const hostnames = new Set(
    (env.TURNSTILE_HOSTNAMES ?? "")
      .split(",")
      .map((h) => h.trim())
      .filter(Boolean)
  );
  if (typeof token !== "string" || token.length === 0 || token.length > 2048 || hostnames.size === 0 || !env.TURNSTILE_SECRET) {
    return false;
  }
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, ...(ip ? { remoteip: ip } : {}) }),
    });
    if (!res.ok) return false;
    const result = (await res.json()) as { success?: boolean; action?: string; hostname?: string };
    return result.success === true && result.action === action && hostnames.has(result.hostname ?? "");
  } catch {
    return false;
  }
}

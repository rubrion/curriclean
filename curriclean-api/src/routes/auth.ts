import { Hono } from "hono";
import { z } from "zod";
import { Env, HonoVariables, UserOut, UserRow } from "../types";
import { jwtMiddleware, signJwt, safeCompare, SESSION_MAX_AGE, SESSION_TOKEN_TTL } from "../lib/auth";
import { hashPassword, verifyPassword } from "../lib/password";
import { sendVerifyEmail, sendResetEmail, EmailError, emailLang } from "../lib/email";
import { forgetUsage } from "../services/budget";
import { verifyTurnstile } from "../lib/turnstile";
import { domainSignupAllowed, personKey, signupAllowed } from "../services/jobLimits";

const auth = new Hono<{ Bindings: Env; Variables: HonoVariables }>();

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

// ── Helpers ───────────────────────────────────────────────────────────────────

function now(): string {
  return new Date().toISOString();
}

function userOut(row: UserRow): UserOut {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    image: row.image,
    email_verified: row.email_verified !== null,
  };
}

/** A web session's API token; auth_time (sign-in, epoch seconds) caps its renewals. */
function sessionToken(env: Env, userId: string, authTime: number): Promise<string> {
  return signJwt({ sub: userId, auth_time: authTime }, env.JWT_SECRET, SESSION_TOKEN_TTL);
}

async function mintToken(db: D1Database, identifier: string): Promise<string> {
  const token = Array.from(crypto.getRandomValues(new Uint8Array(48)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const expires = new Date(Date.now() + TOKEN_TTL_MS).toISOString();

  await db
    .prepare(
      "INSERT OR REPLACE INTO verification_tokens (identifier, token, expires) VALUES (?, ?, ?)"
    )
    .bind(identifier, token, expires)
    .run();

  return token;
}

async function consumeToken(
  db: D1Database,
  identifier: string,
  token: string
): Promise<boolean> {
  const row = await db
    .prepare("SELECT expires FROM verification_tokens WHERE identifier = ? AND token = ?")
    .bind(identifier, token)
    .first<{ expires: string }>();

  if (!row) return false;
  if (new Date(row.expires) < new Date()) {
    await db
      .prepare("DELETE FROM verification_tokens WHERE identifier = ? AND token = ?")
      .bind(identifier, token)
      .run();
    return false;
  }

  await db
    .prepare("DELETE FROM verification_tokens WHERE identifier = ? AND token = ?")
    .bind(identifier, token)
    .run();

  return true;
}

// ── POST /auth/register ───────────────────────────────────────────────────────

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(200),
  name: z.string().max(255).optional(),
  /** Cloudflare Turnstile token from the sign-up page's widget. */
  turnstile_token: z.string().max(2048).optional(),
});

auth.post("/register", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = RegisterSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ detail: "VALIDATION_ERROR", errors: parsed.error.flatten() }, 422);
  }

  const { email, password, name } = parsed.data;
  const ip = c.req.header("cf-connecting-ip");
  // A bot check first: the rest of sign-up only runs for a token Cloudflare confirms.
  if (!(await verifyTurnstile(c.env, parsed.data.turnstile_token, "signup", ip))) {
    return c.json({ detail: "BOT_CHECK_FAILED" }, 403);
  }
  if (!(await signupAllowed(c.env, ip))) {
    return c.json({ detail: "RATE_LIMITED" }, 429);
  }
  const existing = await c.env.DB.prepare("SELECT id, email_verified FROM users WHERE email = ?")
    .bind(email)
    .first<{ id: string; email_verified: string | null }>();

  if (existing?.email_verified) {
    // Already verified — silently return ok (no user enumeration)
    return c.json({ status: "ok" }, 201);
  }

  const n = now();
  let userId: string;

  if (existing) {
    // Re-send verification for unverified account
    userId = existing.id;
  } else {
    if (!(await domainSignupAllowed(c.env, email))) return c.json({ detail: "RATE_LIMITED" }, 429);
    userId = crypto.randomUUID();
    const hash = await hashPassword(password);
    await c.env.DB.prepare(
      "INSERT INTO users (id, email, password_hash, name, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
    )
      .bind(userId, email, hash, name ?? null, n, n)
      .run();
  }

  const token = await mintToken(c.env.DB, `verify:${email}`);
  try {
    await sendVerifyEmail(c.env, email, token, emailLang(c.req.header("Accept-Language")));
  } catch (err) {
    console.error("[email] verify send failed:", err instanceof EmailError ? err.message : err);
  }

  return c.json({ status: "ok" }, 201);
});

// ── POST /auth/verify ─────────────────────────────────────────────────────────

const VerifySchema = z.object({ token: z.string() });

auth.post("/verify", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = VerifySchema.safeParse(body);
  if (!parsed.success) return c.json({ detail: "VALIDATION_ERROR" }, 422);

  // Find which email this token belongs to
  const row = await c.env.DB.prepare(
    "SELECT identifier FROM verification_tokens WHERE token = ?"
  )
    .bind(parsed.data.token)
    .first<{ identifier: string }>();

  if (!row || !row.identifier.startsWith("verify:")) {
    return c.json({ detail: "INVALID_OR_EXPIRED_TOKEN" }, 400);
  }

  const email = row.identifier.slice("verify:".length);
  const valid = await consumeToken(c.env.DB, row.identifier, parsed.data.token);
  if (!valid) return c.json({ detail: "INVALID_OR_EXPIRED_TOKEN" }, 400);

  const user = await c.env.DB.prepare("SELECT id FROM users WHERE email = ?")
    .bind(email)
    .first<{ id: string }>();
  if (!user) return c.json({ detail: "USER_NOT_FOUND" }, 400);

  await c.env.DB.prepare("UPDATE users SET email_verified = ?, updated_at = ? WHERE id = ?")
    .bind(now(), now(), user.id)
    .run();

  return c.json({ status: "ok" });
});

// ── POST /auth/login ──────────────────────────────────────────────────────────

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

auth.post("/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) return c.json({ detail: "VALIDATION_ERROR" }, 422);

  const { email, password } = parsed.data;
  const user = await c.env.DB.prepare("SELECT * FROM users WHERE email = ?")
    .bind(email)
    .first<UserRow>();

  if (!user || !user.password_hash) {
    return c.json({ detail: "INVALID_CREDENTIALS" }, 401);
  }

  const match = await verifyPassword(password, user.password_hash);
  if (!match) return c.json({ detail: "INVALID_CREDENTIALS" }, 401);

  if (!user.email_verified) {
    return c.json({ detail: "EMAIL_NOT_VERIFIED" }, 403);
  }

  const token = await sessionToken(c.env, user.id, Math.floor(Date.now() / 1000));
  return c.json({ token, user: userOut(user) });
});

// ── POST /auth/forgot ─────────────────────────────────────────────────────────

const ForgotSchema = z.object({ email: z.string().email() });

auth.post("/forgot", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = ForgotSchema.safeParse(body);
  if (!parsed.success) return c.json({ detail: "VALIDATION_ERROR" }, 422);

  const { email } = parsed.data;
  const user = await c.env.DB.prepare(
    "SELECT id FROM users WHERE email = ? AND email_verified IS NOT NULL"
  )
    .bind(email)
    .first<{ id: string }>();

  if (user) {
    const token = await mintToken(c.env.DB, `reset:${email}`);
    try {
      await sendResetEmail(c.env, email, token, emailLang(c.req.header("Accept-Language")));
    } catch (err) {
      console.error("[email] reset send failed:", err instanceof EmailError ? err.message : err);
    }
  }

  return c.json({ status: "ok" });
});

// ── POST /auth/reset ──────────────────────────────────────────────────────────

const ResetSchema = z.object({
  token: z.string(),
  password: z.string().min(8).max(200),
});

auth.post("/reset", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = ResetSchema.safeParse(body);
  if (!parsed.success) return c.json({ detail: "VALIDATION_ERROR" }, 422);

  const { token, password } = parsed.data;

  const row = await c.env.DB.prepare(
    "SELECT identifier FROM verification_tokens WHERE token = ?"
  )
    .bind(token)
    .first<{ identifier: string }>();

  if (!row || !row.identifier.startsWith("reset:")) {
    return c.json({ detail: "INVALID_OR_EXPIRED_TOKEN" }, 400);
  }

  const email = row.identifier.slice("reset:".length);
  const valid = await consumeToken(c.env.DB, row.identifier, token);
  if (!valid) return c.json({ detail: "INVALID_OR_EXPIRED_TOKEN" }, 400);

  const user = await c.env.DB.prepare("SELECT id FROM users WHERE email = ?")
    .bind(email)
    .first<{ id: string }>();
  if (!user) return c.json({ detail: "USER_NOT_FOUND" }, 400);

  const hash = await hashPassword(password);
  await c.env.DB.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?")
    .bind(hash, now(), user.id)
    .run();

  return c.json({ status: "ok" });
});

// ── POST /auth/oauth-upsert ───────────────────────────────────────────────────

const OAuthUpsertSchema = z.object({
  email: z.string().email(),
  name: z.string().max(255).nullish(),
  image: z.string().url().nullish(),
});

auth.post("/oauth-upsert", async (c) => {
  const secret = c.req.header("X-Auth-Secret");
  if (!c.env.AUTH_SHARED_SECRET) {
    return c.json({ detail: "AUTH_SHARED_SECRET_NOT_CONFIGURED" }, 503);
  }
  if (!secret || !safeCompare(secret, c.env.AUTH_SHARED_SECRET)) {
    return c.json({ detail: "FORBIDDEN" }, 403);
  }

  const body = await c.req.json().catch(() => null);
  const parsed = OAuthUpsertSchema.safeParse(body);
  if (!parsed.success) return c.json({ detail: "VALIDATION_ERROR" }, 422);

  const { email, name, image } = parsed.data;
  const n = now();

  let user = await c.env.DB.prepare("SELECT * FROM users WHERE email = ?")
    .bind(email)
    .first<UserRow>();

  if (user) {
    await c.env.DB.prepare(
      "UPDATE users SET name = ?, image = ?, email_verified = COALESCE(email_verified, ?), updated_at = ? WHERE id = ?"
    )
      .bind(name ?? user.name, image ?? user.image, n, n, user.id)
      .run();
    user = (await c.env.DB.prepare("SELECT * FROM users WHERE id = ?")
      .bind(user.id)
      .first<UserRow>())!;
  } else {
    if (!(await domainSignupAllowed(c.env, email))) return c.json({ detail: "RATE_LIMITED" }, 429);
    const id = crypto.randomUUID();
    await c.env.DB.prepare(
      "INSERT INTO users (id, email, name, image, email_verified, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
      .bind(id, email, name ?? null, image ?? null, n, n, n)
      .run();
    user = (await c.env.DB.prepare("SELECT * FROM users WHERE id = ?")
      .bind(id)
      .first<UserRow>())!;
  }

  const token = await sessionToken(c.env, user.id, Math.floor(Date.now() / 1000));
  return c.json({ token, user: userOut(user) });
});


// ── POST /auth/session-token — renew a web session's API token ───────────────
// Server-to-server, like /oauth-upsert: the web server calls it with the user
// from its encrypted session cookie, so a token copied out of the browser
// can't renew itself. Refused once the session is 30 days old or the account
// is gone; the web app then signs the user out.

const SessionTokenSchema = z.object({
  user_id: z.string().min(1),
  auth_time: z.number().int().positive(),
});

auth.post("/session-token", async (c) => {
  const secret = c.req.header("x-auth-secret");
  if (!c.env.AUTH_SHARED_SECRET || !secret || !safeCompare(secret, c.env.AUTH_SHARED_SECRET)) {
    return c.json({ detail: "UNAUTHORIZED" }, 401);
  }
  const parsed = SessionTokenSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ detail: "VALIDATION_ERROR" }, 400);
  const { user_id, auth_time } = parsed.data;

  const nowSec = Math.floor(Date.now() / 1000);
  if (auth_time > nowSec + 60 || nowSec - auth_time > SESSION_MAX_AGE) {
    return c.json({ detail: "SESSION_EXPIRED" }, 401);
  }
  const user = await c.env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(user_id).first();
  if (!user) return c.json({ detail: "SESSION_EXPIRED" }, 401);

  return c.json({ token: await sessionToken(c.env, user_id, auth_time) });
});

// ── DELETE /auth/account — delete the signed-in account and all its data ──────
// Required by Google Play for apps that create accounts. Removes the user, their
// applications, usage, wallet, payments and ledger in one batch; Stripe keeps
// its own payment records. Remaining credits are lost.

auth.delete("/account", jwtMiddleware(), async (c) => {
  const userId = c.get("userId");
  const user = await c.env.DB.prepare("SELECT email FROM users WHERE id = ?")
    .bind(userId)
    .first<{ email: string }>();
  if (!user) return c.json({ detail: "NOT_FOUND" }, 404);

  const db = c.env.DB;
  await db.batch([
    db.prepare("DELETE FROM applications WHERE user_id = ?").bind(userId),
    db.prepare("DELETE FROM token_usage WHERE user_id = ?").bind(userId),
    db.prepare("DELETE FROM job_quota WHERE user_id = ?").bind(await personKey(user.email)),
    db.prepare("DELETE FROM job_seen WHERE user_id = ?").bind(userId),
    db.prepare("DELETE FROM ledger WHERE user_id = ?").bind(userId),
    db.prepare("DELETE FROM payments WHERE user_id = ?").bind(userId),
    db.prepare("DELETE FROM wallets WHERE user_id = ?").bind(userId),
    db
      .prepare("DELETE FROM verification_tokens WHERE identifier IN (?, ?)")
      .bind(`verify:${user.email}`, `reset:${user.email}`),
    db.prepare("DELETE FROM users WHERE id = ?").bind(userId),
  ]);
  await forgetUsage(c.env, userId);
  // Disconnect AI tools connected over MCP (their tokens stop working).
  for (let cursor: string | undefined, first = true; first || cursor; first = false) {
    const page = await c.env.OAUTH_PROVIDER.listUserGrants(userId, { limit: 100, cursor });
    await Promise.all(page.items.map((g) => c.env.OAUTH_PROVIDER.revokeGrant(g.id, userId)));
    cursor = page.cursor;
  }
  return c.body(null, 204);
});

export default auth;

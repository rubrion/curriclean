/**
 * MCP sign-in. The API has no browser session (Auth.js lives on the web
 * client), so the consent page is curriclean.com/connect:
 *
 *   GET  /oauth/authorize       validates the client's request, sends the browser to /connect
 *   GET  /oauth/consent?…       what /connect shows: client name, redirect host, scopes
 *   POST /oauth/consent         the signed-in user (Bearer) allows or denies → {redirect_to}
 *
 * workers-oauth-provider validates the client and redirect URI (again on
 * every call, from the original query) and issues the tokens.
 */
import { Hono } from "hono";
import { z } from "zod";
import type { AuthRequest } from "@cloudflare/workers-oauth-provider";
import { jwtMiddleware } from "../lib/auth";
import { Env, HonoVariables } from "../types";
import type { McpProps } from "./server";

export const MCP_SCOPE = "applications";

const authorize = new Hono<{ Bindings: Env; Variables: HonoVariables }>();

/** Re-parse the client's original /oauth/authorize query. */
function parse(env: Env, query: string): Promise<AuthRequest> {
  const q = query.startsWith("?") ? query : `?${query}`;
  return env.OAUTH_PROVIDER.parseAuthRequest(new Request(`https://api.curriclean.com/oauth/authorize${q}`));
}

const front = (env: Env) => (env.FRONTEND_URL || "https://curriclean.com").replace(/\/$/, "");

function invalid(err: unknown) {
  console.log("[mcp] bad authorize request:", String(err).slice(0, 300));
  return { detail: "INVALID_REQUEST" };
}

authorize.get("/authorize", async (c) => {
  const url = new URL(c.req.url);
  try {
    await parse(c.env, url.search);
  } catch (err) {
    return c.html(
      `<!doctype html><meta charset="utf-8"><title>CurriClean</title><body style="font-family:system-ui;max-width:32rem;margin:4rem auto;padding:0 1rem"><h1>CurriClean</h1><p>This connection request is invalid or has expired. Start again from your AI app.</p></body>`,
      400
    );
  }
  return c.redirect(`${front(c.env)}/connect${url.search}`, 302);
});

authorize.get("/consent", async (c) => {
  try {
    const d = await c.env.OAUTH_PROVIDER.describeConsent(await parse(c.env, new URL(c.req.url).search));
    return c.json({
      client: d.clientName,
      client_domain: d.clientDomain ?? null,
      redirect_host: d.redirectHost,
      redirect_is_local: d.redirectIsLoopback,
    });
  } catch (err) {
    return c.json(invalid(err), 400);
  }
});

const ConsentSchema = z.object({ query: z.string().min(1).max(8000), approve: z.boolean() });

authorize.post("/consent", jwtMiddleware(), async (c) => {
  const parsed = ConsentSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ detail: "VALIDATION_ERROR" }, 422);
  let request: AuthRequest;
  try {
    request = await parse(c.env, parsed.data.query);
  } catch (err) {
    return c.json(invalid(err), 400);
  }

  if (!parsed.data.approve) {
    const to = new URL(request.redirectUri);
    to.searchParams.set("error", "access_denied");
    if (request.state) to.searchParams.set("state", request.state);
    return c.json({ redirect_to: to.toString() });
  }

  const userId = c.get("userId");
  const user = await c.env.DB.prepare("SELECT email_verified FROM users WHERE id = ?")
    .bind(userId)
    .first<{ email_verified: string | null }>();
  if (!user?.email_verified) return c.json({ detail: "EMAIL_NOT_VERIFIED" }, 403);

  const { clientName } = await c.env.OAUTH_PROVIDER.describeConsent(request);
  const props: McpProps = { userId, clientName };
  const { redirectTo } = await c.env.OAUTH_PROVIDER.completeAuthorization({
    request,
    userId,
    metadata: { clientName },
    scope: [MCP_SCOPE],
    props,
  });
  return c.json({ redirect_to: redirectTo });
});

export default authorize;

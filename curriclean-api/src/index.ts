import OAuthProvider from "@cloudflare/workers-oauth-provider";
import app from "./app";
import { MCP_SCOPE } from "./mcp/authorize";
import { mcpHandler } from "./mcp/server";
import { Env } from "./types";

/**
 * /mcp needs an OAuth token (an AI tool the user connected, src/mcp);
 * everything else passes through to the Hono app unchanged.
 */
const oauthProvider = new OAuthProvider<Env>({
  apiRoute: "/mcp",
  apiHandler: mcpHandler as never,
  defaultHandler: { fetch: (req, env, ctx) => app.fetch(req, env, ctx) },
  authorizeEndpoint: "/oauth/authorize",
  tokenEndpoint: "/oauth/token",
  clientRegistrationEndpoint: "/oauth/register",
  scopesSupported: [MCP_SCOPE],
  resourceMetadata: { resource: "https://api.curriclean.com/mcp", resource_name: "CurriClean" },
  requiredScopes: [MCP_SCOPE],
  // A connected tool stays signed in while it's used; idle for 30 days, it asks again.
  accessTokenTTL: 3600,
  refreshTokenIdleTTL: 30 * 86400,
});

export default {
  fetch: (req: Request, env: Env, ctx: ExecutionContext) => oauthProvider.fetch(req, env, ctx),
};

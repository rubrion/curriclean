/**
 * AI tools the user connected over MCP (src/mcp).
 *
 *   GET    /mcp-grants       — connected tools + the MCP URL
 *   DELETE /mcp-grants/:id   — disconnect one (its tokens stop working)
 */
import { Hono } from "hono";
import { jwtMiddleware } from "../lib/auth";
import { Env, HonoVariables } from "../types";

const grants = new Hono<{ Bindings: Env; Variables: HonoVariables }>();
grants.use("*", jwtMiddleware());

async function grantsOf(env: Env, userId: string) {
  const out: { id: string; client: string; created_at: number }[] = [];
  let cursor: string | undefined;
  do {
    const page = await env.OAUTH_PROVIDER.listUserGrants(userId, { limit: 100, cursor });
    for (const g of page.items) {
      out.push({ id: g.id, client: String(g.metadata?.clientName ?? "AI tool"), created_at: g.createdAt });
    }
    cursor = page.cursor;
  } while (cursor);
  return out.sort((a, b) => b.created_at - a.created_at);
}

grants.get("/", async (c) => {
  return c.json({ url: "https://api.curriclean.com/mcp", grants: await grantsOf(c.env, c.get("userId")) });
});

grants.delete("/:id", async (c) => {
  const userId = c.get("userId");
  const id = c.req.param("id");
  if (!(await grantsOf(c.env, userId)).some((g) => g.id === id)) return c.json({ detail: "NOT_FOUND" }, 404);
  await c.env.OAUTH_PROVIDER.revokeGrant(id, userId);
  return new Response(null, { status: 204 });
});

export default grants;

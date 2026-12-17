import { Hono } from "hono";
import { cors } from "hono/cors";
import { Env, HonoVariables } from "./types";
import authRoutes from "./routes/auth";
import applicationRoutes from "./routes/applications";
import matchRoutes from "./routes/match";
import cvRoutes from "./routes/cv";
import billingRoutes from "./routes/billing";
import jobRoutes from "./routes/jobs";
import catalogRoutes from "./routes/catalog";
import stripeRoutes from "./routes/stripe";
import mcpGrantRoutes from "./routes/mcp-grants";
import authorizeRoutes from "./mcp/authorize";

const app = new Hono<{ Bindings: Env; Variables: HonoVariables }>();

// ── CORS ──────────────────────────────────────────────────────────────────────

app.use(
  "*",
  cors({
    origin: (origin, c) => {
      const allowed = c.env.FRONTEND_URL ?? "http://localhost:3000";
      // Allow exact match or any localhost port in dev
      if (origin === allowed) return origin;
      if (/^https?:\/\/localhost(:\d+)?$/.test(origin)) return origin;
      return null;
    },
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "X-Auth-Secret"],
    exposeHeaders: ["Content-Type"],
    credentials: true,
    maxAge: 86400,
  })
);

// ── Global error handler ──────────────────────────────────────────────────────

app.onError((err, c) => {
  console.error("[unhandled]", err);
  return c.json({ detail: "INTERNAL_SERVER_ERROR" }, 500);
});

app.notFound((c) => c.json({ detail: "NOT_FOUND" }, 404));

// ── Health check ──────────────────────────────────────────────────────────────

app.get("/health", (c) => c.json({ status: "ok" }));

// ── Route mounting ────────────────────────────────────────────────────────────

app.route("/auth", authRoutes);
app.route("/applications", applicationRoutes);
app.route("/applications", matchRoutes);
app.route("/cv", cvRoutes);
app.route("/jobs", jobRoutes);
app.route("/catalog", catalogRoutes);
app.route("/billing", billingRoutes);
app.route("/stripe", stripeRoutes);
// AI tools connected over MCP (src/mcp): list + disconnect.
app.route("/mcp-grants", mcpGrantRoutes);
// MCP sign-in; the OAuth provider (src/index.ts) owns /oauth/token,
// /oauth/register and the .well-known metadata.
app.route("/oauth", authorizeRoutes);

// Domain check for the ChatGPT plugin directory: the token comes from the OpenAI
// dashboard and goes in the OPENAI_APPS_CHALLENGE var (wrangler.jsonc); unset, it 404s.
app.get("/.well-known/openai-apps-challenge", (c) =>
  c.env.OPENAI_APPS_CHALLENGE ? c.text(c.env.OPENAI_APPS_CHALLENGE) : c.json({ detail: "NOT_FOUND" }, 404)
);

export default app;

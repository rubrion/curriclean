import { Hono } from "hono";
import { Env, HonoVariables } from "../types";

/**
 * Public: what "Jobs for you" draws from, for the landing page. Open postings
 * per job platform and some of the companies hiring through them, from
 * harvest. Its query scans every open posting, so the answer is cached at
 * the edge for six hours.
 */
const catalog = new Hono<{ Bindings: Env; Variables: HonoVariables }>();

const TTL = 6 * 3600;
/** Names that aren't a company: anonymous postings, a portal's placeholder. */
const NOT_A_NAME = /^(confidencial|confidential|empresa confidencial|página de carreira|careers?|n\/a)$/i;

/** "Assaí Atacadista - O atacadista com 50 anos…" → "Assaí Atacadista"; null when nothing short is left. */
function cleanName(raw: string): string | null {
  const name = raw
    .split(/\s[-|–—:]\s|#/)[0]
    .replace(/!+$/, "")
    .replace(/\s+/g, " ")
    .trim();
  return name.length >= 2 && name.length <= 32 && !NOT_A_NAME.test(name) ? name : null;
}

catalog.get("/", async (c) => {
  const cache = caches.default;
  const key = new Request(new URL("/catalog", c.req.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;

  let data;
  try {
    data = await c.env.HARVEST.catalog(12);
  } catch (err) {
    console.error("[catalog] failed", err instanceof Error ? err.message : err);
    return c.json({ detail: "JOBS_UNAVAILABLE" }, 503);
  }

  // Round-robin over the platforms, each one's biggest first, so the list
  // isn't only the largest portal's companies.
  const bySource = new Map<string, string[]>();
  for (const row of data.companies) {
    // A company with a handful of postings says more than a one-off.
    const name = row.open >= 5 ? cleanName(row.company) : null;
    if (name) bySource.set(row.source, [...(bySource.get(row.source) ?? []), name]);
  }
  const companies: string[] = [];
  const seen = new Set<string>();
  for (let rank = 0; rank < 12; rank++)
    for (const s of data.sources) {
      const name = bySource.get(s.source)?.[rank];
      if (name && !seen.has(name.toLowerCase())) {
        seen.add(name.toLowerCase());
        companies.push(name);
      }
    }

  const res = c.json({
    open: data.sources.reduce((n, s) => n + s.open, 0),
    sources: data.sources,
    companies: companies.slice(0, 40),
  });
  res.headers.set("Cache-Control", `public, max-age=${TTL}`);
  c.executionCtx.waitUntil(cache.put(key, res.clone()));
  return res;
});

export default catalog;

import { Hono } from "hono";
import { Env, HonoVariables } from "../types";

/**
 * Public: how many open postings "Jobs for you" draws from, for the landing
 * page. Only the total: which platforms and companies the postings come from
 * is not shown. Its query scans every open posting, so the answer is cached
 * at the edge for six hours.
 */
const catalog = new Hono<{ Bindings: Env; Variables: HonoVariables }>();

const TTL = 6 * 3600;

catalog.get("/", async (c) => {
  const cache = caches.default;
  // v2: the cached answer before 2026-12-24 also listed platforms and companies.
  const key = new Request(new URL("/catalog?v=2", c.req.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;

  let data;
  try {
    data = await c.env.HARVEST.catalog(0);
  } catch (err) {
    console.error("[catalog] failed", err instanceof Error ? err.message : err);
    return c.json({ detail: "JOBS_UNAVAILABLE" }, 503);
  }

  const res = c.json({ open: data.sources.reduce((n, s) => n + s.open, 0) });
  res.headers.set("Cache-Control", `public, max-age=${TTL}`);
  c.executionCtx.waitUntil(cache.put(key, res.clone()));
  return res;
});

export default catalog;

// Runs the job-limit SQL (src/services/jobLimits.ts) on a real SQLite with every
// migration applied, through a small D1 stand-in. Catches what typecheck can't:
// a statement SQLite won't parse (rememberSeen's upsert shipped with one and failed
// every job search). Run: npm test (Node 25+), part of `make validate`.
import { DatabaseSync } from "node:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DAILY_SEARCHES,
  SIGNUPS_PER_DOMAIN_DAY,
  SIGNUPS_PER_IP_HOUR,
  domainSignupAllowed,
  person,
  pruneQuota,
  refund,
  rememberSeen,
  signupAllowed,
  spend,
  wasSeen,
} from "../src/services/jobLimits.ts";

type Value = string | number | null;

/** Enough of D1's API for these functions, over node:sqlite. */
function d1(db: DatabaseSync) {
  const statement = (sql: string, args: Value[] = []) => ({
    sql,
    args,
    bind: (...next: Value[]) => statement(sql, next),
    async first<T>() {
      return (db.prepare(sql).get(...args) as T | undefined) ?? null;
    },
    async all<T>() {
      return { results: db.prepare(sql).all(...args) as T[] };
    },
    async run() {
      const r = db.prepare(sql).run(...args);
      return { meta: { changes: Number(r.changes) } };
    },
  });
  return {
    prepare: (sql: string) => statement(sql),
    async batch(stmts: ReturnType<typeof statement>[]) {
      db.exec("BEGIN");
      try {
        const out = stmts.map((s) => ({ results: db.prepare(s.sql).all(...s.args) }));
        db.exec("COMMIT");
        return out;
      } catch (err) {
        db.exec("ROLLBACK");
        throw err;
      }
    },
  };
}

function fresh() {
  const db = new DatabaseSync(":memory:");
  const dir = new URL("../migrations/", import.meta.url);
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) db.exec(readFileSync(new URL(f, dir), "utf8"));
  // Only DB is used by these functions.
  return { db, env: { DB: d1(db) } as never };
}

function addUser(db: DatabaseSync, id: string, email: string, createdAt: string) {
  const cols = (db.prepare("PRAGMA table_info(users)").all() as { name: string; notnull: number; dflt_value: unknown }[])
    .filter((c) => c.notnull && c.dflt_value === null && !["id", "email", "created_at"].includes(c.name));
  const names = ["id", "email", "created_at", ...cols.map((c) => c.name)];
  db.prepare(`INSERT INTO users (${names.join(", ")}) VALUES (${names.map(() => "?").join(", ")})`).run(
    id,
    email,
    createdAt,
    ...cols.map(() => ""),
  );
}

const old = new Date(Date.now() - 30 * 86400_000).toISOString();

test("rememberSeen stores, refreshes and wasSeen finds the ids", async () => {
  const { env } = fresh();
  await rememberSeen(env, "u1", ["job:a", "job:b"]);
  await rememberSeen(env, "u1", ["job:a"]); // conflict path: refresh, no error
  await rememberSeen(env, "u1", []); // nothing found: only the cleanup runs
  assert.equal(await wasSeen(env, "u1", "job:a"), true);
  assert.equal(await wasSeen(env, "u1", "job:b"), true);
  assert.equal(await wasSeen(env, "u1", "job:c"), false);
  assert.equal(await wasSeen(env, "u2", "job:a"), false);
});

test("spend counts per person up to the daily limit, refund gives one back", async () => {
  const { db, env } = fresh();
  addUser(db, "u1", "Some.One+jobs@gmail.com", old);
  const who = await person(env, "u1");
  assert.ok(who);
  assert.equal(who.isNew, false);
  for (let i = 0; i < DAILY_SEARCHES; i++) assert.equal(await spend(env, who, "searches"), null);
  assert.deepEqual(await spend(env, who, "searches"), { status: 429, detail: "JOBS_DAILY_LIMIT" });
  await refund(env, who, "searches");
  assert.equal(await spend(env, who, "searches"), null);
  assert.equal(await spend(env, who, "reads"), null);
  await pruneQuota(env);
});

test("the same mailbox counts as one person across accounts", async () => {
  const { db, env } = fresh();
  addUser(db, "u1", "someone@gmail.com", old);
  addUser(db, "u2", "some.one+x@gmail.com", old);
  assert.equal((await person(env, "u1"))?.key, (await person(env, "u2"))?.key);
});

test("domainSignupAllowed caps new accounts per company domain", async () => {
  const { db, env } = fresh();
  const now = new Date().toISOString();
  for (let i = 0; i < SIGNUPS_PER_DOMAIN_DAY - 1; i++) addUser(db, `d${i}`, `p${i}@acme-example.com`, now);
  assert.equal(await domainSignupAllowed(env, "last@acme-example.com"), true);
  addUser(db, "last", "last@acme-example.com", now);
  assert.equal(await domainSignupAllowed(env, "next@acme-example.com"), false);
  assert.equal(await domainSignupAllowed(env, "next@gmail.com"), true);
});

test("signupAllowed counts sign-ups per IP, each IP on its own", async () => {
  const kv = new Map<string, string>();
  const env = {
    BUDGET_KV: { get: async (k: string) => kv.get(k) ?? null, put: async (k: string, v: string) => void kv.set(k, v) },
  } as never;
  for (let i = 0; i < SIGNUPS_PER_IP_HOUR; i++) assert.equal(await signupAllowed(env, "203.0.113.7"), true);
  assert.equal(await signupAllowed(env, "203.0.113.7"), false);
  assert.equal(await signupAllowed(env, "203.0.113.8"), true);
});

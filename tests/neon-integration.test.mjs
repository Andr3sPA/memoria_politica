import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { listAttendanceRecords } from "../app/db/attendance.mjs";
import { getDatabaseUrl } from "../app/db/database-url.mjs";

test("Neon configuration is optional and ignores blank values", () => {
  assert.equal(getDatabaseUrl({}), null);
  assert.equal(getDatabaseUrl({ DATABASE_URL: "" }), null);
  assert.equal(getDatabaseUrl({ DATABASE_URL: "   " }), null);
});

test("Neon configuration trims the URL without logging or rewriting it", () => {
  assert.equal(getDatabaseUrl({ DATABASE_URL: "  postgres://example  " }), "postgres://example");
});

test("attendance queries return explicit unavailable states without connecting", async () => {
  assert.deepEqual(await listAttendanceRecords(50, { DATABASE_URL: "" }), {
    status: "not_configured",
  });
  assert.deepEqual(await listAttendanceRecords(101, { DATABASE_URL: "" }), {
    status: "invalid_limit",
  });
});

test("attendance database access stays request-time and schema creation is additive", async () => {
  const route = await readFile("app/api/asistencia/route.ts", "utf8");
  const migration = await readFile("db/migrations/0001_attendance_records.sql", "utf8");
  const seed = await readFile("scripts/seed-published-attendance.mjs", "utf8");

  assert.match(route, /export async function GET/);
  assert.doesNotMatch(route, /export const (dynamic|runtime)/);
  assert.ok(route.indexOf("listAttendanceRecords(limit)") > route.indexOf("export async function GET"));
  assert.match(route, /database_not_configured/);
  assert.match(route, /database_unavailable/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS/);
  assert.match(migration, /CREATE INDEX IF NOT EXISTS/);
  assert.match(seed, /ON CONFLICT \(representative, session_date\) DO NOTHING/);
  assert.doesNotMatch(seed, /\bDELETE\b|\bTRUNCATE\b|\bDROP\b/i);
});

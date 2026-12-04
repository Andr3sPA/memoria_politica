import assert from "node:assert/strict";
import test from "node:test";
import {
  findAttendanceRecord,
  findRelatedAttendanceRecords,
  isAttendanceDate,
  slugifyRepresentative,
} from "../app/asistencia/attendance-utils.mjs";

test("creates stable representative slugs and finds static attendance details", () => {
  const records = [
    {
      representative: "Álvarez García, María",
      party: "Partido Sintético",
      department: "Bogotá",
      date: "2026-07-20",
      status: "asistio",
    },
  ];
  const slug = slugifyRepresentative(records[0].representative);
  assert.equal(slug, "alvarez-garcia-maria");
  assert.equal(findAttendanceRecord(records, slug, "2026-07-20"), records[0]);
  assert.equal(findAttendanceRecord(records, slug, "2026-07-21"), undefined);
});

test("rejects malformed representative slugs and dates", () => {
  assert.throws(
    () => findAttendanceRecord([], "../secret", "2026-07-20"),
    /identificador/,
  );
  assert.throws(
    () => findAttendanceRecord([], "valid-slug", "2026-99-20"),
    /fecha/,
  );
});

test("attendance dates reject rollover and allow leap days", () => {
  assert.equal(isAttendanceDate("2026-02-29"), false);
  assert.equal(isAttendanceDate("2026-04-31"), false);
  assert.equal(isAttendanceDate("2024-02-29"), true);
});

test("summarizes published attendance by date without losing records", async () => {
  const { publishedAttendance } = await import("../data/published-attendance.mjs");
  const { summarizeAttendanceByDate } = await import("../app/asistencia/attendance-utils.mjs");
  const sessions = summarizeAttendanceByDate(publishedAttendance.records);

  assert.deepEqual(summarizeAttendanceByDate([]), []);
  assert.deepEqual(sessions.map(({ date }) => date), [...new Set(
    publishedAttendance.records.map(({ date }) => date),
  )].sort().reverse());

  for (const { date, total, counts } of sessions) {
    const records = publishedAttendance.records.filter((record) => record.date === date);
    assert.equal(total, records.length);
    for (const [status, count] of Object.entries(counts)) {
      assert.equal(count, records.filter((record) => record.status === status).length);
    }
    assert.equal(Object.values(counts).reduce((sum, count) => sum + count, 0), total);
  }
});

test("related attendance compares exact names and departments and sorts other dates", () => {
  const current = { representative: "María Gómez", department: "BOGOTÁ D.C", date: "2026-07-28" };
  const older = { ...current, date: "2026-07-20" };
  const newer = { ...current, date: "2026-08-25" };
  const records = [
    older,
    current,
    { ...newer, department: "ANTIOQUIA" },
    { ...newer, representative: "Maria Gomez" },
    newer,
  ];

  assert.deepEqual(findRelatedAttendanceRecords(records, current), [newer, older]);
  assert.deepEqual(findRelatedAttendanceRecords([current], current), []);
  assert.equal(records[0], older);
});

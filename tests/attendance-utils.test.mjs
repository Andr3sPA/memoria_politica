import assert from "node:assert/strict";
import test from "node:test";
import {
  findAttendanceRecord,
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

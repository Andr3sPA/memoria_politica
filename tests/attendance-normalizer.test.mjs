import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  classifyAttendanceStatus,
  normalizePlenaryAttendance,
} from "../scripts/normalize-plenary-attendance.mjs";

test("classifies attendance while hiding raw medical or resolution details", () => {
  assert.equal(classifyAttendanceStatus("ASISTIO"), "asistio");
  assert.equal(classifyAttendanceStatus("No asistió"), "no_asistio");
  assert.equal(classifyAttendanceStatus("NO  ASISTIO"), "no_asistio");
  assert.equal(
    classifyAttendanceStatus("COMUNICADO DE NO ASISTENCIA"),
    "no_asistio",
  );
  assert.equal(
    classifyAttendanceStatus("INCAPACIDAD MEDICA"),
    "excusa",
  );
  assert.equal(
    classifyAttendanceStatus("RESOLUCION 0430 DE 2026"),
    "excusa",
  );
  assert.equal(classifyAttendanceStatus(""), "no_reportado");
});

test("normalizes synthetic wide attendance rows and deduplicates duplicate dates", () => {
  const result = normalizePlenaryAttendance([
    {
      sesion: "Representante Sintético Uno",
      partido_politico: "Partido Sintético",
      departamento: "Bogotá D.C.",
      sesi_n_plenaria_cp_20_07_2026: "ASISTIO",
      sesi_n_plenaria_cp_20_07_2026_1: "ASISTIO",
      sesi_n_plenaria_27_07_2026: "INCAPACIDAD MEDICA",
      sesi_n_plenaria_28_07_2026: "NO ASISTIÓ",
    },
  ]);

  assert.equal(result.normalizedCount, 3);
  assert.deepEqual(result.records, [
    {
      representative: "Representante Sintético Uno",
      party: "Partido Sintético",
      department: "Bogotá D.C.",
      date: "2026-07-20",
      status: "asistio",
    },
    {
      representative: "Representante Sintético Uno",
      party: "Partido Sintético",
      department: "Bogotá D.C.",
      date: "2026-07-27",
      status: "excusa",
    },
    {
      representative: "Representante Sintético Uno",
      party: "Partido Sintético",
      department: "Bogotá D.C.",
      date: "2026-07-28",
      status: "no_asistio",
    },
  ]);
  assert.doesNotMatch(JSON.stringify(result.records), /INCAPACIDAD|COMUNICADO|Resolucion/i);
});

test("rejects malformed, empty, and missing-session snapshots", () => {
  assert.throws(
    () => normalizePlenaryAttendance([]),
    /lista JSON no vacía/,
  );
  assert.throws(
    () =>
      normalizePlenaryAttendance([
        { sesion: "Sin partido", departamento: "Bogotá" },
      ]),
    /representante, partido y departamento/,
  );
  assert.throws(
    () =>
      normalizePlenaryAttendance([
        {
          sesion: "Sin sesiones",
          partido_politico: "Sintético",
          departamento: "Bogotá",
        },
      ]),
    /fechas válidas/,
  );
});

test("the CLI emits only aggregate normalized count", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "memoria-attendance-"));
  const inputPath = path.join(directory, "attendance.json");
  await writeFile(
    inputPath,
    JSON.stringify([
      {
        sesion: "Representante Sintético",
        partido_politico: "Sintético",
        departamento: "Bogotá",
        sesi_n_plenaria_20_07_2026: "ASISTIO",
      },
    ]),
  );

  try {
    const output = execFileSync(
      process.execPath,
      [
        path.resolve("scripts/normalize-plenary-attendance.mjs"),
        "--input",
        inputPath,
      ],
      { encoding: "utf8" },
    );
    assert.doesNotMatch(output, /Representante Sintético|Bogotá|ASISTIO/);
    assert.deepEqual(JSON.parse(output), { normalizedCount: 1 });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

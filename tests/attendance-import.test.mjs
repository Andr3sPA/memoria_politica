import assert from "node:assert/strict";
import test from "node:test";
import { buildAttendancePublication } from "../scripts/import-plenary-attendance.mjs";

const metadata = {
  license: {
    name: "Creative Commons Attribution | Share Alike 4.0 International",
  },
  owner: { displayName: "Cámara de Representantes" },
  grants: [{ type: "viewer", flags: ["public"] }],
};

test("builds only coarse public attendance records and hides sensitive raw values", () => {
  const publication = buildAttendancePublication(
    [
      {
        sesion: "Representante Público Uno",
        partido_politico: "Partido Público",
        departamento: "Bogotá D.C.",
        sesi_n_plenaria_20_07_2026: "ASISTIO",
        sesi_n_plenaria_27_07_2026: "INCAPACIDAD MEDICA",
      },
    ],
    metadata,
    "2026-12-02T12:00:00.000Z",
  );

  assert.deepEqual(publication.records, [
    {
      representative: "Representante Público Uno",
      party: "Partido Público",
      department: "Bogotá D.C.",
      date: "2026-07-20",
      status: "asistio",
    },
    {
      representative: "Representante Público Uno",
      party: "Partido Público",
      department: "Bogotá D.C.",
      date: "2026-07-27",
      status: "excusa",
    },
  ]);
  assert.doesNotMatch(
    JSON.stringify(publication),
    /INCAPACIDAD|MEDICA|RESOLUCION/,
  );
});

test("skips rows missing public base fields instead of importing incomplete records", () => {
  const publication = buildAttendancePublication(
    [
      {
        sesion: "Representante Completo",
        partido_politico: "Partido Público",
        departamento: "Bogotá",
        sesi_n_plenaria_20_07_2026: "ASISTIO",
      },
      {
        sesion: "Representante Sin Departamento",
        partido_politico: "Partido Público",
        departamento: "",
        sesi_n_plenaria_20_07_2026: "ASISTIO",
      },
    ],
    metadata,
    "2026-12-02T12:00:00.000Z",
  );
  assert.equal(publication.records.length, 1);
  assert.equal(publication.records[0].representative, "Representante Completo");
});

test("rejects license or publisher drift and non-public access", () => {
  const rows = [
    {
      sesion: "Representante Público",
      partido_politico: "Partido Público",
      departamento: "Bogotá",
      sesi_n_plenaria_20_07_2026: "ASISTIO",
    },
  ];
  assert.throws(
    () =>
      buildAttendancePublication(
        rows,
        { ...metadata, license: { name: "Other license" } },
        "2026-12-02T12:00:00.000Z",
      ),
    /CC BY-SA 4.0/,
  );
  assert.throws(
    () =>
      buildAttendancePublication(
        rows,
        { ...metadata, owner: { displayName: "Other publisher" } },
        "2026-12-02T12:00:00.000Z",
      ),
    /Cámara de Representantes/,
  );
  assert.throws(
    () =>
      buildAttendancePublication(
        rows,
        { ...metadata, grants: [{ type: "viewer", flags: [] }] },
        "2026-12-02T12:00:00.000Z",
      ),
    /acceso público/,
  );
});

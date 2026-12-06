import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { publishedAttendance } from "../data/published-attendance.mjs";
import { validateAttendanceDetailRoutes } from "../app/asistencia/attendance-utils.mjs";
import { fingerprintSourceSnapshot } from "../scripts/source-snapshot-fingerprint.mjs";
import { buildAttendancePublication, importPlenaryAttendance } from "../scripts/import-plenary-attendance.mjs";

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

test("updates published attendance only after approvals, catalog checks and bounded download", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "memoria-attendance-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const manifestPath = path.join(directory, "manifest.json");
  const dataPath = path.join(directory, "publication.mjs");
  const approvedManifest = await readFile(new URL("../data/manifests/48i3-vuny.json", import.meta.url), "utf8");
  const blockedManifest = JSON.parse(approvedManifest);
  blockedManifest.privacy.status = "blocked";
  blockedManifest.ingestion = { status: "blocked", imported: false };

  const row = {
    sesion: "Representante de prueba",
    partido_politico: "Partido de prueba",
    departamento: "Bogotá",
    sesi_n_plenaria_20_07_2026: "ASISTIO",
  };
  const calls = [];
  let responses = [];
  const run = (options = {}) => importPlenaryAttendance({
    ...options,
    manifestPath,
    dataPath,
    fetchImpl: async (url) => {
      calls.push(url);
      assert.ok(responses.length, "unexpected request");
      return Response.json(responses.shift());
    },
  });

  const existingRow = { ...row, sesi_n_plenaria_27_07_2026: "ASISTIO" };
  const previous = buildAttendancePublication([existingRow], metadata, "2026-12-02T12:00:00.000Z");
  const previousContents = `export const publishedAttendance = ${JSON.stringify(previous)};
`;
  await writeFile(dataPath, previousContents);
  await writeFile(manifestPath, JSON.stringify(blockedManifest));
  await assert.rejects(run, /manifiesto aprobado/);
  assert.equal(calls.length, 0);

  await writeFile(manifestPath, approvedManifest);
  responses = [{ ...metadata, grants: [] }];
  await assert.rejects(run, /acceso público/);
  assert.equal(calls.length, 1);

  responses = [metadata, Array(5001).fill(row)];
  await assert.rejects(run, /supera el límite/);
  assert.equal(calls.length, 3);
  assert.equal(new URL(calls[2]).searchParams.get("$limit"), "5001");
  assert.equal(await readFile(dataPath, "utf8"), previousContents);
  assert.equal(await readFile(manifestPath, "utf8"), approvedManifest);

  responses = [metadata, [row]];
  await assert.rejects(run, /Faltan sesiones publicadas/);
  assert.equal(await readFile(dataPath, "utf8"), previousContents);
  assert.equal(await readFile(manifestPath, "utf8"), approvedManifest);

  responses = [metadata, [{ ...existingRow, sesi_n_plenaria_28_07_2026: "ASISTIO" }]];
  assert.equal((await run()).importedCount, 3);
  const updatedContents = await readFile(dataPath, "utf8");

  responses = [metadata, [existingRow]];
  await assert.rejects(run, /Faltan sesiones publicadas/);
  assert.equal(await readFile(dataPath, "utf8"), updatedContents);

  responses = [metadata, [row]];
  assert.equal((await run({ allowMissingSessions: true })).importedCount, 1);
  assert.match(await readFile(dataPath, "utf8"), /Representante de prueba/);
  assert.equal(await readFile(manifestPath, "utf8"), approvedManifest);
});


test("attendance publication rejects ambiguous detail URLs", () => {
  const row = {
    sesion: "María Gómez",
    partido_politico: "Partido de prueba",
    departamento: "Bogotá",
    sesi_n_plenaria_20_07_2026: "ASISTIO",
  };
  assert.throws(
    () => buildAttendancePublication(
      [row, { ...row, sesion: "Maria Gomez" }],
      metadata,
      "2026-12-02T12:00:00.000Z",
    ),
    /comparten la misma ruta/,
  );
  assert.doesNotThrow(() => validateAttendanceDetailRoutes([
    { representative: "María Gómez", date: "2026-07-20" },
    { representative: "Maria Gomez", date: "2026-07-27" },
  ]));
  assert.throws(
    () => validateAttendanceDetailRoutes([{ representative: "--", date: "2026-07-20" }]),
    /ruta de detalle válida/,
  );
  assert.doesNotThrow(() => validateAttendanceDetailRoutes(publishedAttendance.records));
});

test("compares new attendance with the publication and emits counts without writing files", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "memoria-attendance-compare-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const dataPath = path.join(directory, "publication.mjs");
  const date = "2026-07-20";
  const current = {
    sourceId: publishedAttendance.sourceId,
    records: [
      { representative: "Nombre de prueba", party: "Partido anterior", department: "Bogotá", date, status: "asistio" },
      { representative: "Segundo nombre de prueba", party: "Partido nuevo", department: "Bogotá", date, status: "asistio" },
      { representative: "Registro retirado", party: "Partido anterior", department: "Bogotá", date: "2026-07-28", status: "asistio" },
    ],
  };
  const original = `export const publishedAttendance = ${JSON.stringify(current)};\n`;
  await writeFile(dataPath, original);
  const row = {
    sesion: "Nombre de prueba",
    partido_politico: "Partido nuevo",
    departamento: "Bogotá",
    sesi_n_plenaria_20_07_2026: "NO ASISTIÓ",
  };
  const candidate = [
    row,
    { ...row, sesion: "Segundo nombre de prueba" },
    { ...row, sesion: "Registro añadido en fecha existente" },
    {
      sesion: "Registro añadido",
      partido_politico: row.partido_politico,
      departamento: row.departamento,
      sesi_n_plenaria_27_07_2026: "ASISTIO",
    },
  ];
  const responses = [metadata, candidate];
  const result = await importPlenaryAttendance({
    dataPath,
    compare: true,
    clock: () => new Date("2026-12-05T15:00:00.000Z"),
    fetchImpl: async () => Response.json(responses.shift()),
  });
  assert.deepEqual(result, {
    sourceId: publishedAttendance.sourceId,
    checkedAt: "2026-12-05T15:00:00.000Z",
    publishedCount: 3,
    candidateCount: 4,
    added: 2,
    removed: 1,
    statusChanged: 2,
    groupChanged: 1,
    statusChangesByDate: [{ date, count: 2 }],
    statusTransitions: [{ from: "asistio", to: "no_asistio", count: 2 }],
    sessionCoverage: {
      publishedCount: 2,
      candidateCount: 2,
      addedDates: ["2026-07-27"],
      missingDates: ["2026-07-28"],
      changedCounts: [{ date, publishedCount: 2, candidateCount: 3 }],
    },
  });
  const snapshotPath = path.join(directory, "snapshot.json");
  await writeFile(snapshotPath, JSON.stringify(candidate, null, 2) + "\n");
  const localOptions = {
    dataPath,
    snapshotPath,
    clock: () => new Date("2026-12-05T15:00:00.000Z"),
    fetchImpl: () => assert.fail("Local comparison must work without network access"),
  };
  assert.deepEqual(await importPlenaryAttendance({ ...localOptions, compare: true }), {
    ...result,
    snapshot: await fingerprintSourceSnapshot(snapshotPath),
  });
  await assert.rejects(() => importPlenaryAttendance(localOptions), /Usa --compare/);
  assert.equal(await readFile(dataPath, "utf8"), original);
});


test("cancels an oversized remote attendance download before parsing", async () => {
  let cancelled = false;
  let requests = 0;
  const chunk = new Uint8Array(1024 * 1024);
  await assert.rejects(
    () => importPlenaryAttendance({
      compare: true,
      fetchImpl: async () => {
        requests += 1;
        if (requests === 1) return Response.json(metadata);
        return new Response(new ReadableStream({
          pull(controller) {
            controller.enqueue(chunk);
          },
          cancel() {
            cancelled = true;
          },
        }));
      },
    }),
    /La descarga limitada supera el límite de 32 MiB/,
  );
  assert.equal(requests, 2);
  assert.equal(cancelled, true);
});

test("cancels a remote attendance download when its declared size exceeds the limit", async () => {
  let cancelled = false;
  let requests = 0;
  await assert.rejects(
    () => importPlenaryAttendance({
      compare: true,
      fetchImpl: async () => {
        requests += 1;
        if (requests === 1) return Response.json(metadata);
        return new Response(new ReadableStream({
          cancel() {
            cancelled = true;
          },
        }), {
          headers: { "content-length": String(32 * 1024 * 1024 + 1) },
        });
      },
    }),
    /La descarga limitada supera el límite de 32 MiB/,
  );
  assert.equal(requests, 2);
  assert.equal(cancelled, true);
});

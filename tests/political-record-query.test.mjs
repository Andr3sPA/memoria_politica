import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  MAX_QUERY_OFFSET,
  findPoliticalRecordById,
  queryPoliticalRecords,
} from "../scripts/political-record-query.mjs";
import { publishedData } from "../data/published-records.mjs";

async function createCompletedManifest() {
  const manifest = JSON.parse(await readFile("data/manifests/mv2e-prx5.json", "utf8"));
  return {
    ...manifest,
    rights: { ...manifest.rights, status: "verified" },
    verification: { ...manifest.verification, qualityStatus: "approved" },
    privacy: { status: "approved" },
    ingestion: { imported: true, status: "completed" },
  };
}

function createTestRecord(manifest, overrides = {}) {
  return {
    id: "sample-record",
    type: "event",
    title: "Registro ficticio de prueba",
    date: "2026-01-15",
    source: {
      manifestId: manifest.id,
      recordId: "test-row-1",
      url: manifest.source.apiUrl,
    },
    ...overrides,
  };
}

test("filters and orders records with accent-insensitive search and inclusive dates", async () => {
  const manifest = await createCompletedManifest();
  const records = [
    createTestRecord(manifest, {
      id: "later",
      title: "Prueba de búsqueda con acento",
      date: "2026-02-01",
      source: { ...createTestRecord(manifest).source, recordId: "later-row" },
    }),
    createTestRecord(manifest, {
      id: "earlier",
      title: "Otra nota de prueba",
      date: "2026-01-15",
      source: { ...createTestRecord(manifest).source, recordId: "earlier-row" },
    }),
    createTestRecord(manifest, {
      id: "other-type",
      type: "office",
      title: "Prueba de búsqueda con acento",
      date: "2026-02-01",
      source: { ...createTestRecord(manifest).source, recordId: "other-row" },
    }),
  ];

  const result = queryPoliticalRecords(records, [manifest], {
    q: "busqueda acento",
    type: "event",
    fromDate: "2026-02-01",
    throughDate: "2026-02-01",
  });

  assert.equal(result.total, 1);
  assert.equal(result.items[0].id, "later");
});

test("paginates with bounded defaults and stable ordering", async () => {
  const manifest = await createCompletedManifest();
  const records = [
    createTestRecord(manifest, { id: "b", source: { manifestId: manifest.id, recordId: "b", url: manifest.source.apiUrl } }),
    createTestRecord(manifest, { id: "a", source: { manifestId: manifest.id, recordId: "a", url: manifest.source.apiUrl } }),
  ];

  const firstPage = queryPoliticalRecords(records, [manifest], { limit: 1 });
  const secondPage = queryPoliticalRecords(records, [manifest], { limit: 1, offset: 1 });
  const defaultPage = queryPoliticalRecords(records, [manifest]);

  assert.deepEqual(firstPage.items.map((record) => record.id), ["a"]);
  assert.deepEqual(secondPage.items.map((record) => record.id), ["b"]);
  assert.equal(firstPage.total, 2);
  assert.equal(defaultPage.limit, 20);
});

test("refuses records without a completed imported manifest", async () => {
  const manifest = await createCompletedManifest();
  const pendingManifest = { ...manifest, ingestion: { imported: false, status: "ready" } };

  assert.throws(
    () => queryPoliticalRecords([createTestRecord(manifest)], [pendingManifest]),
    /solo admite registros de manifiestos completed e imported/,
  );
});

test("an empty published dataset produces a valid empty result", async () => {
  assert.deepEqual(publishedData, { manifests: [], records: [] });
  assert.deepEqual(
    queryPoliticalRecords(publishedData.records, publishedData.manifests),
    { total: 0, limit: 20, offset: 0, items: [] },
  );
});

test("rejects duplicated source records", async () => {
  const manifest = await createCompletedManifest();
  const record = createTestRecord(manifest);

  assert.throws(
    () => queryPoliticalRecords([record, record], [manifest]),
    /aparece más de una vez/,
  );
});

test("rejects duplicated normalized record identifiers", async () => {
  const manifest = await createCompletedManifest();
  const records = [
    createTestRecord(manifest, {
      source: { manifestId: manifest.id, recordId: "source-row-1", url: manifest.source.apiUrl },
    }),
    createTestRecord(manifest, {
      source: { manifestId: manifest.id, recordId: "source-row-2", url: manifest.source.apiUrl },
    }),
  ];

  assert.throws(
    () => queryPoliticalRecords(records, [manifest]),
    /identificador normalizado sample-record aparece más de una vez/,
  );
});

test("rejects missing manifests, invalid dates, reversed ranges, and unbounded pagination", async () => {
  const manifest = await createCompletedManifest();
  const record = createTestRecord(manifest);

  assert.throws(
    () => queryPoliticalRecords([record], []),
    /No se encontró el manifiesto/,
  );
  assert.throws(
    () => queryPoliticalRecords([], [manifest], { fromDate: "2026-02-30" }),
    /fecha no válida/,
  );
  assert.throws(
    () => queryPoliticalRecords([], [manifest], { fromDate: "2026-02-01", throughDate: "2026-01-01" }),
    /fromDate no puede ser posterior/,
  );
  assert.throws(
    () => queryPoliticalRecords([], [manifest], { limit: 51 }),
    /limit debe ser un entero entre 1 y 50/,
  );
  assert.throws(
    () => queryPoliticalRecords([], [manifest], { unrecognized: "typo" }),
    /Filtros no admitidos: unrecognized/,
  );
  assert.throws(
    () => queryPoliticalRecords([], [manifest], { offset: 10_001 }),
    /offset debe ser un entero entre 0 y 10000/,
  );
});

test("finds an approved record by id and rejects missing or malformed ids", async () => {
  const manifest = await createCompletedManifest();
  const record = createTestRecord(manifest, { id: "approved-record" });

  assert.equal(
    findPoliticalRecordById([record], [manifest], "approved-record")?.id,
    "approved-record",
  );
  assert.equal(
    findPoliticalRecordById([record], [manifest], "missing-record"),
    undefined,
  );
  assert.throws(
    () => findPoliticalRecordById([record], [manifest], "../secret"),
    /identificador válido/,
  );
});

test("finds approved records beyond the public query offset limit", async () => {
  const manifest = await createCompletedManifest();
  const records = Array.from({ length: MAX_QUERY_OFFSET + 51 }, (_, index) =>
    createTestRecord(manifest, {
      id: `sample-${index}`,
      source: {
        manifestId: manifest.id,
        recordId: `test-row-${index}`,
        url: manifest.source.apiUrl,
      },
    }),
  );
  const recordId = "beyond-query-offset";
  records.push(createTestRecord(manifest, {
    id: recordId,
    source: {
      manifestId: manifest.id,
      recordId: "test-row-beyond-query-offset",
      url: manifest.source.apiUrl,
    },
  }));

  assert.equal(
    findPoliticalRecordById(records, [manifest], recordId)?.id,
    recordId,
  );
});

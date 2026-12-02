import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { validatePoliticalRecordBatch } from "../scripts/political-record-batch.mjs";

async function createReadyManifest() {
  const manifest = JSON.parse(await readFile("data/manifests/mv2e-prx5.json", "utf8"));
  return {
    ...manifest,
    rights: { ...manifest.rights, status: "verified" },
    verification: { ...manifest.verification, qualityStatus: "approved" },
    privacy: { status: "approved" },
    ingestion: { imported: false, status: "ready" },
  };
}

function createRecord(manifest, overrides = {}) {
  return {
    id: "sample-record",
    type: "event",
    title: "Test-only record",
    date: "2026-01-15",
    source: {
      manifestId: manifest.id,
      recordId: "source-row-1",
      url: manifest.source.apiUrl,
    },
    ...overrides,
  };
}

test("validates an approved batch without returning record content", async () => {
  const manifest = await createReadyManifest();
  const records = [
    createRecord(manifest, { id: "first" }),
    createRecord(manifest, {
      id: "second",
      source: { manifestId: manifest.id, recordId: "source-row-2", url: manifest.source.apiUrl },
    }),
  ];

  assert.deepEqual(validatePoliticalRecordBatch(records, manifest), {
    manifestId: manifest.id,
    validatedCount: 2,
  });
});

test("the CLI prints only the validation summary", async () => {
  const manifest = await createReadyManifest();
  const records = [createRecord(manifest)];
  const directory = await mkdtemp(path.join(os.tmpdir(), "memoria-record-batch-"));
  const recordsPath = path.join(directory, "records.json");
  const manifestPath = path.join(directory, "manifest.json");

  try {
    await Promise.all([
      writeFile(recordsPath, JSON.stringify(records)),
      writeFile(manifestPath, JSON.stringify(manifest)),
    ]);
    const output = execFileSync(
      process.execPath,
      [
        path.resolve("scripts/political-record-batch.mjs"),
        "--records",
        recordsPath,
        "--manifest",
        manifestPath,
      ],
      { encoding: "utf8" },
    );

    assert.deepEqual(JSON.parse(output), {
      manifestId: manifest.id,
      validatedCount: 1,
    });
    assert.doesNotMatch(output, /Test-only record|source-row-1/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("rejects empty or non-list batches", async () => {
  const manifest = await createReadyManifest();

  assert.throws(() => validatePoliticalRecordBatch([], manifest), /lista no vacía/);
  assert.throws(() => validatePoliticalRecordBatch({}, manifest), /lista no vacía/);
});

test("rejects duplicated normalized IDs and source record references", async () => {
  const manifest = await createReadyManifest();
  const records = [
    createRecord(manifest, {
      source: { manifestId: manifest.id, recordId: "source-row-1", url: manifest.source.apiUrl },
    }),
    createRecord(manifest, {
      source: { manifestId: manifest.id, recordId: "source-row-2", url: manifest.source.apiUrl },
    }),
  ];

  assert.throws(
    () => validatePoliticalRecordBatch(records, manifest),
    /identificadores normalizados duplicados/,
  );
  assert.throws(
    () =>
      validatePoliticalRecordBatch(
        [
          createRecord(manifest, { id: "first" }),
          createRecord(manifest, { id: "second" }),
        ],
        manifest,
      ),
    /referencias duplicadas a registros de origen/,
  );
});

test("refuses a batch unless the manifest approves rights, quality, privacy, and ingestion", async () => {
  const manifest = await createReadyManifest();
  manifest.privacy = { status: "blocked" };

  assert.throws(
    () => validatePoliticalRecordBatch([createRecord(manifest)], manifest),
    /ingestión solo puede estar ready o completed cuando derechos, calidad y privacidad estén aprobados/,
  );
});

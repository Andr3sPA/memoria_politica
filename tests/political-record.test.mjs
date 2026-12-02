import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { validatePoliticalRecord } from "../scripts/political-record.mjs";

async function getBlockedManifest() {
  return JSON.parse(await readFile("data/manifests/mv2e-prx5.json", "utf8"));
}

function createApprovedManifest(manifest) {
  return {
    ...manifest,
    rights: { ...manifest.rights, status: "verified" },
    verification: { ...manifest.verification, qualityStatus: "approved" },
    privacy: { status: "approved" },
    ingestion: { imported: false, status: "ready" },
  };
}

function createRecord(manifest) {
  return {
    id: "sample-record",
    type: "political-event",
    title: "Prueba de estructura, sin contenido político publicado",
    date: "2026-01-15",
    source: {
      manifestId: manifest.id,
      recordId: "source-row-1",
      url: manifest.source.apiUrl,
    },
  };
}

test("validates a record against a fully approved source manifest", async () => {
  const manifest = createApprovedManifest(await getBlockedManifest());
  const result = validatePoliticalRecord(createRecord(manifest), manifest);

  assert.equal(result.source.manifestId, manifest.id);
  assert.equal(result.source.checkedAt, manifest.verification.checkedAt);
  assert.equal(result.title, "Prueba de estructura, sin contenido político publicado");
});

test("rejects records when the source manifest is blocked or lacks a privacy review", async () => {
  const manifest = await getBlockedManifest();
  assert.throws(
    () => validatePoliticalRecord(createRecord(manifest), manifest),
    /sin un manifiesto con derechos, calidad, privacidad e ingestión aprobados/,
  );

  const privacyPending = createApprovedManifest(manifest);
  privacyPending.privacy = { status: "pending" };
  assert.throws(
    () => validatePoliticalRecord(createRecord(privacyPending), privacyPending),
    /derechos, calidad y privacidad estén aprobados/,
  );
});

test("rejects inconsistent references, invalid dates, and URLs outside the approved source", async () => {
  const manifest = createApprovedManifest(await getBlockedManifest());
  const record = createRecord(manifest);

  assert.throws(
    () =>
      validatePoliticalRecord(
        { ...record, source: { ...record.source, manifestId: "other-source" } },
        manifest,
      ),
    /debe coincidir con el manifiesto/,
  );
  assert.throws(
    () => validatePoliticalRecord({ ...record, date: "2026-02-30" }, manifest),
    /fecha no válida/,
  );
  assert.throws(
    () =>
      validatePoliticalRecord(
        { ...record, source: { ...record.source, url: "https://example.com/record" } },
        manifest,
      ),
    /dominio de la fuente aprobada/,
  );
});

test("rejects unreviewed fields on records and source references", async () => {
  const manifest = createApprovedManifest(await getBlockedManifest());
  const record = createRecord(manifest);

  assert.throws(
    () => validatePoliticalRecord({ ...record, dateOfBirth: "1990-01-01" }, manifest),
    /objeto registro contiene campos no admitidos/,
  );
  assert.throws(
    () =>
      validatePoliticalRecord(
        {
          ...record,
          source: { ...record.source, personalAddress: "not for publication" },
        },
        manifest,
      ),
    /objeto source contiene campos no admitidos/,
  );
});

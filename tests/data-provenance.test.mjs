import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import test from "node:test";
import { validateDataManifest } from "../scripts/data-provenance.mjs";

test("validates the Divipole provenance manifest without importing rows", async () => {
  const manifest = JSON.parse(
    await readFile("data/manifests/mv2e-prx5.json", "utf8"),
  );
  const result = validateDataManifest(manifest);

  assert.equal(result.id, "mv2e-prx5");
  assert.equal(result.rights.status, "declared");
  assert.equal(result.verification.qualityStatus, "blocked");
  assert.equal(result.privacy.status, "blocked");
  assert.equal(result.ingestion.imported, false);
  assert.equal(result.ingestion.status, "blocked");
});

test("validates the senators directory as blocked without importing profiles", async () => {
  const manifest = JSON.parse(
    await readFile("data/manifests/sjwx-dr6n.json", "utf8"),
  );
  const result = validateDataManifest(manifest);

  assert.equal(result.id, "sjwx-dr6n");
  assert.equal(result.source.publisher, "Senado de la República");
  assert.equal(result.rights.status, "declared");
  assert.equal(result.verification.qualityStatus, "blocked");
  assert.equal(result.privacy.status, "blocked");
  assert.equal(result.ingestion.imported, false);
  assert.equal(result.ingestion.status, "blocked");
});

test("validates the representatives attendance source as blocked without importing rows", async () => {
  const manifest = JSON.parse(
    await readFile("data/manifests/48i3-vuny.json", "utf8"),
  );
  const result = validateDataManifest(manifest);

  assert.equal(result.id, "48i3-vuny");
  assert.equal(result.source.publisher, "Cámara de Representantes");
  assert.equal(result.rights.status, "declared");
  assert.equal(result.verification.qualityStatus, "blocked");
  assert.equal(result.privacy.status, "blocked");
  assert.equal(result.ingestion.imported, false);
  assert.equal(result.ingestion.status, "blocked");
});

test("rejects unapproved or inconsistent ingestion state", () => {
  const manifest = JSON.parse(
    readFileSync("data/manifests/mv2e-prx5.json", "utf8"),
  );

  assert.throws(
    () => validateDataManifest({
      ...manifest,
      source: { ...manifest.source, catalogUrl: "http://example.com/dataset" },
    }),
    /HTTPS permitida/,
  );

  assert.throws(
    () => validateDataManifest({
      ...manifest,
      ingestion: { imported: true, status: "blocked" },
    }),
    /No se puede marcar imported=true/,
  );

  assert.throws(
    () => validateDataManifest({
      ...manifest,
      ingestion: { imported: false, status: "ready" },
    }),
    /derechos, calidad y privacidad estén aprobados/,
  );

  assert.throws(
    () => validateDataManifest({
      ...manifest,
      ingestion: { imported: false, status: "completed" },
    }),
    /derechos, calidad y privacidad estén aprobados/,
  );

  assert.throws(
    () => validateDataManifest({
      ...manifest,
      rights: { ...manifest.rights, status: "verified" },
      verification: { ...manifest.verification, qualityStatus: "approved" },
      privacy: { status: "approved" },
      ingestion: { imported: false, status: "completed" },
    }),
    /completed sin imported=true/,
  );
});

test("allows a ready manifest only after rights, quality, and privacy approval", () => {
  const manifest = JSON.parse(
    readFileSync("data/manifests/mv2e-prx5.json", "utf8"),
  );
  const readyManifest = {
    ...manifest,
    rights: { ...manifest.rights, status: "verified" },
    verification: { ...manifest.verification, qualityStatus: "approved" },
    privacy: { status: "approved" },
    ingestion: { imported: false, status: "ready" },
  };
  const completedManifest = {
    ...readyManifest,
    ingestion: { imported: true, status: "completed" },
  };

  assert.equal(validateDataManifest(readyManifest).ingestion.status, "ready");
  assert.equal(validateDataManifest(completedManifest).ingestion.imported, true);
});

test("accepts snapshot evidence without approving ingestion or privacy", () => {
  const manifest = JSON.parse(
    readFileSync("data/manifests/mv2e-prx5.json", "utf8"),
  );
  const snapshotManifest = {
    ...manifest,
    snapshot: {
      algorithm: "sha256",
      digest: "A".repeat(64),
      byteLength: 12_345,
      observedAt: "2026-12-02",
    },
  };

  const result = validateDataManifest(snapshotManifest);
  assert.deepEqual(result.snapshot, {
    algorithm: "sha256",
    digest: "a".repeat(64),
    byteLength: 12_345,
    observedAt: "2026-12-02",
  });
  assert.equal(result.rights.status, "declared");
  assert.equal(result.verification.qualityStatus, "blocked");
  assert.equal(result.privacy.status, "blocked");
  assert.equal(result.ingestion.status, "blocked");
});

test("rejects malformed snapshot evidence", () => {
  const manifest = JSON.parse(
    readFileSync("data/manifests/mv2e-prx5.json", "utf8"),
  );
  for (const snapshot of [
    { algorithm: "md5", digest: "A".repeat(64), byteLength: 10, observedAt: "2026-12-02" },
    { algorithm: "sha256", digest: "not-a-digest", byteLength: 10, observedAt: "2026-12-02" },
    { algorithm: "sha256", digest: "A".repeat(64), byteLength: 0, observedAt: "2026-12-02" },
    { algorithm: "sha256", digest: "A".repeat(64), byteLength: 10, observedAt: "2026-99-02" },
  ]) {
    assert.throws(
      () => validateDataManifest({ ...manifest, snapshot }),
      /snapshot\./,
    );
  }
});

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
});

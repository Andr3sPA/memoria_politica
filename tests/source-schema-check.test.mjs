import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { checkSourceSchema } from "../scripts/check-source-schema.mjs";

function manifestWithFields() {
  return {
    id: "test-source",
    source: {
      title: "Fuente local de prueba",
      publisher: "Entidad de prueba",
      catalogUrl: "https://www.datos.gov.co/d/test-source",
      apiUrl: "https://www.datos.gov.co/resource/test-source.json",
    },
    rights: {
      licenseId: "TEST_LICENSE",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      status: "declared",
    },
    verification: {
      checkedAt: "2026-12-02",
      qualityStatus: "blocked",
      issues: ["Revisión pendiente"],
    },
    privacy: { status: "blocked" },
    ingestion: { imported: false, status: "blocked" },
    sourceFields: {
      allowed: ["municipio", "puesto"],
      required: ["municipio"],
    },
  };
}

test("accepts only explicitly allowed and complete source fields", () => {
  const manifest = manifestWithFields();
  assert.deepEqual(
    checkSourceSchema(
      [
        { municipio: "Bogotá", puesto: "Colegio Uno" },
        { municipio: "Medellín" },
      ],
      manifest,
    ),
    {
      manifestId: "test-source",
      recordCount: 2,
      observedFieldCount: 2,
    },
  );
});

test("rejects unknown fields and missing required fields without reading values", () => {
  const manifest = manifestWithFields();
  assert.throws(
    () =>
      checkSourceSchema(
        [{ municipio: "Bogotá", nombre_persona: "Dato privado" }],
        manifest,
      ),
    /campos no declarados/,
  );
  assert.throws(
    () => checkSourceSchema([{ puesto: "Colegio Uno" }], manifest),
    /omite campos declarados como requeridos/,
  );
});

test("requires an explicit sourceFields allowlist", () => {
  const manifest = manifestWithFields();
  delete manifest.sourceFields;
  assert.throws(
    () => checkSourceSchema([{ municipio: "Bogotá" }], manifest),
    /no declara sourceFields/,
  );
});

test("rejects environment files and prints only aggregate results from the CLI", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "memoria-source-schema-"));
  const snapshotPath = path.join(directory, "snapshot.json");
  const manifestPath = path.join(directory, "manifest.json");
  const envPath = path.join(directory, ".env.local");
  await Promise.all([
    writeFile(snapshotPath, JSON.stringify([{ municipio: "Bogotá", puesto: "Uno" }])),
    writeFile(manifestPath, JSON.stringify(manifestWithFields())),
    writeFile(envPath, "DUMMY_TEST_VALUE=not-a-secret"),
  ]);

  try {
    const output = execFileSync(
      process.execPath,
      [
        path.resolve("scripts/check-source-schema.mjs"),
        "--input",
        snapshotPath,
        "--manifest",
        manifestPath,
      ],
      { encoding: "utf8" },
    );
    assert.doesNotMatch(output, /Bogotá|snapshot\.json|Uno/);
    assert.deepEqual(JSON.parse(output), {
      manifestId: "test-source",
      recordCount: 1,
      observedFieldCount: 2,
    });

    assert.throws(
      () =>
        execFileSync(
          process.execPath,
          [
            path.resolve("scripts/check-source-schema.mjs"),
            "--input",
            envPath,
            "--manifest",
            manifestPath,
          ],
          { encoding: "utf8" },
        ),
      /archivos de entorno/,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

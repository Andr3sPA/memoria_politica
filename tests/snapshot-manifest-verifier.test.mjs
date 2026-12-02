import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { verifySnapshotAgainstManifest } from "../scripts/verify-snapshot-manifest.mjs";

function manifestWithSnapshot(snapshot) {
  return {
    id: "mv2e-prx5",
    source: {
      title: "Fuente local de prueba",
      publisher: "Entidad de prueba",
      catalogUrl: "https://www.datos.gov.co/d/mv2e-prx5",
      apiUrl: "https://www.datos.gov.co/resource/mv2e-prx5.json",
    },
    rights: {
      licenseId: "TEST_LICENSE",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      status: "declared",
    },
    verification: {
      checkedAt: "2026-12-02",
      qualityStatus: "blocked",
      issues: ["Calidad pendiente"],
    },
    privacy: { status: "blocked" },
    ingestion: { imported: false, status: "blocked" },
    ...(snapshot ? { snapshot } : {}),
  };
}

test("verifies exact digest and byte length without exposing the snapshot path or rows", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "memoria-manifest-verifier-"));
  const inputPath = path.join(directory, "snapshot.json");
  const contents = JSON.stringify([{ latitud: 4.6, longitud: -74.1 }]);
  await writeFile(inputPath, contents);

  try {
    const manifest = manifestWithSnapshot({
      algorithm: "sha256",
      digest: createHash("sha256").update(contents).digest("hex"),
      byteLength: Buffer.byteLength(contents),
      observedAt: "2026-12-02",
    });
    assert.deepEqual(await verifySnapshotAgainstManifest(inputPath, manifest), {
      manifestId: "mv2e-prx5",
      verified: true,
      snapshot: {
        algorithm: "sha256",
        digest: createHash("sha256").update(contents).digest("hex"),
        byteLength: Buffer.byteLength(contents),
        observedAt: "2026-12-02",
      },
    });

    const manifestPath = path.join(directory, "manifest.json");
    await writeFile(manifestPath, JSON.stringify(manifest));
    const output = execFileSync(
      process.execPath,
      [
        path.resolve("scripts/verify-snapshot-manifest.mjs"),
        "--input",
        inputPath,
        "--manifest",
        manifestPath,
      ],
      { encoding: "utf8" },
    );
    assert.doesNotMatch(output, /snapshot\.json|latitud|longitud/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("rejects missing snapshot metadata and changed snapshots", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "memoria-manifest-verifier-"));
  const inputPath = path.join(directory, "snapshot.json");
  await writeFile(inputPath, "original");

  try {
    await assert.rejects(
      verifySnapshotAgainstManifest(inputPath, manifestWithSnapshot()),
      /no contiene metadatos snapshot/,
    );

    const manifest = manifestWithSnapshot({
      algorithm: "sha256",
      digest: createHash("sha256").update("different").digest("hex"),
      byteLength: 9,
      observedAt: "2026-12-02",
    });
    await assert.rejects(
      verifySnapshotAgainstManifest(inputPath, manifest),
      /no coincide con el digest o tamaño/,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fingerprintSourceSnapshot } from "../scripts/source-snapshot-fingerprint.mjs";

test("fingerprints local snapshot bytes without returning their contents or path", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "memoria-snapshot-"));
  const inputPath = path.join(directory, "source.json");
  const snapshot = '{"rows":[{"id":"local-test"}]}';
  await writeFile(inputPath, snapshot);

  try {
    assert.deepEqual(await fingerprintSourceSnapshot(inputPath), {
      algorithm: "sha256",
      byteLength: Buffer.byteLength(snapshot),
      digest: createHash("sha256").update(snapshot).digest("hex"),
    });

    const output = execFileSync(
      process.execPath,
      [
        path.resolve("scripts/source-snapshot-fingerprint.mjs"),
        "--input",
        inputPath,
      ],
      { encoding: "utf8" },
    );
    assert.doesNotMatch(output, /local-test|source\.json/);
    assert.deepEqual(JSON.parse(output), await fingerprintSourceSnapshot(inputPath));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("rejects environment files without reading them", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "memoria-env-file-"));
  const envPath = path.join(directory, ".env.local");
  await writeFile(envPath, "DUMMY_TEST_VALUE=not-a-secret");

  try {
    await assert.rejects(
      fingerprintSourceSnapshot(envPath),
      /archivos de entorno no se pueden procesar/,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("rejects missing input paths", async () => {
  await assert.rejects(
    fingerprintSourceSnapshot(""),
    /Indica la ruta de un archivo de snapshot local/,
  );
  await assert.rejects(
    fingerprintSourceSnapshot(path.join(os.tmpdir(), "missing-source-snapshot.json")),
    /No se pudo resolver el archivo de snapshot/,
  );
});

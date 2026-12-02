import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, truncate, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  auditCoordinateQuality,
  auditCoordinateSnapshot,
  countCoordinateQuality,
} from "../scripts/audit-coordinate-quality.mjs";

test("requests only the aggregate count of out-of-range coordinates", async () => {
  let requestCount = 0;
  const result = await auditCoordinateQuality({
    fetchImpl: async (url, options) => {
      requestCount += 1;
      assert.equal(url.origin, "https://www.datos.gov.co");
      assert.equal(url.pathname, "/resource/mv2e-prx5.json");
      assert.equal(
        url.searchParams.get("$select"),
        "count(*) as out_of_range_coordinates",
      );
      assert.equal(
        url.searchParams.get("$where"),
        "latitud < -90 OR latitud > 90 OR longitud < -180 OR longitud > 180",
      );
      assert.equal(options.method, "GET");
      assert.deepEqual(options.headers, { Accept: "application/json" });
      assert.ok(options.signal instanceof AbortSignal);
      return {
        ok: true,
        json: async () => [{ out_of_range_coordinates: "8" }],
      };
    },
    clock: () => new Date("2026-12-02T12:00:00.000Z"),
  });

  assert.equal(requestCount, 1);
  assert.deepEqual(result, {
    sourceId: "mv2e-prx5",
    checkedAt: "2026-12-02T12:00:00.000Z",
    outOfRangeCoordinateCount: 8,
  });
});

test("surfaces API failures without reading or exposing the response body", async () => {
  await assert.rejects(
    auditCoordinateQuality({
      fetchImpl: async () => ({ ok: false, status: 429 }),
    }),
    /HTTP 429/,
  );
});

test("rejects malformed or unsafe aggregate counts", async () => {
  for (const body of [
    { out_of_range_coordinates: "8" },
    [{ out_of_range_coordinates: "eight" }],
    [{ out_of_range_coordinates: "9007199254740992" }],
    [{ out_of_range_coordinates: "0" }, { out_of_range_coordinates: "1" }],
  ]) {
    await assert.rejects(
      auditCoordinateQuality({
        fetchImpl: async () => ({
          ok: true,
          json: async () => body,
        }),
      }),
      /formato inesperado|entero seguro/,
    );
  }
});

test("counts local coordinate defects without returning record values", () => {
  assert.deepEqual(
    countCoordinateQuality([
      { latitud: 4.6, longitud: -74.1 },
      { latitud: null, longitud: -74 },
      { latitud: "not-a-number", longitud: -74 },
      { latitud: 91, longitud: -181 },
      { latitud: 10, longitud: -74 },
    ]),
    {
      rowCount: 5,
      missingCoordinateRows: 1,
      malformedCoordinateRows: 1,
      outOfRangeCoordinateRows: 1,
    },
  );
});

test("fingerprints a local JSON snapshot and outputs only aggregate counts", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "memoria-coordinate-snapshot-"));
  const inputPath = path.join(directory, "source.json");
  const snapshot = JSON.stringify([
    { latitud: 4.6, longitud: -74.1, direccion: "private test address" },
    { latitud: 91, longitud: -74 },
  ]);
  await writeFile(inputPath, snapshot);

  try {
    const result = await auditCoordinateSnapshot(inputPath, {
      clock: () => new Date("2026-12-02T12:00:00.000Z"),
    });
    assert.deepEqual(result, {
      checkedAt: "2026-12-02T12:00:00.000Z",
      snapshot: {
        algorithm: "sha256",
        byteLength: Buffer.byteLength(snapshot),
        digest: createHash("sha256").update(snapshot).digest("hex"),
      },
      rowCount: 2,
      missingCoordinateRows: 0,
      malformedCoordinateRows: 0,
      outOfRangeCoordinateRows: 1,
    });

    const output = execFileSync(
      process.execPath,
      [
        path.resolve("scripts/audit-coordinate-quality.mjs"),
        "--input",
        inputPath,
      ],
      { encoding: "utf8" },
    );
    assert.doesNotMatch(output, /private test address|source\.json/);
    const commandResult = JSON.parse(output);
    assert.deepEqual(commandResult.snapshot, result.snapshot);
    assert.equal(commandResult.rowCount, result.rowCount);
    assert.equal(
      commandResult.outOfRangeCoordinateRows,
      result.outOfRangeCoordinateRows,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("rejects environment files, invalid JSON, empty lists, and malformed rows", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "memoria-coordinate-input-"));
  const envPath = path.join(directory, ".env.local");
  const inputPath = path.join(directory, "source.json");
  await writeFile(envPath, "DUMMY_TEST_VALUE=not-a-secret");

  try {
    await assert.rejects(
      auditCoordinateSnapshot(envPath),
      /archivos de entorno no se pueden procesar/,
    );
    await writeFile(inputPath, "{invalid json");
    await assert.rejects(auditCoordinateSnapshot(inputPath), /JSON válido/);

    await writeFile(inputPath, "[]");
    await assert.rejects(auditCoordinateSnapshot(inputPath), /lista JSON no vacía/);

    await writeFile(inputPath, '[{"latitud":4},null]');
    await assert.rejects(auditCoordinateSnapshot(inputPath), /formato inesperado/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("rejects snapshots larger than the local audit limit", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "memoria-coordinate-size-"));
  const inputPath = path.join(directory, "source.json");
  await writeFile(inputPath, "[]");

  try {
    await truncate(inputPath, 32 * 1024 * 1024 + 1);
    await assert.rejects(auditCoordinateSnapshot(inputPath), /límite local de 32 MiB/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

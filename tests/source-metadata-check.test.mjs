import assert from "node:assert/strict";
import test from "node:test";
import { checkSourceMetadata } from "../scripts/check-source-metadata.mjs";

function metadata(overrides = {}) {
  return {
    license: {
      name: "Creative Commons Attribution | Share Alike 4.0 International",
    },
    owner: { displayName: "datos abiertos RNEC" },
    grants: [{ type: "viewer", flags: ["public"] }],
    ...overrides,
  };
}

test("checks only catalog metadata needed for source drift", async () => {
  let requestCount = 0;
  const result = await checkSourceMetadata({
    fetchImpl: async (url, options) => {
      requestCount += 1;
      assert.equal(url, "https://www.datos.gov.co/api/views/mv2e-prx5.json");
      assert.equal(options.method, "GET");
      assert.deepEqual(options.headers, { Accept: "application/json" });
      assert.ok(options.signal instanceof AbortSignal);
      return {
        ok: true,
        json: async () => metadata(),
      };
    },
    clock: () => new Date("2026-12-02T12:00:00.000Z"),
  });

  assert.equal(requestCount, 1);
  assert.deepEqual(result, {
    sourceId: "mv2e-prx5",
    checkedAt: "2026-12-02T12:00:00.000Z",
    licenseName:
      "Creative Commons Attribution | Share Alike 4.0 International",
    publisher: "datos abiertos RNEC",
    publicViewer: true,
  });
});

test("surfaces catalog HTTP failures", async () => {
  await assert.rejects(
    checkSourceMetadata({
      fetchImpl: async () => ({ ok: false, status: 429 }),
    }),
    /HTTP 429/,
  );
});

test("rejects license, publisher, or public-access drift", async () => {
  for (const changed of [
    metadata({ license: { name: "Different license" } }),
    metadata({ owner: { displayName: "Different publisher" } }),
    metadata({ grants: [{ type: "viewer", flags: [] }] }),
  ]) {
    await assert.rejects(
      checkSourceMetadata({
        fetchImpl: async () => ({
          ok: true,
          json: async () => changed,
        }),
      }),
      /licencia|publicador|acceso público/,
    );
  }
});

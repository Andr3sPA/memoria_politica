import assert from "node:assert/strict";
import test from "node:test";
import { auditCoordinateQuality } from "../scripts/audit-coordinate-quality.mjs";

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

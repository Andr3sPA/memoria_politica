import assert from "node:assert/strict";
import test from "node:test";
import { summarizeRecordFilters } from "../app/consulta/filter-summary.mjs";

test("summarizes active record filters and offers a reset state", () => {
  assert.deepEqual(summarizeRecordFilters(), {
    hasActiveFilters: false,
    text: "Sin filtros activos.",
  });
  assert.deepEqual(
    summarizeRecordFilters({
      q: "democracia",
      type: "event",
      fromDate: "2026-01-01",
      throughDate: "2026-12-31",
      page: 3,
    }),
    {
      hasActiveFilters: true,
      text:
        'Filtros activos: búsqueda "democracia" · tipo "event" · desde 2026-01-01 · hasta 2026-12-31 · página 3.',
    },
  );
});

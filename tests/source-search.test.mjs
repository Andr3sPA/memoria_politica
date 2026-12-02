import assert from "node:assert/strict";
import test from "node:test";
import { searchSources } from "../app/fuentes/source-search.mjs";

test("an empty source search returns the full directory", () => {
  assert.deepEqual(
    searchSources("").map((source) => source.id),
    ["senadores", "divipole", "registraduria"],
  );
});

test("source search ignores accents and matches every query term", () => {
  assert.deepEqual(
    searchSources("registraduria csv").map((source) => source.id),
    ["registraduria"],
  );
  assert.deepEqual(
    searchSources("licencia BY-SA").map((source) => source.id),
    ["senadores", "divipole"],
  );
});

test("unmatched terms return no source records", () => {
  assert.deepEqual(searchSources("inexistente xyz"), []);
});

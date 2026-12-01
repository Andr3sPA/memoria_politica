import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("environment files are ignored except the example", async () => {
  const gitignore = await readFile(".gitignore", "utf8");
  assert.match(gitignore, /^\.env$/m);
  assert.match(gitignore, /^\.env\.local$/m);
  assert.match(gitignore, /^!\.env\.example$/m);
});

test("the environment example contains no secret variables", async () => {
  const example = await readFile(".env.example", "utf8");
  assert.match(example, /# REQUIRED BY THE CURRENT APP: none/);
  assert.match(example, /^# SOCRATA_APP_TOKEN=$/m);
  assert.doesNotMatch(example, /^[A-Z][A-Z0-9_]*=.+/m);
});

test("the initial page is honest about missing political data", async () => {
  const page = await readFile("app/page.tsx", "utf8");
  assert.match(page, /Todavía no se han integrado conjuntos[\s\S]*de datos/);
});

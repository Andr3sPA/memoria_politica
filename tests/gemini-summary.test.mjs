import assert from "node:assert/strict";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { GEMINI_MODEL, summarizeEvidence, validateEvidenceRecord } from "../scripts/gemini-summary.mjs";

function evidence(overrides = {}) {
  return {
    id: "fixture-001",
    source: {
      title: "Dataset de prueba",
      publisher: "Entidad de prueba",
      url: "https://www.datos.gov.co/resource/test-id",
      accessedOn: "2026-12-01",
    },
    evidenceText: "Texto de prueba sin contenido político, personal ni confidencial para validar el resumen.",
    review: {
      evidenceVerified: true,
      reuseRightsReviewed: true,
      noSensitivePersonalOrConfidentialData: true,
    },
    ...overrides,
  };
}

async function makeCache(t) {
  const cacheDir = await mkdtemp(path.join(os.tmpdir(), "memoria-gemini-test-"));
  t.after(() => rm(cacheDir, { recursive: true, force: true }));
  return cacheDir;
}

function mockResponse(text) {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      candidates: [{ finishReason: "STOP", content: { parts: [{ text }] } }],
    }),
  };
}

test("disabled Gemini makes no network request without a key or free-tier confirmation", async (t) => {
  const cacheDir = await makeCache(t);
  let calls = 0;
  const disabledWithoutKey = await summarizeEvidence({
    evidence: evidence(),
    apiKey: "",
    billingMode: "free",
    cacheDir,
    fetchImpl: async () => {
      calls += 1;
    },
  });
  const disabledWithoutFreeConfirmation = await summarizeEvidence({
    evidence: evidence(),
    apiKey: "test-key-not-a-secret",
    billingMode: "paid",
    cacheDir,
    fetchImpl: async () => {
      calls += 1;
    },
  });

  assert.equal(disabledWithoutKey.status, "disabled");
  assert.equal(disabledWithoutFreeConfirmation.status, "disabled");
  assert.equal(calls, 0);
});

test("evidence without reviewed reuse rights, privacy review, or approved source is rejected", () => {
  assert.throws(
    () => validateEvidenceRecord(evidence({ review: { evidenceVerified: true } })),
    /Revisa la evidencia/,
  );
  assert.throws(
    () => validateEvidenceRecord(evidence({
      source: { ...evidence().source, url: "https://example.com/data" },
    })),
    /URL HTTPS permitida/,
  );
  assert.throws(
    () => validateEvidenceRecord(evidence({
      evidenceText: "Texto de prueba con un correo editorial@example.org que no debe enviarse.",
    })),
    /correo electrónico/,
  );
});

test("one explicit request creates a cited draft and repeated evidence uses the cache", async (t) => {
  const cacheDir = await makeCache(t);
  let calls = 0;
  let requestBody;
  let requestHeaders;
  const fetchImpl = async (_url, options) => {
    calls += 1;
    requestBody = JSON.parse(options.body);
    requestHeaders = options.headers;
    return mockResponse("El texto de prueba describe un procedimiento documental.");
  };
  const args = {
    evidence: evidence(),
    apiKey: "test-key-not-a-secret",
    billingMode: "free",
    cacheDir,
    fetchImpl,
    now: () => new Date("2026-12-01T12:00:00.000Z"),
  };

  const first = await summarizeEvidence(args);
  const second = await summarizeEvidence({ ...args, fetchImpl: async () => {
    calls += 1;
    throw new Error("The cache should avoid another request");
  } });

  assert.equal(calls, 1);
  assert.equal(first.status, "draft_for_human_review");
  assert.equal(first.model, GEMINI_MODEL);
  assert.equal(first.citation.url, evidence().source.url);
  assert.equal(first.summary, "El texto de prueba describe un procedimiento documental.");
  assert.deepEqual(second, first);
  assert.equal(requestHeaders["x-goog-api-key"], "test-key-not-a-secret");
  assert.equal(requestBody.contents[0].parts[0].text, evidence().evidenceText);
  assert.equal(requestBody.generationConfig.maxOutputTokens, 80);
  assert.equal(JSON.stringify(requestBody).includes(evidence().source.url), false);
  assert.equal((await readdir(cacheDir)).filter((file) => file.endsWith(".json")).length, 1);
});

test("invalid or multi-sentence model output is not cached or returned as a draft", async (t) => {
  const cacheDir = await makeCache(t);
  await assert.rejects(
    summarizeEvidence({
      evidence: evidence(),
      apiKey: "test-key-not-a-secret",
      billingMode: "free",
      cacheDir,
      fetchImpl: async () => mockResponse("Primera oración. Segunda oración."),
    }),
    /una oración breve/,
  );
  assert.deepEqual(await readdir(cacheDir), []);
});

test("429 responses are surfaced without retries or cache entries", async (t) => {
  const cacheDir = await makeCache(t);
  let calls = 0;
  await assert.rejects(
    summarizeEvidence({
      evidence: evidence(),
      apiKey: "test-key-not-a-secret",
      billingMode: "free",
      cacheDir,
      fetchImpl: async () => {
        calls += 1;
        return { ok: false, status: 429 };
      },
    }),
    /HTTP 429.*no se hizo ningún reintento/,
  );
  assert.equal(calls, 1);
  assert.deepEqual(await readdir(cacheDir), []);
});

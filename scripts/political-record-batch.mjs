import path from "node:path";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { validateDataManifest } from "./data-provenance.mjs";
import { validatePoliticalRecord } from "./political-record.mjs";

function requireRecordList(value) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("records debe ser una lista no vacía.");
  }
  return value;
}

export function validatePoliticalRecordBatch(recordsValue, manifestValue) {
  const records = requireRecordList(recordsValue);
  const manifest = validateDataManifest(manifestValue);
  if (
    manifest.ingestion.status === "blocked" ||
    manifest.rights.status !== "verified" ||
    manifest.verification.qualityStatus !== "approved" ||
    manifest.privacy.status !== "approved"
  ) {
    throw new Error(
      "No se puede validar un lote sin un manifiesto con derechos, calidad, privacidad e ingestión aprobados.",
    );
  }

  const recordIds = new Set();
  const sourceRecordIds = new Set();
  for (const recordValue of records) {
    const record = validatePoliticalRecord(recordValue, manifest);
    if (recordIds.has(record.id)) {
      throw new Error("El lote contiene identificadores normalizados duplicados.");
    }
    recordIds.add(record.id);

    if (sourceRecordIds.has(record.source.recordId)) {
      throw new Error("El lote contiene referencias duplicadas a registros de origen.");
    }
    sourceRecordIds.add(record.source.recordId);
  }

  return {
    manifestId: manifest.id,
    validatedCount: records.length,
  };
}

async function readJson(inputPath, label) {
  let contents;
  try {
    contents = await readFile(inputPath, "utf8");
  } catch {
    throw new Error(`No se pudo leer ${label}; revisa la ruta y los permisos.`);
  }
  try {
    return JSON.parse(contents);
  } catch {
    throw new Error(`${label} no contiene JSON válido.`);
  }
}

async function main() {
  const recordsIndex = process.argv.indexOf("--records");
  const manifestIndex = process.argv.indexOf("--manifest");
  if (
    recordsIndex < 0 ||
    manifestIndex < 0 ||
    recordsIndex === manifestIndex ||
    process.argv.length !== 6
  ) {
    throw new Error(
      "Uso: npm run records:validate -- --records <registros.json> --manifest <manifiesto.json>",
    );
  }

  const recordsPath = process.argv[recordsIndex + 1];
  const manifestPath = process.argv[manifestIndex + 1];
  if (!recordsPath || !manifestPath) {
    throw new Error(
      "Uso: npm run records:validate -- --records <registros.json> --manifest <manifiesto.json>",
    );
  }

  const [records, manifest] = await Promise.all([
    readJson(recordsPath, "los registros"),
    readJson(manifestPath, "el manifiesto"),
  ]);
  const result = validatePoliticalRecordBatch(records, manifest);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

const isDirectRun =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  main().catch((error) => {
    console.error(
      error instanceof Error ? error.message : "No se pudo validar el lote de registros.",
    );
    process.exitCode = 1;
  });
}

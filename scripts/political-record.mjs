import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { validateDataManifest } from "./data-provenance.mjs";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const SLUG_PATTERN = /^[a-z0-9][a-z0-9._-]*$/;

function requireRecord(value, field) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`Falta el objeto ${field}.`);
  }
  return value;
}

function rejectUnknownFields(value, allowedFields, field) {
  if (Object.keys(value).some((key) => !allowedFields.has(key))) {
    throw new Error(`El objeto ${field} contiene campos no admitidos.`);
  }
}

function requireText(value, field, maxLength) {
  if (
    typeof value !== "string" ||
    value.trim().length === 0 ||
    value.length > maxLength
  ) {
    throw new Error(`El campo ${field} debe ser texto de hasta ${maxLength} caracteres.`);
  }
  return value.trim();
}

function requireDate(value, field) {
  const date = requireText(value, field, 10);
  if (!DATE_PATTERN.test(date)) {
    throw new Error(`El campo ${field} debe usar el formato YYYY-MM-DD.`);
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error(`El campo ${field} contiene una fecha no válida.`);
  }
  return date;
}

function requireSourceUrl(value, manifest) {
  const sourceUrl = requireText(value, "source.url", 500);
  let parsed;
  try {
    parsed = new URL(sourceUrl);
  } catch {
    throw new Error("El campo source.url debe ser una URL válida.");
  }

  const approvedHosts = new Set([
    new URL(manifest.source.catalogUrl).hostname,
    new URL(manifest.source.apiUrl).hostname,
  ]);
  if (
    parsed.protocol !== "https:" ||
    !approvedHosts.has(parsed.hostname) ||
    parsed.port ||
    parsed.username ||
    parsed.password
  ) {
    throw new Error("El campo source.url debe usar HTTPS en el dominio de la fuente aprobada.");
  }
  return parsed.href;
}

export function validatePoliticalRecord(value, manifestValue) {
  const record = requireRecord(value, "registro");
  rejectUnknownFields(record, new Set(["id", "type", "title", "date", "source"]), "registro");
  const manifest = validateDataManifest(manifestValue);

  if (
    manifest.ingestion.status === "blocked" ||
    manifest.rights.status !== "verified" ||
    manifest.verification.qualityStatus !== "approved" ||
    manifest.privacy.status !== "approved"
  ) {
    throw new Error(
      "No se puede validar un registro sin un manifiesto con derechos, calidad, privacidad e ingestión aprobados.",
    );
  }

  const id = requireText(record.id, "id", 100);
  if (!SLUG_PATTERN.test(id)) {
    throw new Error("El campo id solo puede contener letras, números, punto, guion y guion bajo.");
  }

  const type = requireText(record.type, "type", 60);
  if (!SLUG_PATTERN.test(type)) {
    throw new Error("El campo type solo puede contener letras minúsculas, números, punto, guion y guion bajo.");
  }

  const title = requireText(record.title, "title", 200);
  const date = requireDate(record.date, "date");
  const source = requireRecord(record.source, "source");
  rejectUnknownFields(source, new Set(["manifestId", "recordId", "url"]), "source");
  const manifestId = requireText(source.manifestId, "source.manifestId", 80);
  if (manifestId !== manifest.id) {
    throw new Error("source.manifestId debe coincidir con el manifiesto proporcionado.");
  }

  const sourceRecordId = requireText(source.recordId, "source.recordId", 200);
  const sourceUrl = requireSourceUrl(source.url, manifest);

  return {
    id,
    type,
    title,
    date,
    source: {
      manifestId,
      recordId: sourceRecordId,
      url: sourceUrl,
      checkedAt: manifest.verification.checkedAt,
    },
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
  const recordIndex = process.argv.indexOf("--record");
  const manifestIndex = process.argv.indexOf("--manifest");
  if (
    recordIndex < 0 ||
    manifestIndex < 0 ||
    recordIndex === manifestIndex ||
    process.argv.length !== 6
  ) {
    throw new Error(
      "Uso: npm run record:validate -- --record <registro.json> --manifest <manifiesto.json>",
    );
  }

  const recordPath = process.argv[recordIndex + 1];
  const manifestPath = process.argv[manifestIndex + 1];
  if (!recordPath || !manifestPath) {
    throw new Error(
      "Uso: npm run record:validate -- --record <registro.json> --manifest <manifiesto.json>",
    );
  }

  const [record, manifest] = await Promise.all([
    readJson(recordPath, "el registro"),
    readJson(manifestPath, "el manifiesto"),
  ]);
  const validated = validatePoliticalRecord(record, manifest);
  process.stdout.write(`${JSON.stringify(validated, null, 2)}\n`);
}

const isDirectRun =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : "No se pudo validar el registro.");
    process.exitCode = 1;
  });
}

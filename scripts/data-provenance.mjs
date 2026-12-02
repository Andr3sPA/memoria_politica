import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_DATA_HOSTS = new Set(["www.datos.gov.co"]);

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
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new Error(`El campo ${field} contiene una fecha no válida.`);
  }
  return date;
}

function requireHttpsUrl(value, field, allowedHosts) {
  const url = requireText(value, field, 500);
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`El campo ${field} debe ser una URL válida.`);
  }
  if (
    parsed.protocol !== "https:" ||
    (allowedHosts && !allowedHosts.has(parsed.hostname)) ||
    parsed.port ||
    parsed.username ||
    parsed.password
  ) {
    throw new Error(`El campo ${field} debe ser una URL HTTPS permitida.`);
  }
  return parsed.href;
}

function requireRecord(value, field) {
  if (
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error(`Falta el objeto ${field}.`);
  }
  return value;
}

function requireSnapshot(value) {
  if (value === undefined) {
    return undefined;
  }
  const snapshot = requireRecord(value, "snapshot");
  const algorithm = requireText(snapshot.algorithm, "snapshot.algorithm", 20);
  if (algorithm !== "sha256") {
    throw new Error("snapshot.algorithm debe ser sha256.");
  }

  const digest = requireText(snapshot.digest, "snapshot.digest", 64);
  if (!/^[a-f0-9]{64}$/i.test(digest)) {
    throw new Error("snapshot.digest debe contener un SHA-256 hexadecimal de 64 caracteres.");
  }
  if (
    !Number.isSafeInteger(snapshot.byteLength) ||
    snapshot.byteLength <= 0 ||
    snapshot.byteLength > 32 * 1024 * 1024
  ) {
    throw new Error("snapshot.byteLength debe ser entero positivo de hasta 32 MiB.");
  }
  const observedAt = requireDate(snapshot.observedAt, "snapshot.observedAt");

  return {
    algorithm,
    digest: digest.toLowerCase(),
    byteLength: snapshot.byteLength,
    observedAt,
  };
}

export function validateDataManifest(value) {
  const manifest = requireRecord(value, "manifiesto");

  const id = requireText(manifest.id, "id", 80);
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(id)) {
    throw new Error("El id solo puede contener letras, números, punto, guion y guion bajo.");
  }

  const source = requireRecord(manifest.source, "source");
  const title = requireText(source.title, "source.title", 200);
  const publisher = requireText(source.publisher, "source.publisher", 160);
  const catalogUrl = requireHttpsUrl(source.catalogUrl, "source.catalogUrl", ALLOWED_DATA_HOSTS);
  const apiUrl = requireHttpsUrl(source.apiUrl, "source.apiUrl", ALLOWED_DATA_HOSTS);

  const rights = requireRecord(manifest.rights, "rights");
  const licenseId = requireText(rights.licenseId, "rights.licenseId", 80);
  const licenseUrl = requireHttpsUrl(
    rights.licenseUrl,
    "rights.licenseUrl",
    new Set(["creativecommons.org"]),
  );
  const rightsStatus = requireText(rights.status, "rights.status", 40);
  if (!["declared", "verified", "blocked"].includes(rightsStatus)) {
    throw new Error("rights.status debe ser declared, verified o blocked.");
  }

  const verification = requireRecord(manifest.verification, "verification");
  const checkedAt = requireDate(verification.checkedAt, "verification.checkedAt");
  const qualityStatus = requireText(verification.qualityStatus, "verification.qualityStatus", 40);
  if (!["approved", "blocked", "pending"].includes(qualityStatus)) {
    throw new Error("verification.qualityStatus debe ser approved, blocked o pending.");
  }
  if (!Array.isArray(verification.issues) || verification.issues.length > 20) {
    throw new Error("verification.issues debe ser una lista de hasta 20 elementos.");
  }
  const issues = verification.issues.map((issue, index) =>
    requireText(issue, `verification.issues[${index}]`, 300),
  );

  const privacy = requireRecord(manifest.privacy, "privacy");
  const privacyStatus = requireText(privacy.status, "privacy.status", 40);
  if (!["approved", "blocked", "pending"].includes(privacyStatus)) {
    throw new Error("privacy.status debe ser approved, blocked o pending.");
  }

  const ingestion = requireRecord(manifest.ingestion, "ingestion");
  if (typeof ingestion.imported !== "boolean") {
    throw new Error("ingestion.imported debe ser verdadero o falso.");
  }
  const ingestionStatus = requireText(ingestion.status, "ingestion.status", 40);
  if (!["blocked", "ready", "completed"].includes(ingestionStatus)) {
    throw new Error("ingestion.status debe ser blocked, ready o completed.");
  }
  if (
    ingestionStatus !== "blocked" &&
    (rightsStatus !== "verified" ||
      qualityStatus !== "approved" ||
      privacyStatus !== "approved")
  ) {
    throw new Error(
      "La ingestión solo puede estar ready o completed cuando derechos, calidad y privacidad estén aprobados.",
    );
  }
  if (ingestionStatus === "completed" && !ingestion.imported) {
    throw new Error("No se puede marcar ingestion.status=completed sin imported=true.");
  }
  if (ingestion.imported && ingestionStatus !== "completed") {
    throw new Error("No se puede marcar imported=true sin ingestion.status=completed.");
  }

  const snapshot = requireSnapshot(manifest.snapshot);

  return {
    id,
    source: { title, publisher, catalogUrl, apiUrl },
    rights: { licenseId, licenseUrl, status: rightsStatus },
    verification: { checkedAt, qualityStatus, issues },
    privacy: { status: privacyStatus },
    ingestion: { imported: ingestion.imported, status: ingestionStatus },
    ...(snapshot ? { snapshot } : {}),
  };
}

async function main() {
  const inputIndex = process.argv.indexOf("--input");
  const inputPath = inputIndex >= 0 ? process.argv[inputIndex + 1] : undefined;
  if (!inputPath || process.argv.length !== inputIndex + 2) {
    throw new Error("Uso: npm run data:validate -- --input <archivo.json>");
  }

  let manifest;
  try {
    manifest = JSON.parse(await readFile(inputPath, "utf8"));
  } catch {
    throw new Error("No se pudo leer el manifiesto JSON; revisa la ruta y el formato.");
  }

  const validated = validateDataManifest(manifest);
  process.stdout.write(`${JSON.stringify(validated, null, 2)}\n`);
}

const isDirectRun =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : "No se pudo validar el manifiesto.");
    process.exitCode = 1;
  });
}

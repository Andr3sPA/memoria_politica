import { createHash } from "node:crypto";
import { mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { validateDataManifest } from "./data-provenance.mjs";

const SOURCE_ID = "5pt5-nxdp";
const SOURCE_FIELDS = Object.freeze([
  "_",
  "partido_o_movimiento",
  "apelidos_y_nombre",
]);
const FIELD_LABELS = Object.freeze({
  _: "NOMBRES",
  partido_o_movimiento: "PARTIDO O MOVIMIENTO",
  apelidos_y_nombre: "CIRCUNSCRIPCIÓN",
});
const METADATA_URL = `https://www.datos.gov.co/api/views/${SOURCE_ID}.json`;
const RESOURCE_URL = `https://www.datos.gov.co/resource/${SOURCE_ID}.json`;
const MAX_ROWS = 1000;
const MAX_RESPONSE_BYTES = 32 * 1024 * 1024;
const EXPECTED_LICENSE =
  "Creative Commons Attribution | Share Alike 4.0 International";
const EXPECTED_PUBLISHER = "Cámara de Representantes";

function requireRecord(value, field) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`La respuesta no contiene ${field} con formato válido.`);
  }
  return value;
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

function normalizeIdentity(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase("es");
}

export function validateProfileMetadata(metadataValue) {
  const metadata = requireRecord(metadataValue, "los metadatos");
  if (metadata.name !== "REPRESENTANTES PERIODO 2026 - 2027") {
    throw new Error("El título del catálogo no coincide con el conjunto aprobado.");
  }
  if (requireRecord(metadata.owner, "owner").displayName !== EXPECTED_PUBLISHER) {
    throw new Error("El publicador oficial del catálogo no coincide con la Cámara de Representantes.");
  }
  if (requireRecord(metadata.license, "license").name !== EXPECTED_LICENSE) {
    throw new Error("La licencia oficial del catálogo no coincide con CC BY-SA 4.0.");
  }
  if (
    !Array.isArray(metadata.grants) ||
    !metadata.grants.some(
      (grant) =>
        requireRecord(grant, "grant").type === "viewer" &&
        Array.isArray(grant.flags) &&
        grant.flags.includes("public"),
    )
  ) {
    throw new Error("El conjunto no conserva acceso público de tipo viewer.");
  }
  if (!Array.isArray(metadata.columns)) {
    throw new Error("El catálogo no declara un esquema de columnas válido.");
  }

  for (const [fieldName, label] of Object.entries(FIELD_LABELS)) {
    const column = metadata.columns.find((entry) => entry?.fieldName === fieldName);
    if (
      !column ||
      column.name !== label ||
      column.dataTypeName !== "text"
    ) {
      throw new Error(`El catálogo no confirma el campo público ${label}.`);
    }
  }
  if (!Number.isSafeInteger(metadata.rowsUpdatedAt) || metadata.rowsUpdatedAt <= 0) {
    throw new Error("El catálogo no declara una fecha de actualización de los registros válida.");
  }
  return new Date(metadata.rowsUpdatedAt * 1000).toISOString().slice(0, 10);
}

function validateManifestSourceFields(sourceFields) {
  const expected = [...SOURCE_FIELDS].sort().join("\u0000");
  if (
    !sourceFields ||
    !Array.isArray(sourceFields.allowed) ||
    !Array.isArray(sourceFields.required) ||
    [...sourceFields.allowed].sort().join("\u0000") !== expected ||
    [...sourceFields.required].sort().join("\u0000") !== expected
  ) {
    throw new Error("El manifiesto no coincide con la allowlist minimizada de perfiles.");
  }
}

export function buildRepresentativeProfilePublication(
  rows,
  metadata,
  checkedAt,
) {
  const sourceUpdatedAt = validateProfileMetadata(metadata);
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > MAX_ROWS) {
    throw new Error("La fuente debe contener entre 1 y 1.000 filas minimizadas.");
  }
  if (
    typeof checkedAt !== "string" ||
    Number.isNaN(Date.parse(checkedAt)) ||
    new Date(checkedAt).toISOString() !== checkedAt
  ) {
    throw new Error("La fecha de consulta debe ser una fecha ISO válida.");
  }

  const seenProfiles = new Map();
  const seenNames = new Map();
  for (const [index, rawRow] of rows.entries()) {
    const row = requireRecord(rawRow, `fila ${index + 1}`);
    const rowFields = Object.keys(row).sort();
    if (rowFields.join("\u0000") !== [...SOURCE_FIELDS].sort().join("\u0000")) {
      throw new Error(`La fila ${index + 1} contiene campos fuera de la allowlist.`);
    }

    const name = requireText(row._, "NOMBRES", 160);
    const party = requireText(row.partido_o_movimiento, "PARTIDO O MOVIMIENTO", 200);
    const constituency = requireText(row.apelidos_y_nombre, "CIRCUNSCRIPCIÓN", 120);
    const profileKey = JSON.stringify([name, party, constituency]);
    const nameKey = normalizeIdentity(name);
    const priorProfileKey = seenNames.get(nameKey);
    if (priorProfileKey !== undefined && priorProfileKey !== profileKey) {
      throw new Error("La fuente contiene el mismo nombre con valores de perfil distintos.");
    }
    seenNames.set(nameKey, profileKey);
    if (seenProfiles.has(profileKey)) continue;

    const id = `representative-${createHash("sha256")
      .update(nameKey)
      .digest("hex")
      .slice(0, 20)}`;
    seenProfiles.set(profileKey, { id, name, party, constituency });
  }

  const records = [...seenProfiles.values()].sort(
    (left, right) =>
      left.name.localeCompare(right.name, "es") ||
      left.party.localeCompare(right.party, "es") ||
      left.constituency.localeCompare(right.constituency, "es"),
  );
  const ids = new Set(records.map(({ id }) => id));
  if (ids.size !== records.length) {
    throw new Error("La publicación generó identificadores de perfil duplicados.");
  }

  return {
    sourceId: SOURCE_ID,
    checkedAt,
    sourceUpdatedAt,
    sourceRowCount: rows.length,
    duplicateRowsRemoved: rows.length - records.length,
    rights: {
      licenseId: "CC_BY_SA_4_0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
    records,
  };
}

export function buildProfileResourceUrl() {
  const url = new URL(RESOURCE_URL);
  url.searchParams.set("$select", SOURCE_FIELDS.join(","));
  url.searchParams.set("$limit", String(MAX_ROWS + 1));
  return url.href;
}

async function fetchJson(fetchImpl, url, label) {
  const response = await fetchImpl(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) {
    throw new Error(`${label} falló (HTTP ${response.status}).`);
  }
  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error(`${label} no devolvió JSON válido.`);
  }

  const declaredLength = Number(response.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_RESPONSE_BYTES) {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
    throw new Error(`${label} supera el límite de 32 MiB.`);
  }

  const chunks = [];
  let byteLength = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      byteLength += value.byteLength;
      if (byteLength > MAX_RESPONSE_BYTES) break;
      chunks.push(value);
    }
  } catch {
    throw new Error(`${label} no se pudo leer por completo.`);
  } finally {
    if (byteLength > MAX_RESPONSE_BYTES) {
      await reader.cancel().catch(() => {});
    }
    reader.releaseLock();
  }

  if (byteLength > MAX_RESPONSE_BYTES) {
    throw new Error(`${label} supera el límite de 32 MiB.`);
  }
  try {
    return JSON.parse(Buffer.concat(chunks, byteLength).toString("utf8"));
  } catch {
    throw new Error(`${label} no devolvió JSON válido.`);
  }
}

async function fetchProfileRows(fetchImpl) {
  const metadata = await fetchJson(fetchImpl, METADATA_URL, "La comprobación de metadatos");
  validateProfileMetadata(metadata);
  const rows = await fetchJson(fetchImpl, buildProfileResourceUrl(), "La consulta minimizada");
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > MAX_ROWS) {
    throw new Error("La fuente no devolvió un lote de perfiles dentro del límite.");
  }
  return { metadata, rows };
}

export async function importRepresentativeProfiles({
  fetchImpl = fetch,
  clock = () => new Date(),
  manifestPath = "data/manifests/5pt5-nxdp.json",
  dataPath = "data/published-profiles.mjs",
} = {}) {
  const checkedAt = clock().toISOString();
  let manifest;
  try {
    const rawManifest = JSON.parse(await readFile(manifestPath, "utf8"));
    manifest = validateDataManifest(rawManifest);
    validateManifestSourceFields(rawManifest.sourceFields);
  } catch {
    throw new Error("El manifiesto de perfiles no se pudo leer o no es válido.");
  }
  if (
    manifest.id !== SOURCE_ID ||
    manifest.source.apiUrl !== RESOURCE_URL ||
    manifest.rights.licenseId !== "CC_BY_SA_4_0" ||
    manifest.rights.status !== "verified" ||
    manifest.verification.qualityStatus !== "approved" ||
    manifest.privacy.status !== "approved" ||
    manifest.ingestion.status !== "completed"
  ) {
    throw new Error("La actualización requiere el manifiesto aprobado de perfiles.");
  }

  const { metadata, rows } = await fetchProfileRows(fetchImpl);
  const publication = buildRepresentativeProfilePublication(rows, metadata, checkedAt);
  const moduleContents =
    `export const publishedProfiles = Object.freeze(${JSON.stringify(
      publication,
      null,
      2,
    )});\n`;
  const stagingDirectory = await mkdtemp(path.join(path.dirname(dataPath), ".profiles-"));
  try {
    const stagedData = path.join(stagingDirectory, "publication.mjs");
    await writeFile(stagedData, moduleContents, "utf8");
    await rename(stagedData, dataPath);
  } finally {
    await rm(stagingDirectory, { recursive: true, force: true });
  }

  return {
    sourceId: publication.sourceId,
    checkedAt,
    sourceRows: publication.sourceRowCount,
    importedCount: publication.records.length,
    duplicateRowsRemoved: publication.duplicateRowsRemoved,
    selectedFields: SOURCE_FIELDS,
  };
}

async function main() {
  if (process.argv.length !== 2) {
    throw new Error("Uso: npm run data:import-profiles");
  }
  const result = await importRepresentativeProfiles();
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

const isDirectRun =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  main().catch((error) => {
    console.error(
      error instanceof Error
        ? error.message
        : "No se pudieron importar los perfiles.",
    );
    process.exitCode = 1;
  });
}

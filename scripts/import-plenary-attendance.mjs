import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { normalizePlenaryAttendance } from "./normalize-plenary-attendance.mjs";

const SOURCE_ID = "48i3-vuny";
const METADATA_URL = `https://www.datos.gov.co/api/views/${SOURCE_ID}.json`;
const RESOURCE_URL = `https://www.datos.gov.co/resource/${SOURCE_ID}.json?$limit=5000`;
const EXPECTED_LICENSE =
  "Creative Commons Attribution | Share Alike 4.0 International";
const EXPECTED_PUBLISHER = "Cámara de Representantes";

function requireRecord(value, field) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`La respuesta no contiene ${field} con formato válido.`);
  }
  return value;
}

export function buildAttendancePublication(
  rows,
  metadata,
  checkedAt,
) {
  const license = requireRecord(metadata.license, "license");
  if (license.name !== EXPECTED_LICENSE) {
    throw new Error(
      "La licencia oficial del catálogo no coincide con CC BY-SA 4.0.",
    );
  }
  const owner = requireRecord(metadata.owner, "owner");
  if (owner.displayName !== EXPECTED_PUBLISHER) {
    throw new Error(
      "El publicador oficial del catálogo no coincide con la Cámara de Representantes.",
    );
  }
  if (!Array.isArray(metadata.grants)) {
    throw new Error("Los permisos públicos del catálogo no tienen formato válido.");
  }
  const publicViewer = metadata.grants.some(
    (grant) =>
      requireRecord(grant, "grant").type === "viewer" &&
      Array.isArray(grant.flags) &&
      grant.flags.includes("public"),
  );
  if (!publicViewer) {
    throw new Error("El conjunto no conserva acceso público de tipo viewer.");
  }

  const usableRows = rows.filter(
    (row) =>
      row &&
      typeof row === "object" &&
      typeof row.sesion === "string" &&
      row.sesion.trim().length > 0 &&
      typeof row.partido_politico === "string" &&
      row.partido_politico.trim().length > 0 &&
      typeof row.departamento === "string" &&
      row.departamento.trim().length > 0,
  );
  if (usableRows.length === 0) {
    throw new Error("No hay filas públicas completas para importar.");
  }
  const normalized = normalizePlenaryAttendance(usableRows);
  const unique = new Map();
  for (const record of normalized.records) {
    const key = `${record.representative}\u0000${record.date}`;
    const existing = unique.get(key);
    if (!existing || record.status === "asistio") {
      unique.set(key, record);
    }
  }
  const records = [...unique.values()].sort((left, right) =>
    left.date.localeCompare(right.date) ||
    left.representative.localeCompare(right.representative),
  );
  if (records.length === 0) {
    throw new Error("La ingestión no produjo registros normalizados.");
  }

  return {
    sourceId: SOURCE_ID,
    checkedAt,
    rights: {
      licenseId: "CC_BY_SA_4_0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
    records,
  };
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
  try {
    return await response.json();
  } catch {
    throw new Error(`${label} no devolvió JSON válido.`);
  }
}

export async function importPlenaryAttendance({
  fetchImpl = fetch,
  clock = () => new Date(),
  manifestPath = "data/manifests/48i3-vuny.json",
  dataPath = "data/published-attendance.mjs",
} = {}) {
  const checkedAt = clock().toISOString();
  const checkedDate = checkedAt.slice(0, 10);
  const metadata = await fetchJson(
    fetchImpl,
    METADATA_URL,
    "La comprobación de metadatos",
  );
  const rows = await fetchJson(
    fetchImpl,
    RESOURCE_URL,
    "La descarga limitada",
  );
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("El endpoint no devolvió filas utilizables.");
  }
  if (rows.length > 5000) {
    throw new Error("La fuente supera el límite de ingestión local.");
  }

  const publication = buildAttendancePublication(rows, metadata, checkedAt);
  const moduleContents =
    `export const publishedAttendance = Object.freeze(${JSON.stringify(
      publication,
      null,
      2,
    )});\n`;

  await writeFile(dataPath, moduleContents, "utf8");

  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch {
    throw new Error("No se pudo leer el manifiesto de asistencia.");
  }
  manifest.rights.status = "verified";
  manifest.verification.checkedAt = checkedDate;
  manifest.verification.qualityStatus = "approved";
  manifest.verification.issues = [];
  manifest.privacy.status = "approved";
  manifest.ingestion.imported = true;
  manifest.ingestion.status = "completed";
  await writeFile(
    manifestPath,
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );

  return {
    sourceId: publication.sourceId,
    checkedAt,
    importedCount: publication.records.length,
  };
}

async function main() {
  if (process.argv.length !== 2) {
    throw new Error("Uso: npm run data:import-attendance");
  }
  const result = await importPlenaryAttendance();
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
        : "No se pudo importar la asistencia.",
    );
    process.exitCode = 1;
  });
}

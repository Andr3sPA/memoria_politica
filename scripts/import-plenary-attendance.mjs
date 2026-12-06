import { mkdtemp, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { attendanceStatusLabels, isAttendanceDate, validateAttendanceDetailRoutes } from "../app/asistencia/attendance-utils.mjs";
import { MAX_SNAPSHOT_BYTES, readSnapshot } from "./read-json-snapshot.mjs";
import { normalizePlenaryAttendance } from "./normalize-plenary-attendance.mjs";

import { validateDataManifest } from "./data-provenance.mjs";

const MAX_ROWS = 5000;
const SOURCE_ID = "48i3-vuny";
const METADATA_URL = `https://www.datos.gov.co/api/views/${SOURCE_ID}.json`;
const RESOURCE_URL = `https://www.datos.gov.co/resource/${SOURCE_ID}.json?$limit=${MAX_ROWS + 1}`;
const EXPECTED_LICENSE =
  "Creative Commons Attribution | Share Alike 4.0 International";
const EXPECTED_PUBLISHER = "Cámara de Representantes";

function requireRecord(value, field) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`La respuesta no contiene ${field} con formato válido.`);
  }
  return value;
}

function validateAttendanceMetadata(metadata) {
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
}

export function buildAttendancePublication(rows, metadata, checkedAt) {
  validateAttendanceMetadata(metadata);
  return normalizeAttendancePublication(rows, checkedAt);
}

function normalizeAttendancePublication(rows, checkedAt) {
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

  validateAttendanceDetailRoutes(records);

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
  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error(`${label} no devolvió JSON válido.`);
  }

  if (Number(response.headers.get("content-length")) > MAX_SNAPSHOT_BYTES) {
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
      if (byteLength > MAX_SNAPSHOT_BYTES) break;
      chunks.push(value);
    }
  } catch {
    throw new Error(`${label} no se pudo leer por completo.`);
  } finally {
    if (byteLength > MAX_SNAPSHOT_BYTES) {
      await reader.cancel().catch(() => {});
    }
    reader.releaseLock();
  }

  if (byteLength > MAX_SNAPSHOT_BYTES) {
    throw new Error(`${label} supera el límite de 32 MiB.`);
  }
  try {
    return JSON.parse(Buffer.concat(chunks, byteLength).toString("utf8"));
  } catch {
    throw new Error(`${label} no devolvió JSON válido.`);
  }
}

function countRecordsByDate(records) {
  const counts = new Map();
  for (const { date } of records) {
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }
  return counts;
}

function compareAttendanceRecords(previous, next) {
  if (previous.some(({ status }) => typeof status !== "string" || !Object.hasOwn(attendanceStatusLabels, status))) {
    throw new Error("La publicación contiene un estado fuera de las categorías aprobadas.");
  }

  const publishedCounts = countRecordsByDate(previous);
  const publishedDates = [...publishedCounts.keys()].sort();
  if (publishedDates.some((date) => !isAttendanceDate(date))) {
    throw new Error("La publicación contiene una fecha de sesión inválida.");
  }
  const candidateCounts = countRecordsByDate(next);
  const candidateDates = [...candidateCounts.keys()].sort();
  const changedCounts = [];
  for (const date of publishedDates) {
    const publishedCount = publishedCounts.get(date);
    const candidateCount = candidateCounts.get(date);
    if (candidateCount !== undefined && candidateCount !== publishedCount) {
      changedCounts.push({ date, publishedCount, candidateCount });
    }
  }
  const keyFor = ({ representative, date }) => JSON.stringify([representative, date]);
  const existingRecords = new Map(previous.map((record) => [keyFor(record), record]));
  let added = 0;
  let statusChanged = 0;
  const statusTransitions = new Map();
  const statusChangesByDate = new Map();
  let groupChanged = 0;

  for (const record of next) {
    const key = keyFor(record);
    const existing = existingRecords.get(key);
    if (!existing) {
      added += 1;
      continue;
    }

    if (existing.status !== record.status) {
      statusChanged += 1;
      const date = record.date;
      statusChangesByDate.set(date, (statusChangesByDate.get(date) ?? 0) + 1);
      const transitionKey = `${existing.status}:${record.status}`;
      const transition = statusTransitions.get(transitionKey);
      if (transition) {
        transition.count += 1;
      } else {
        statusTransitions.set(transitionKey, { from: existing.status, to: record.status, count: 1 });
      }
    }
    if (existing.party !== record.party || existing.department !== record.department) {
      groupChanged += 1;
    }
    existingRecords.delete(key);
  }

  return {
    added,
    removed: existingRecords.size,
    statusChanged,
    groupChanged,
    statusChangesByDate: [...statusChangesByDate]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([date, count]) => ({ date, count })),
    statusTransitions: [...statusTransitions.keys()].sort().map((key) => statusTransitions.get(key)),
    sessionCoverage: {
      publishedCount: publishedCounts.size,
      candidateCount: candidateCounts.size,
      addedDates: candidateDates.filter((date) => !publishedCounts.has(date)),
      missingDates: publishedDates.filter((date) => !candidateCounts.has(date)),
      changedCounts,
    },
  };
}

async function fetchAttendanceRows(fetchImpl) {
  const metadata = await fetchJson(
    fetchImpl,
    METADATA_URL,
    "La comprobación de metadatos",
  );
  validateAttendanceMetadata(metadata);
  return fetchJson(
    fetchImpl,
    RESOURCE_URL,
    "La descarga limitada",
  );
}

export async function importPlenaryAttendance({
  fetchImpl = fetch,
  clock = () => new Date(),
  manifestPath = "data/manifests/48i3-vuny.json",
  dataPath = "data/published-attendance.mjs",
  compare = false,
  allowMissingSessions = false,
  snapshotPath,
} = {}) {
  if (snapshotPath !== undefined && !compare) {
    throw new Error("Usa --compare para consultar un snapshot local.");
  }
  const checkedAt = clock().toISOString();
  let manifest;
  try {
    manifest = validateDataManifest(JSON.parse(await readFile(manifestPath, "utf8")));
  } catch {
    throw new Error("El manifiesto de asistencia no se pudo leer o no es válido.");
  }
  if (
    manifest.id !== SOURCE_ID ||
    manifest.source.apiUrl !== `https://www.datos.gov.co/resource/${SOURCE_ID}.json` ||
    manifest.rights.licenseId !== "CC_BY_SA_4_0" ||
    manifest.ingestion.status !== "completed"
  ) {
    throw new Error("La actualización requiere el manifiesto aprobado de asistencia.");
  }
  const { rows, snapshot } = snapshotPath === undefined
    ? { rows: await fetchAttendanceRows(fetchImpl) }
    : await readSnapshot(snapshotPath, { includeFingerprint: true });
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("La fuente no contiene filas utilizables.");
  }
  if (rows.length > MAX_ROWS) {
    throw new Error("La fuente supera el límite de ingestión local.");
  }

  const publication = normalizeAttendancePublication(rows, checkedAt);
  const dataUrl = pathToFileURL(path.resolve(dataPath));
  const { ino, mtimeNs } = await stat(dataUrl, { bigint: true });
  dataUrl.searchParams.set("version", `${ino}-${mtimeNs}`);
  const { publishedAttendance } = await import(dataUrl.href);
  if (publishedAttendance?.sourceId !== publication.sourceId || !Array.isArray(publishedAttendance.records)) {
    throw new Error("El archivo publicado no corresponde al conjunto de asistencia.");
  }
  const differences = compareAttendanceRecords(publishedAttendance.records, publication.records);
  if (compare) {
    return {
      sourceId: publication.sourceId,
      checkedAt,
      publishedCount: publishedAttendance.records.length,
      candidateCount: publication.records.length,
      ...(snapshot ? { snapshot } : {}),
      ...differences,
    };
  }

  if (!allowMissingSessions && differences.sessionCoverage.missingDates.length > 0) {
    throw new Error("Faltan sesiones publicadas en la fuente. Revisa el informe con --compare antes de actualizar.");
  }

  const moduleContents =
    `export const publishedAttendance = Object.freeze(${JSON.stringify(
      publication,
      null,
      2,
    )});\n`;

  const stagingDirectory = await mkdtemp(path.join(path.dirname(dataPath), ".attendance-"));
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
    importedCount: publication.records.length,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const compare = args[0] === "--compare";
  const hasLocalInput = args.length === 3 && args[1] === "--input" && Boolean(args[2]);
  const allowMissingSessions = args.length === 1 && args[0] === "--allow-missing-sessions";
  if (args.length > 0 && !allowMissingSessions && !(compare && (args.length === 1 || hasLocalInput))) {
    throw new Error("Uso: npm run data:import-attendance [-- --compare [--input <snapshot.json>] | -- --allow-missing-sessions]");
  }
  const result = await importPlenaryAttendance({ compare, allowMissingSessions, snapshotPath: hasLocalInput ? args[2] : undefined });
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

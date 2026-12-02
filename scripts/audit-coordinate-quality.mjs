import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { realpath, stat } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const API_URL = "https://www.datos.gov.co/resource/mv2e-prx5.json";
const OUT_OF_RANGE_WHERE =
  "latitud < -90 OR latitud > 90 OR longitud < -180 OR longitud > 180";
const MAX_SNAPSHOT_BYTES = 32 * 1024 * 1024;
const SNAPSHOT_TOO_LARGE = new Error("El snapshot supera el límite local de 32 MiB.");

function isEnvironmentFile(filePath) {
  return /^\.env(?:\..*)?$/i.test(path.basename(filePath));
}

function parseCoordinate(value) {
  if (value === null || value === undefined || value === "") {
    return { kind: "missing" };
  }
  if (typeof value !== "number" && typeof value !== "string") {
    return { kind: "malformed" };
  }
  if (typeof value === "string") {
    const normalized = value.trim();
    if (normalized.length === 0) {
      return { kind: "missing" };
    }
    if (!/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized)) {
      return { kind: "malformed" };
    }
    value = normalized;
  }

  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed)
    ? { kind: "value", value: parsed }
    : { kind: "malformed" };
}

export function countCoordinateQuality(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("El snapshot debe ser una lista JSON no vacía de registros.");
  }

  let missingCoordinateRows = 0;
  let malformedCoordinateRows = 0;
  let outOfRangeCoordinateRows = 0;

  for (const row of rows) {
    if (row === null || typeof row !== "object" || Array.isArray(row)) {
      throw new Error("El snapshot contiene un registro con formato inesperado.");
    }

    const latitude = parseCoordinate(row.latitud);
    const longitude = parseCoordinate(row.longitud);
    if (latitude.kind === "missing" || longitude.kind === "missing") {
      missingCoordinateRows += 1;
    } else if (latitude.kind === "malformed" || longitude.kind === "malformed") {
      malformedCoordinateRows += 1;
    } else if (
      latitude.value < -90 ||
      latitude.value > 90 ||
      longitude.value < -180 ||
      longitude.value > 180
    ) {
      outOfRangeCoordinateRows += 1;
    }
  }

  return {
    rowCount: rows.length,
    missingCoordinateRows,
    malformedCoordinateRows,
    outOfRangeCoordinateRows,
  };
}

async function readSnapshot(inputPath) {
  if (typeof inputPath !== "string" || inputPath.trim().length === 0) {
    throw new Error("Indica la ruta de un snapshot JSON local.");
  }

  let resolvedPath;
  try {
    resolvedPath = await realpath(inputPath);
  } catch {
    throw new Error("No se pudo resolver el snapshot local; revisa la ruta y los permisos.");
  }
  if (isEnvironmentFile(inputPath) || isEnvironmentFile(resolvedPath)) {
    throw new Error("Los archivos de entorno no se pueden procesar como snapshots.");
  }

  let fileInfo;
  try {
    fileInfo = await stat(resolvedPath);
  } catch {
    throw new Error("No se pudo inspeccionar el snapshot local; revisa la ruta y los permisos.");
  }
  if (!fileInfo.isFile()) {
    throw new Error("El snapshot debe ser un archivo local.");
  }
  if (fileInfo.size > MAX_SNAPSHOT_BYTES) {
    throw SNAPSHOT_TOO_LARGE;
  }

  const hash = createHash("sha256");
  const chunks = [];
  let byteLength = 0;
  try {
    for await (const chunk of createReadStream(resolvedPath)) {
      byteLength += chunk.length;
      if (byteLength > MAX_SNAPSHOT_BYTES) {
        throw SNAPSHOT_TOO_LARGE;
      }
      hash.update(chunk);
      chunks.push(chunk);
    }
  } catch (error) {
    if (error === SNAPSHOT_TOO_LARGE) {
      throw error;
    }
    throw new Error("No se pudo leer el snapshot local; revisa la ruta y los permisos.");
  }

  let rows;
  try {
    rows = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new Error("El snapshot local no contiene JSON válido.");
  }

  return {
    rows,
    snapshot: {
      algorithm: "sha256",
      byteLength,
      digest: hash.digest("hex"),
    },
  };
}

export async function auditCoordinateSnapshot(
  inputPath,
  { clock = () => new Date() } = {},
) {
  const { rows, snapshot } = await readSnapshot(inputPath);
  return {
    checkedAt: clock().toISOString(),
    snapshot,
    ...countCoordinateQuality(rows),
  };
}

export async function auditCoordinateQuality({
  fetchImpl = fetch,
  clock = () => new Date(),
} = {}) {
  const url = new URL(API_URL);
  url.search = new URLSearchParams({
    "$select": "count(*) as out_of_range_coordinates",
    "$where": OUT_OF_RANGE_WHERE,
  });

  const response = await fetchImpl(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) {
    throw new Error(`La auditoría de coordenadas falló (HTTP ${response.status}).`);
  }

  const result = await response.json();
  if (
    !Array.isArray(result) ||
    result.length !== 1 ||
    typeof result[0]?.out_of_range_coordinates !== "string" ||
    !/^\d+$/.test(result[0].out_of_range_coordinates)
  ) {
    throw new Error("La respuesta agregada de Datos.gov.co tiene un formato inesperado.");
  }

  const outOfRangeCoordinateCount = Number(result[0].out_of_range_coordinates);
  if (!Number.isSafeInteger(outOfRangeCoordinateCount)) {
    throw new Error("El conteo agregado de coordenadas no es un entero seguro.");
  }

  return {
    sourceId: "mv2e-prx5",
    checkedAt: clock().toISOString(),
    outOfRangeCoordinateCount,
  };
}

async function main() {
  if (
    process.argv.length === 4 &&
    process.argv[2] === "--input" &&
    process.argv[3]
  ) {
    const result = await auditCoordinateSnapshot(process.argv[3]);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return;
  }
  if (process.argv.length !== 2) {
    throw new Error(
      "Uso: npm run data:audit:coordinates [-- --input <snapshot-json-local>]",
    );
  }

  const result = await auditCoordinateQuality();
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

const isDirectRun =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  main().catch((error) => {
    console.error(
      error instanceof Error ? error.message : "No se pudo auditar la calidad de coordenadas.",
    );
    process.exitCode = 1;
  });
}

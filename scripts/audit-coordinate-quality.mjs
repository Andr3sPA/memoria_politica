import path from "node:path";
import { pathToFileURL } from "node:url";

const API_URL = "https://www.datos.gov.co/resource/mv2e-prx5.json";
const OUT_OF_RANGE_WHERE =
  "latitud < -90 OR latitud > 90 OR longitud < -180 OR longitud > 180";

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
  if (process.argv.length !== 2) {
    throw new Error("Uso: npm run data:audit:coordinates");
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

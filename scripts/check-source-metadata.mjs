import path from "node:path";
import { pathToFileURL } from "node:url";

const SOURCE_ID = "mv2e-prx5";
const API_URL = `https://www.datos.gov.co/api/views/${SOURCE_ID}.json`;
const EXPECTED_LICENSE_NAME =
  "Creative Commons Attribution | Share Alike 4.0 International";
const EXPECTED_PUBLISHER = "datos abiertos RNEC";

function requireRecord(value, field) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`La respuesta no contiene ${field} con formato válido.`);
  }
  return value;
}

export async function checkSourceMetadata({
  fetchImpl = fetch,
  clock = () => new Date(),
} = {}) {
  const response = await fetchImpl(API_URL, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) {
    throw new Error(`La comprobación de metadatos falló (HTTP ${response.status}).`);
  }

  let metadata;
  try {
    metadata = requireRecord(await response.json(), "los metadatos");
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("La respuesta")) {
      throw error;
    }
    throw new Error("La respuesta de metadatos no contiene JSON válido.");
  }

  const license = requireRecord(metadata.license, "license");
  const licenseName =
    typeof license.name === "string" && license.name.trim().length > 0
      ? license.name.trim()
      : null;
  if (licenseName !== EXPECTED_LICENSE_NAME) {
    throw new Error(
      "La licencia declarada en el catálogo cambió o no coincide con la revisión registrada.",
    );
  }

  const owner = requireRecord(metadata.owner, "owner");
  const publisher =
    typeof owner.displayName === "string" && owner.displayName.trim().length > 0
      ? owner.displayName.trim()
      : null;
  if (publisher !== EXPECTED_PUBLISHER) {
    throw new Error(
      "El publicador declarado en el catálogo cambió o no coincide con la revisión registrada.",
    );
  }

  if (!Array.isArray(metadata.grants)) {
    throw new Error("La respuesta no contiene grants con formato válido.");
  }
  const publicViewer = metadata.grants.some(
    (grant) =>
      requireRecord(grant, "grant").type === "viewer" &&
      Array.isArray(grant.flags) &&
      grant.flags.includes("public"),
  );
  if (!publicViewer) {
    throw new Error("El catálogo ya no declara acceso público de tipo viewer.");
  }

  return {
    sourceId: SOURCE_ID,
    checkedAt: clock().toISOString(),
    licenseName,
    publisher,
    publicViewer,
  };
}

async function main() {
  if (process.argv.length !== 2) {
    throw new Error("Uso: npm run data:check-source-metadata");
  }
  const result = await checkSourceMetadata();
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
        : "No se pudo comprobar los metadatos del catálogo.",
    );
    process.exitCode = 1;
  });
}

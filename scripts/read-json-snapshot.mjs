import { createHash } from "node:crypto";
import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";

export const MAX_SNAPSHOT_BYTES = 32 * 1024 * 1024;

function isEnvironmentFile(filePath) {
  return /^\.env(?:\..*)?$/i.test(path.basename(filePath));
}

export async function readSnapshot(inputPath, { includeFingerprint = false } = {}) {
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
    throw new Error("El snapshot supera el límite local de 32 MiB.");
  }

  let bytes;
  try {
    bytes = await readFile(resolvedPath);
  } catch {
    throw new Error("No se pudo leer el snapshot local; revisa la ruta y los permisos.");
  }
  if (bytes.length > MAX_SNAPSHOT_BYTES) {
    throw new Error("El snapshot supera el límite local de 32 MiB.");
  }

  let rows;
  try {
    rows = JSON.parse(bytes.toString("utf8"));
  } catch {
    throw new Error("El snapshot local no contiene JSON válido.");
  }
  return {
    rows,
    snapshot: includeFingerprint
      ? { algorithm: "sha256", byteLength: bytes.length, digest: createHash("sha256").update(bytes).digest("hex") }
      : undefined,
  };
}

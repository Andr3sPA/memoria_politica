import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { realpath } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

function isEnvironmentFile(filePath) {
  return /^\.env(?:\..*)?$/i.test(path.basename(filePath));
}

export async function fingerprintSourceSnapshot(inputPath) {
  if (typeof inputPath !== "string" || inputPath.trim().length === 0) {
    throw new Error("Indica la ruta de un archivo de snapshot local.");
  }

  let resolvedPath;
  try {
    resolvedPath = await realpath(inputPath);
  } catch {
    throw new Error("No se pudo resolver el archivo de snapshot; revisa la ruta y los permisos.");
  }

  if (isEnvironmentFile(inputPath) || isEnvironmentFile(resolvedPath)) {
    throw new Error("Los archivos de entorno no se pueden procesar como snapshots.");
  }

  const hash = createHash("sha256");
  let byteLength = 0;
  try {
    for await (const chunk of createReadStream(resolvedPath)) {
      hash.update(chunk);
      byteLength += chunk.length;
    }
  } catch {
    throw new Error("No se pudo leer el archivo de snapshot; revisa la ruta y los permisos.");
  }

  return {
    algorithm: "sha256",
    byteLength,
    digest: hash.digest("hex"),
  };
}

async function main() {
  const inputIndex = process.argv.indexOf("--input");
  const inputPath = inputIndex >= 0 ? process.argv[inputIndex + 1] : undefined;
  if (!inputPath || process.argv.length !== 4 || inputIndex !== 2) {
    throw new Error("Uso: npm run data:fingerprint -- --input <snapshot-local>");
  }

  const result = await fingerprintSourceSnapshot(inputPath);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

const isDirectRun =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  main().catch((error) => {
    console.error(
      error instanceof Error ? error.message : "No se pudo calcular la huella del snapshot.",
    );
    process.exitCode = 1;
  });
}

import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { validateDataManifest } from "./data-provenance.mjs";
import { fingerprintSourceSnapshot } from "./source-snapshot-fingerprint.mjs";

export async function verifySnapshotAgainstManifest(inputPath, manifestValue) {
  const manifest = validateDataManifest(manifestValue);
  if (!manifest.snapshot) {
    throw new Error("El manifiesto no contiene metadatos snapshot registrados.");
  }

  const fingerprint = await fingerprintSourceSnapshot(inputPath);
  if (
    fingerprint.digest !== manifest.snapshot.digest ||
    fingerprint.byteLength !== manifest.snapshot.byteLength
  ) {
    throw new Error(
      "El snapshot no coincide con el digest o tamaño registrados en el manifiesto.",
    );
  }

  return {
    manifestId: manifest.id,
    verified: true,
    snapshot: {
      algorithm: fingerprint.algorithm,
      digest: fingerprint.digest,
      byteLength: fingerprint.byteLength,
      observedAt: manifest.snapshot.observedAt,
    },
  };
}

async function main() {
  const inputIndex = process.argv.indexOf("--input");
  const manifestIndex = process.argv.indexOf("--manifest");
  if (
    inputIndex < 0 ||
    manifestIndex < 0 ||
    inputIndex === manifestIndex ||
    process.argv.length !== 6
  ) {
    throw new Error(
      "Uso: npm run data:verify-snapshot -- --input <snapshot-local> --manifest <manifiesto.json>",
    );
  }

  let manifestValue;
  try {
    manifestValue = JSON.parse(
      await readFile(process.argv[manifestIndex + 1], "utf8"),
    );
  } catch {
    throw new Error("No se pudo leer el manifiesto JSON; revisa la ruta y el formato.");
  }

  const result = await verifySnapshotAgainstManifest(
    process.argv[inputIndex + 1],
    manifestValue,
  );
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
        : "No se pudo verificar el snapshot contra el manifiesto.",
    );
    process.exitCode = 1;
  });
}

import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { validateDataManifest } from "./data-provenance.mjs";

const MAX_SNAPSHOT_BYTES = 32 * 1024 * 1024;

function isEnvironmentFile(filePath) {
  return /^\.env(?:\..*)?$/i.test(path.basename(filePath));
}

function requireFieldList(value, field) {
  if (!Array.isArray(value) || value.length === 0 || value.length > 200) {
    throw new Error(`${field} debe ser una lista no vacía de hasta 200 campos.`);
  }
  const fields = new Set();
  for (const [index, item] of value.entries()) {
    if (
      typeof item !== "string" ||
      item.trim().length === 0 ||
      item.length > 80 ||
      !/^[A-Za-z0-9_.-]+$/.test(item)
    ) {
      throw new Error(
        `${field}[${index}] debe ser un nombre de campo simple de hasta 80 caracteres.`,
      );
    }
    if (fields.has(item)) {
      throw new Error(`${field} contiene campos duplicados.`);
    }
    fields.add(item);
  }
  return fields;
}

export function checkSourceSchema(rows, rawManifest) {
  const manifest = validateDataManifest(rawManifest);
  const sourceFields = rawManifest.sourceFields;
  if (
    sourceFields === null ||
    typeof sourceFields !== "object" ||
    Array.isArray(sourceFields)
  ) {
    throw new Error("El manifiesto no declara sourceFields con una lista revisada.");
  }

  const allowed = requireFieldList(sourceFields.allowed, "sourceFields.allowed");
  const required = requireFieldList(
    sourceFields.required,
    "sourceFields.required",
  );
  for (const field of required) {
    if (!allowed.has(field)) {
      throw new Error("sourceFields.required debe contener solo campos permitidos.");
    }
  }

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("El snapshot debe ser una lista JSON no vacía.");
  }

  const observedFields = new Set();
  let missingRequiredFieldCount = 0;
  let unknownFieldCount = 0;
  for (const row of rows) {
    if (row === null || typeof row !== "object" || Array.isArray(row)) {
      throw new Error("El snapshot contiene un registro con formato inesperado.");
    }
    const keys = Object.keys(row);
    for (const key of keys) {
      observedFields.add(key);
      if (!allowed.has(key)) {
        unknownFieldCount += 1;
      }
    }
    for (const field of required) {
      if (!Object.prototype.hasOwnProperty.call(row, field)) {
        missingRequiredFieldCount += 1;
      }
    }
  }

  if (unknownFieldCount > 0) {
    throw new Error(
      "El snapshot contiene campos no declarados en sourceFields.allowed.",
    );
  }
  if (missingRequiredFieldCount > 0) {
    throw new Error(
      "El snapshot omite campos declarados como requeridos por el manifiesto.",
    );
  }

  return {
    manifestId: manifest.id,
    recordCount: rows.length,
    observedFieldCount: observedFields.size,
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
    throw new Error("El snapshot supera el límite local de 32 MiB.");
  }

  let rows;
  try {
    rows = JSON.parse(await readFile(resolvedPath, "utf8"));
  } catch {
    throw new Error("El snapshot local no contiene JSON válido.");
  }
  return rows;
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
      "Uso: npm run data:check-source-schema -- --input <snapshot.json> --manifest <manifiesto.json>",
    );
  }

  let manifest;
  try {
    manifest = JSON.parse(
      await readFile(process.argv[manifestIndex + 1], "utf8"),
    );
  } catch {
    throw new Error("No se pudo leer el manifiesto JSON; revisa la ruta y el formato.");
  }
  const rows = await readSnapshot(process.argv[inputIndex + 1]);
  const result = checkSourceSchema(rows, manifest);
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
        : "No se pudo comprobar el esquema del snapshot.",
    );
    process.exitCode = 1;
  });
}

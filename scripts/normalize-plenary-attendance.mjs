import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DATE_FIELD_PATTERN =
  /(?:^|[^0-9])(\d{2})[_-]+(\d{2})[_-]+(\d{4})(?:[^0-9]|$)/;

function normalizeText(value) {
  if (typeof value !== "string") {
    return "";
  }
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase();
}

function parseSessionDate(fieldName) {
  const match = DATE_FIELD_PATTERN.exec(fieldName);
  if (!match) {
    return undefined;
  }
  const [, day, month, year] = match;
  const date = `${year}-${month}-${day}`;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    return undefined;
  }
  return date;
}

export function classifyAttendanceStatus(rawStatus) {
  const status = normalizeText(rawStatus);
  if (!status) {
    return "no_reportado";
  }
  if (/\bNO\s+ASISTIO\b/.test(status)) {
    return "no_asistio";
  }
  if (status.includes("ASISTIO")) {
    return "asistio";
  }
  if (
    status.includes("NO ASISTENCIA") ||
    status.includes("COMUNICADO") ||
    status.includes("FALTA")
  ) {
    return "no_asistio";
  }
  if (
    status.includes("INCAPACIDAD") ||
    status.includes("MEDICA") ||
    status.includes("FUERZA MAYOR") ||
    status.includes("RESOLUCION")
  ) {
    return "excusa";
  }
  return "no_reportado";
}

export function normalizePlenaryAttendance(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("El snapshot debe ser una lista JSON no vacía.");
  }

  const normalized = [];
  const seen = new Set();
  let sessionColumns = 0;

  for (const row of rows) {
    if (row === null || typeof row !== "object" || Array.isArray(row)) {
      throw new Error("El snapshot contiene un registro con formato inesperado.");
    }
    const representative =
      typeof row.sesion === "string" ? row.sesion.trim() : "";
    const party =
      typeof row.partido_politico === "string"
        ? row.partido_politico.trim()
        : "";
    const department =
      typeof row.departamento === "string" ? row.departamento.trim() : "";
    if (!representative || !party || !department) {
      throw new Error(
        "Cada registro debe incluir representante, partido y departamento.",
      );
    }

    for (const [fieldName, rawStatus] of Object.entries(row)) {
      if (
        fieldName === "sesion" ||
        fieldName === "partido_politico" ||
        fieldName === "departamento"
      ) {
        continue;
      }
      const date = parseSessionDate(fieldName);
      if (!date) {
        continue;
      }
      sessionColumns += 1;
      const status = classifyAttendanceStatus(rawStatus);
      const key = `${representative}\u0000${date}`;
      if (!seen.has(key)) {
        seen.add(key);
        normalized.push({
          representative,
          party,
          department,
          date,
          status,
        });
      }
    }
  }

  if (sessionColumns === 0) {
    throw new Error("El snapshot no contiene columnas de sesión con fechas válidas.");
  }

  return {
    normalizedCount: normalized.length,
    records: normalized,
  };
}

async function main() {
  const inputIndex = process.argv.indexOf("--input");
  if (inputIndex < 0 || process.argv.length !== 4 || inputIndex !== 2) {
    throw new Error(
      "Uso: npm run data:normalize-attendance -- --input <snapshot.json>",
    );
  }

  let rows;
  try {
    rows = JSON.parse(await readFile(process.argv[inputIndex + 1], "utf8"));
  } catch {
    throw new Error("No se pudo leer el snapshot JSON; revisa la ruta y el formato.");
  }

  const result = normalizePlenaryAttendance(rows);
  process.stdout.write(
    `${JSON.stringify({ normalizedCount: result.normalizedCount }, null, 2)}\n`,
  );
}

const isDirectRun =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  main().catch((error) => {
    console.error(
      error instanceof Error
        ? error.message
        : "No se pudo normalizar la asistencia.",
    );
    process.exitCode = 1;
  });
}

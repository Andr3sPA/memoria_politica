import { validateDataManifest } from "./data-provenance.mjs";
import { validatePoliticalRecord } from "./political-record.mjs";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const SLUG_PATTERN = /^[a-z0-9][a-z0-9._-]*$/;
export const DEFAULT_QUERY_LIMIT = 20;
const MAX_LIMIT = 50;
export const MAX_QUERY_OFFSET = 10_000;

function requireArray(value, field) {
  if (!Array.isArray(value)) {
    throw new Error(`${field} debe ser una lista.`);
  }
  return value;
}

function normalizeText(value, field, maxLength) {
  if (value === undefined) {
    return "";
  }
  if (typeof value !== "string" || value.length > maxLength) {
    throw new Error(`${field} debe ser texto de hasta ${maxLength} caracteres.`);
  }
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function validateDate(value, field) {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) {
    throw new Error(`${field} debe usar el formato YYYY-MM-DD.`);
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error(`${field} contiene una fecha no válida.`);
  }
  return value;
}

function validateBoundedInteger(value, field, fallback, minimum, maximum) {
  const result = value === undefined ? fallback : value;
  if (!Number.isInteger(result) || result < minimum || result > maximum) {
    throw new Error(`${field} debe ser un entero entre ${minimum} y ${maximum}.`);
  }
  return result;
}

export function queryPoliticalRecords(recordsValue, manifestsValue, filters = {}) {
  const records = requireArray(recordsValue, "records");
  const manifests = requireArray(manifestsValue, "manifests");
  if (filters === null || typeof filters !== "object" || Array.isArray(filters)) {
    throw new Error("filters debe ser un objeto.");
  }
  const allowedFilters = new Set(["q", "type", "fromDate", "throughDate", "limit", "offset"]);
  const unsupportedFilters = Object.keys(filters).filter((key) => !allowedFilters.has(key));
  if (unsupportedFilters.length > 0) {
    throw new Error(`Filtros no admitidos: ${unsupportedFilters.join(", ")}.`);
  }

  const manifestsById = new Map();
  for (const manifestValue of manifests) {
    const manifest = validateDataManifest(manifestValue);
    if (manifestsById.has(manifest.id)) {
      throw new Error(`El manifiesto ${manifest.id} está duplicado.`);
    }
    manifestsById.set(manifest.id, manifest);
  }

  const search = normalizeText(filters.q, "q", 120);
  const type = filters.type === undefined
    ? ""
    : normalizeText(filters.type, "type", 60);
  if (type && !SLUG_PATTERN.test(type)) {
    throw new Error("type solo puede contener letras minúsculas, números, punto, guion y guion bajo.");
  }

  const fromDate = validateDate(filters.fromDate, "fromDate");
  const throughDate = validateDate(filters.throughDate, "throughDate");
  if (fromDate && throughDate && fromDate > throughDate) {
    throw new Error("fromDate no puede ser posterior a throughDate.");
  }

  const limit = validateBoundedInteger(
    filters.limit,
    "limit",
    DEFAULT_QUERY_LIMIT,
    1,
    MAX_LIMIT,
  );
  const offset = validateBoundedInteger(filters.offset, "offset", 0, 0, MAX_QUERY_OFFSET);

  const recordIds = new Set();
  const sourceRecordKeys = new Set();
  const validatedRecords = records.map((record) => {
    if (
      record === null ||
      typeof record !== "object" ||
      Array.isArray(record) ||
      record.source === null ||
      typeof record.source !== "object" ||
      Array.isArray(record.source) ||
      typeof record.source.manifestId !== "string"
    ) {
      throw new Error("Cada registro debe incluir source.manifestId.");
    }

    const manifest = manifestsById.get(record.source.manifestId);
    if (!manifest) {
      throw new Error(`No se encontró el manifiesto ${record.source.manifestId}.`);
    }
    if (manifest.ingestion.status !== "completed" || !manifest.ingestion.imported) {
      throw new Error(
        `La consulta solo admite registros de manifiestos completed e imported; ${manifest.id} no cumple esa condición.`,
      );
    }
    const validatedRecord = validatePoliticalRecord(record, manifest);
    if (recordIds.has(validatedRecord.id)) {
      throw new Error(`El identificador normalizado ${validatedRecord.id} aparece más de una vez.`);
    }
    recordIds.add(validatedRecord.id);

    const sourceRecordKey = `${validatedRecord.source.manifestId}\0${validatedRecord.source.recordId}`;
    if (sourceRecordKeys.has(sourceRecordKey)) {
      throw new Error(
        `El registro de origen ${validatedRecord.source.recordId} aparece más de una vez.`,
      );
    }
    sourceRecordKeys.add(sourceRecordKey);
    return validatedRecord;
  });

  const matchingRecords = validatedRecords
    .filter((record) => {
      if (type && record.type !== type) {
        return false;
      }
      if (fromDate && record.date < fromDate) {
        return false;
      }
      if (throughDate && record.date > throughDate) {
        return false;
      }
      if (search) {
        const searchableText = normalizeText(`${record.title} ${record.type}`, "record", 261);
        const terms = search.split(/\s+/).filter(Boolean);
        if (!terms.every((term) => searchableText.includes(term))) {
          return false;
        }
      }
      return true;
    })
    .sort((left, right) => {
      const byDate = right.date.localeCompare(left.date);
      if (byDate !== 0) {
        return byDate;
      }
      const byId = left.id.localeCompare(right.id);
      if (byId !== 0) {
        return byId;
      }
      const byManifest = left.source.manifestId.localeCompare(right.source.manifestId);
      return byManifest !== 0
        ? byManifest
        : left.source.recordId.localeCompare(right.source.recordId);
    });

  return {
    total: matchingRecords.length,
    limit,
    offset,
    items: matchingRecords.slice(offset, offset + limit),
  };
}

export function findPoliticalRecordById(recordsValue, manifestsValue, recordId) {
  if (
    typeof recordId !== "string" ||
    !SLUG_PATTERN.test(recordId) ||
    recordId.length > 80
  ) {
    throw new Error("recordId debe ser un identificador válido.");
  }

  for (let offset = 0; offset <= MAX_QUERY_OFFSET; offset += 50) {
    const page = queryPoliticalRecords(recordsValue, manifestsValue, {
      limit: 50,
      offset,
    });
    const match = page.items.find((record) => record.id === recordId);
    if (match) {
      return match;
    }
    if (offset + page.limit >= page.total) {
      return undefined;
    }
  }
  return undefined;
}

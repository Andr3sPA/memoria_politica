const attendanceDateFormatter = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "long",
  timeZone: "UTC",
});

/** @param {string} date */
export function formatAttendanceDate(date) {
  return attendanceDateFormatter.format(new Date(date));
}

export function isAttendanceDate(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

export function slugifyRepresentative(value) {
  if (typeof value !== "string") {
    return "";
  }
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

/**
 * @param {ReadonlyArray<{representative: string, date: string}>} records
 */
export function validateAttendanceDetailRoutes(records) {
  const routes = new Set();
  for (const { representative, date } of records) {
    const slug = slugifyRepresentative(representative);
    if (!slug || !isAttendanceDate(date)) {
      throw new Error("Un registro de asistencia no tiene una ruta de detalle válida.");
    }

    const route = `${slug}/${date}`;
    if (routes.has(route)) {
      throw new Error("Dos registros de asistencia comparten la misma ruta de detalle.");
    }
    routes.add(route);
  }
}

export function findAttendanceRecord(records, representativeSlug, date) {
  if (!Array.isArray(records)) {
    throw new Error("records debe ser una lista.");
  }
  if (
    typeof representativeSlug !== "string" ||
    representativeSlug.length === 0 ||
    representativeSlug.length > 120 ||
    !/^[a-z0-9][a-z0-9-]*$/.test(representativeSlug)
  ) {
    throw new Error("El identificador del representante no es válido.");
  }
  if (!isAttendanceDate(date)) {
    throw new Error("La fecha debe ser válida y usar el formato YYYY-MM-DD.");
  }

  return (
    records.find(
      (record) =>
        record?.date === date &&
        slugifyRepresentative(record.representative) === representativeSlug,
    ) || undefined
  );
}

export const attendanceStatusLabels = Object.freeze({
  asistio: "Asistió",
  no_asistio: "No asistió",
  excusa: "Excusa",
  no_reportado: "No reportado",
});

/**
 * @param {ReadonlyArray<{date: string, status: string}>} records
 */
export function summarizeAttendanceByDate(records) {
  const sessions = new Map();

  for (const { date, status } of records) {
    if (!Object.hasOwn(attendanceStatusLabels, status)) {
      throw new Error("El conjunto publicado contiene un estado de asistencia desconocido.");
    }

    let session = sessions.get(date);
    if (!session) {
      session = {
        date,
        total: 0,
        counts: { asistio: 0, no_asistio: 0, excusa: 0, no_reportado: 0 },
      };
      sessions.set(date, session);
    }
    session.total += 1;
    session.counts[status] += 1;
  }

  return Array.from(sessions.values()).sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * @template {{ representative: string, department: string, date: string }} Record
 * @param {ReadonlyArray<Record>} records
 * @param {Record} current
 */
export function findRelatedAttendanceRecords(records, current) {
  return records
    .filter(({ representative, department, date }) =>
      representative === current.representative &&
      department === current.department &&
      date !== current.date,
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** @param {string} status */
export function getAttendanceStatusLabel(status) {
  return Object.hasOwn(attendanceStatusLabels, status)
    ? attendanceStatusLabels[/** @type {keyof typeof attendanceStatusLabels} */ (status)]
    : status.replaceAll("_", " ");
}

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

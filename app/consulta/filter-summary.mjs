export function summarizeRecordFilters({
  q = "",
  type = "",
  fromDate = "",
  throughDate = "",
  page = 1,
} = {}) {
  const parts = [];
  if (q) {
    parts.push(`búsqueda "${q}"`);
  }
  if (type) {
    parts.push(`tipo "${type}"`);
  }
  if (fromDate) {
    parts.push(`desde ${fromDate}`);
  }
  if (throughDate) {
    parts.push(`hasta ${throughDate}`);
  }
  if (page > 1) {
    parts.push(`página ${page}`);
  }

  return {
    hasActiveFilters: parts.length > 0,
    text:
      parts.length > 0
        ? `Filtros activos: ${parts.join(" · ")}.`
        : "Sin filtros activos.",
  };
}

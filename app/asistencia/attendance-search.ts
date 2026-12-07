import { publishedAttendance } from "@/data/published-attendance.mjs";
import { attendanceStatusLabels, formatAttendanceDate, isAttendanceDate } from "./attendance-utils.mjs";

export type AttendanceSearchParams = {
  q?: string | string[];
  status?: string | string[];
  date?: string | string[];
  from?: string | string[];
  to?: string | string[];
  department?: string | string[];
  party?: string | string[];
  page?: string | string[];
  sort?: string | string[];
};

function getSingleValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const validStatuses = Object.keys(attendanceStatusLabels);

export const departments = new Set(
  publishedAttendance.records.map(({ department }) => department),
);
const compareLabels = new Intl.Collator("es-CO").compare;
export const departmentOptions = [...departments].sort(compareLabels);
export const parties = new Set(publishedAttendance.records.map(({ party }) => party));
export const partyOptions = [...parties].sort(compareLabels);

const searchableAttendance = publishedAttendance.records.map((record) => ({
  record,
  searchable: normalize(`${record.representative} ${record.party} ${record.department}`),
}));

const attendanceByDate = new Map<string, typeof searchableAttendance>();
for (const entry of searchableAttendance) {
  const { date } = entry.record;
  const group = attendanceByDate.get(date);
  if (group) {
    group.push(entry);
  } else {
    attendanceByDate.set(date, [entry]);
  }
}

export const publishedDates = new Set(attendanceByDate.keys());
export const dateOptions = [...publishedDates].sort().reverse().map((value) => ({
  value,
  label: formatAttendanceDate(value),
}));

const newestAttendance = [...searchableAttendance].sort((a, b) =>
  b.record.date.localeCompare(a.record.date),
);

export function searchAttendance(params: AttendanceSearchParams) {
  const rawQuery = getSingleValue(params.q).trim();
  const query = rawQuery.slice(0, 120);
  const status = getSingleValue(params.status);
  const date = getSingleValue(params.date).trim();
  const from = getSingleValue(params.from).trim();
  const to = getSingleValue(params.to).trim();
  const department = getSingleValue(params.department);
  const party = getSingleValue(params.party);
  const sort = getSingleValue(params.sort);
  const pageValue = getSingleValue(params.page);
  const requestedPage = pageValue === "" ? 1 : Number(pageValue);
  const repeatedParameter = [
    params.q, params.status, params.date, params.from, params.to,
    params.department, params.party, params.page, params.sort,
  ].some(Array.isArray);

  const validDate = date !== "" && isAttendanceDate(date);
  let filterError: string | undefined;
  if (repeatedParameter) {
    filterError = "Usa un solo valor para cada filtro.";
  } else if (rawQuery.length > 120) {
    filterError = "La búsqueda admite hasta 120 caracteres.";
  } else if (status && !validStatuses.includes(status)) {
    filterError = "El estado seleccionado no está disponible.";
  } else if (department && !departments.has(department)) {
    filterError = "El departamento o circunscripción seleccionado no está disponible.";
  } else if (party && !parties.has(party)) {
    filterError = "El partido seleccionado no está disponible.";
  } else if (sort && sort !== "reciente") {
    filterError = "El orden seleccionado no está disponible.";
  } else if (date && !validDate) {
    filterError = "Ingresa una fecha válida en el formato AAAA-MM-DD.";
  } else if ((from && !isAttendanceDate(from)) || (to && !isAttendanceDate(to))) {
    filterError = "Ingresa fechas válidas para el intervalo.";
  } else if (from && to && from > to) {
    filterError = "La fecha inicial no puede ser posterior a la fecha final.";
  } else if (
    !Number.isSafeInteger(requestedPage) ||
    (pageValue !== "" && !/^[1-9]\d*$/.test(pageValue))
  ) {
    filterError = "Ingresa un número de página válido.";
  }

  const normalizedQuery = normalize(query);
  const terms = normalizedQuery ? normalizedQuery.split(/\s+/) : [];
  // Records from the same date keep publication order in either sort mode.
  const candidates = date
    ? attendanceByDate.get(date) ?? []
    : sort === "reciente" ? newestAttendance : searchableAttendance;
  const records = filterError
    ? []
    : candidates.filter(({ record, searchable }) =>
        (!status || record.status === status) &&
        (!from || record.date >= from) &&
        (!to || record.date <= to) &&
        (!department || record.department === department) &&
        (!party || record.party === party) &&
        terms.every((term) => searchable.includes(term)),
      );
  return { query, status, date, from, to, department, party, sort, pageValue, requestedPage, validDate, filterError, records };
}

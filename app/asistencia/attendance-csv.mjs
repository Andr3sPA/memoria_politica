function csvCell(value) {
  // Spreadsheet programs can treat cells starting with these characters as formulas.
  const text = /^[\t\r\n]|^\s*[=+@-]/u.test(value) ? `'${value}` : value;
  return `"${text.replaceAll('"', '""')}"`;
}

/**
 * @param {ReadonlyArray<{representative: string, party: string, department: string, date: string, status: string}>} records
 */
export function formatAttendanceCsv(records) {
  const header = "representante,partido,departamento,fecha,estado";
  const lines = records.map(({ representative, party, department, date, status }) =>
    [representative, party, department, date, status].map(csvCell).join(","),
  );
  return `\uFEFF${[header, ...lines].join("\r\n")}\r\n`;
}

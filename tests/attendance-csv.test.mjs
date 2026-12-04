import assert from "node:assert/strict";
import test from "node:test";
import { formatAttendanceCsv } from "../app/asistencia/attendance-csv.mjs";

test("formats only published columns and escapes spreadsheet cells in UTF-8 CSV", () => {
  const csv = formatAttendanceCsv([{
    representative: 'Gómez, "María"',
    party: "  = fórmula",
    department: "Línea\nnueva",
    date: "2026-07-20",
    status: "asistio",
    other: "excluded",
  }]);

  assert.equal(
    csv,
    '\uFEFFrepresentante,partido,departamento,fecha,estado\r\n' +
    '"Gómez, ""María""","\'  = fórmula","Línea\nnueva","2026-07-20","asistio"\r\n',
  );
});

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { attendanceStatusLabels, isAttendanceDate } from "../app/asistencia/attendance-utils.mjs";
import { publishedAttendance } from "../data/published-attendance.mjs";
import { validateDataManifest } from "../scripts/data-provenance.mjs";

test("published attendance provenance matches its approved manifest", async () => {
  const manifestFile = new URL("../data/manifests/48i3-vuny.json", import.meta.url);
  const manifest = validateDataManifest(JSON.parse(await readFile(manifestFile, "utf8")));

  assert.equal(publishedAttendance.sourceId, manifest.id);
  assert.deepEqual(publishedAttendance.rights, {
    licenseId: manifest.rights.licenseId,
    licenseUrl: manifest.rights.licenseUrl,
  });
  assert.deepEqual(manifest.ingestion, { imported: true, status: "completed" });
  assert.equal(new Date(publishedAttendance.checkedAt).toISOString(), publishedAttendance.checkedAt);
});

test("published attendance contains only the approved fields and categories", () => {
  const fields = ["date", "department", "party", "representative", "status"];
  assert.ok(publishedAttendance.records.length > 0, "La publicación de asistencia está vacía.");

  for (const [index, record] of publishedAttendance.records.entries()) {
    const row = `Fila publicada ${index + 1}`;
    assert.ok(
      Object.keys(record).sort().join(",") === fields.join(","),
      `${row}: los campos no coinciden con los aprobados.`,
    );
    assert.ok(isAttendanceDate(record.date), `${row}: fecha inválida.`);
    assert.ok(
      typeof record.status === "string" && Object.hasOwn(attendanceStatusLabels, record.status),
      `${row}: estado inválido.`,
    );
    for (const field of ["department", "party", "representative"]) {
      assert.ok(
        typeof record[field] === "string" && record[field].trim().length > 0,
        `${row}: ${field} debe contener texto.`,
      );
    }
  }
});

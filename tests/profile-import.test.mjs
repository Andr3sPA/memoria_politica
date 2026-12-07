import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { publishedProfiles } from "../data/published-profiles.mjs";
import {
  buildProfileResourceUrl,
  buildRepresentativeProfilePublication,
  validateProfileMetadata,
} from "../scripts/import-representative-profiles.mjs";
import { validateDataManifest } from "../scripts/data-provenance.mjs";

function createMetadata() {
  return {
    name: "REPRESENTANTES PERIODO 2026 - 2027",
    rowsUpdatedAt: 1794431668,
    owner: { displayName: "Cámara de Representantes" },
    license: {
      name: "Creative Commons Attribution | Share Alike 4.0 International",
    },
    grants: [{ type: "viewer", flags: ["public"] }],
    columns: [
      { fieldName: "_", name: "NOMBRES", dataTypeName: "text" },
      {
        fieldName: "partido_o_movimiento",
        name: "PARTIDO O MOVIMIENTO",
        dataTypeName: "text",
      },
      {
        fieldName: "apelidos_y_nombre",
        name: "CIRCUNSCRIPCIÓN",
        dataTypeName: "text",
      },
    ],
  };
}

function createRow(name, party, constituency) {
  return {
    _: name,
    partido_o_movimiento: party,
    apelidos_y_nombre: constituency,
  };
}

test("confirms the exact public schema labels and text types", () => {
  assert.doesNotThrow(() => validateProfileMetadata(createMetadata()));

  const incorrectLabel = createMetadata();
  incorrectLabel.columns[1].name = "CORREO";
  assert.throws(
    () => validateProfileMetadata(incorrectLabel),
    /no confirma el campo público PARTIDO O MOVIMIENTO/,
  );
});

test("queries only the three verified non-contact source fields", () => {
  const url = new URL(buildProfileResourceUrl());
  const selectedFields = url.searchParams.get("$select").split(",");

  assert.deepEqual(selectedFields, [
    "_",
    "partido_o_movimiento",
    "apelidos_y_nombre",
  ]);
  assert.equal(url.searchParams.get("$limit"), "1001");
  assert.doesNotMatch(selectedFields.join(" "), /correo|email|tel[eé]fono|phone|oficina|extensi[oó]n/i);
});

test("deduplicates only exact source rows and keeps the normalized allowlist", () => {
  const metadata = createMetadata();
  const rows = [
    createRow("Persona Ejemplo", "Movimiento Ejemplo", "NARIÑO"),
    createRow("Persona Ejemplo", "Movimiento Ejemplo", "NARIÑO"),
    createRow("Otra Persona", "Partido Ejemplo", "BOGOTÁ D.C."),
  ];
  const publication = buildRepresentativeProfilePublication(
    rows,
    metadata,
    "2026-12-07T12:00:00.000Z",
  );

  assert.equal(publication.sourceRowCount, 3);
  assert.equal(publication.sourceUpdatedAt, "2026-11-11");
  assert.equal(publication.duplicateRowsRemoved, 1);
  assert.equal(publication.records.length, 2);
  assert.ok(
    publication.records.every(
      (record) =>
        Object.keys(record).sort().join(",") ===
        ["constituency", "id", "name", "party"].sort().join(","),
    ),
  );
});

test("rejects conflicting duplicate names and unexpected source fields", () => {
  const metadata = createMetadata();
  assert.throws(
    () =>
      buildRepresentativeProfilePublication(
        [
          createRow("Persona Ejemplo", "Partido A", "NARIÑO"),
          createRow("Persona Ejemplo", "Partido B", "NARIÑO"),
        ],
        metadata,
        "2026-12-07T12:00:00.000Z",
      ),
    /mismo nombre con valores de perfil distintos/,
  );

  assert.throws(
    () =>
      buildRepresentativeProfilePublication(
        [{ ...createRow("Persona Ejemplo", "Partido A", "NARIÑO"), contactField: "not allowed" }],
        metadata,
        "2026-12-07T12:00:00.000Z",
      ),
    /fuera de la allowlist/,
  );
});

test("published profiles have approved attribution and only minimized values", async () => {
  const manifest = validateDataManifest(
    JSON.parse(await readFile("data/manifests/5pt5-nxdp.json", "utf8")),
  );
  const page = await readFile("app/perfiles/page.tsx", "utf8");

  assert.equal(publishedProfiles.sourceId, manifest.id);
  assert.deepEqual(publishedProfiles.rights, {
    licenseId: manifest.rights.licenseId,
    licenseUrl: manifest.rights.licenseUrl,
  });
  assert.equal(manifest.rights.status, "verified");
  assert.equal(manifest.verification.qualityStatus, "approved");
  assert.equal(manifest.privacy.status, "approved");
  assert.deepEqual(manifest.ingestion, { imported: true, status: "completed" });
  assert.equal(publishedProfiles.records.length, 181);
  assert.equal(publishedProfiles.sourceRowCount, 362);
  assert.equal(publishedProfiles.sourceUpdatedAt, "2026-11-11");
  assert.equal(publishedProfiles.duplicateRowsRemoved, 181);
  assert.equal(new Set(publishedProfiles.records.map(({ id }) => id)).size, 181);
  assert.ok(
    publishedProfiles.records.every(
      (record) =>
        Object.keys(record).sort().join(",") === "constituency,id,name,party" &&
        Object.values(record).every(
          (value) => typeof value === "string" && value.trim().length > 0,
        ),
    ),
  );
  assert.equal(
    publishedProfiles.records.filter(({ party }) => /Art\.|Ley|Est\./i.test(party)).length,
    1,
  );
  assert.match(page, /Cámara de Representantes/);
  assert.match(page, /CC BY-SA 4\.0/);
  assert.match(page, /duplicados exactos/);
  assert.match(page, /no se\s+consultaron ni publicaron campos de contacto/i);
});

export const sourceCatalog = [
  {
    id: "asistencia",
    searchableText: [
      "48i3-vuny Cámara de Representantes ASISTENCIA HONORABLES REPRESENTANTES SESIONES PLENARIAS",
      "Datos.gov.co JSON CSV registros publicados licencia Creative Commons Atribución CompartirIgual CC BY-SA 4.0",
    ].join(" "),
  },
  {
    id: "representantes",
    searchableText: [
      "5pt5-nxdp Cámara de Representantes REPRESENTANTES PERIODO 2026 2027",
      "Datos.gov.co perfiles públicos nombres partido movimiento circunscripción",
      "datos estáticos minimizados duplicados exactos eliminados, campos de contacto excluidos",
      "licencia declarada Creative Commons Atribución CompartirIgual CC BY-SA 4.0",
    ].join(" "),
  },
  {
    id: "senadores",
    searchableText: [
      "Directorio de Senadores de la República",
      "Senado de la República",
      "senadores partidos periodos comisiones y datos de perfil",
      "Datos.gov.co JSON",
      "licencia declarada Creative Commons Atribución CompartirIgual CC BY-SA 4.0",
      "privacidad y calidad pendientes, perfiles no importados",
    ].join(" "),
  },
  {
    id: "divipole",
    searchableText: [
      "Divipole Elecciones Territoritoriales 2023 con georreferenciación",
      "Registraduría Nacional del Estado Civil",
      "puestos e instalaciones de votación, departamentos, municipios, direcciones y coordenadas",
      "Datos.gov.co JSON",
      "licencia declarada Creative Commons Atribución CompartirIgual CC BY-SA 4.0",
      "revisión pendiente de calidad y privacidad, filas no importadas",
    ].join(" "),
  },
  {
    id: "registraduria",
    searchableText: [
      "Registraduría Nacional del Estado Civil",
      "visor histórico de resultados electorales",
      "resultados electorales, archivos CSV y ZIP",
      "derechos de autor, términos de reutilización pendientes de revisión",
      "sin datos importados ni redistribuidos",
    ].join(" "),
  },
];

function normalizeSearchText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function searchSources(query) {
  const terms = normalizeSearchText(query).trim().split(/\s+/).filter(Boolean);

  if (terms.length === 0) {
    return sourceCatalog;
  }

  return sourceCatalog.filter((source) => {
    const searchableText = normalizeSearchText(source.searchableText);
    return terms.every((term) => searchableText.includes(term));
  });
}

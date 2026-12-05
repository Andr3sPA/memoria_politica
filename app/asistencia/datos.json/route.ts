import source from "@/data/manifests/48i3-vuny.json";
import { publishedAttendance } from "@/data/published-attendance.mjs";

export function GET() {
  return Response.json(
    {
      source: {
        id: source.id,
        title: source.source.title,
        publisher: source.source.publisher,
        catalogUrl: source.source.catalogUrl,
      },
      license: publishedAttendance.rights,
      checkedAt: publishedAttendance.checkedAt,
      records: publishedAttendance.records.map(({ representative, party, department, date, status }) => ({
        representative,
        party,
        department,
        date,
        status,
      })),
    },
    {
      headers: {
        "Content-Disposition": `attachment; filename="asistencia-${source.id}.json"`,
        Link: `<${source.source.catalogUrl}>; rel="via", <${source.rights.licenseUrl}>; rel="license"`,
      },
    },
  );
}

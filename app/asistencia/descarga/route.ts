import source from "@/data/manifests/48i3-vuny.json";
import { publishedAttendance } from "@/data/published-attendance.mjs";
import { formatAttendanceCsv } from "../attendance-csv.mjs";

export function GET() {
  return new Response(formatAttendanceCsv(publishedAttendance.records), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="asistencia-${source.id}.csv"`,
      Link: `<${source.source.catalogUrl}>; rel="via", <${source.rights.licenseUrl}>; rel="license"`,
    },
  });
}

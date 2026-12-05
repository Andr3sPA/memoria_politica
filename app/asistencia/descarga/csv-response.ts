import source from "@/data/manifests/48i3-vuny.json";
import { formatAttendanceCsv } from "../attendance-csv.mjs";

export function attendanceCsvResponse(
  records: Parameters<typeof formatAttendanceCsv>[0],
  filenameSuffix?: string,
) {
  const filename = filenameSuffix ? `asistencia-${source.id}-${filenameSuffix}.csv` : `asistencia-${source.id}.csv`;
  return new Response(formatAttendanceCsv(records), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      Link: `<${source.source.catalogUrl}>; rel="via", <${source.rights.licenseUrl}>; rel="license"`,
    },
  });
}

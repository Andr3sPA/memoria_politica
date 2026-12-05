import { searchAttendance } from "../../attendance-search";
import { attendanceCsvResponse } from "../csv-response";

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const params = Object.fromEntries(
    [...new Set(searchParams.keys())].map((key) => {
      const values = searchParams.getAll(key);
      return [key, values.length === 1 ? values[0] : values];
    }),
  );

  // The download includes every match, regardless of the list page.
  delete params.page;
  const { records, filterError } = searchAttendance(params);
  if (filterError) {
    return Response.json({ error: filterError }, { status: 400 });
  }

  return attendanceCsvResponse(records.map(({ record }) => record), "filtrada");
}

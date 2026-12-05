import { publishedAttendance } from "@/data/published-attendance.mjs";
import { attendanceCsvResponse } from "./csv-response";

export function GET() {
  return attendanceCsvResponse(publishedAttendance.records);
}

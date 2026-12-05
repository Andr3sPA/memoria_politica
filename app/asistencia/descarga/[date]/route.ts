import { publishedAttendance } from "@/data/published-attendance.mjs";
import { attendanceCsvResponse } from "../csv-response";

const recordsByDate = new Map<string, typeof publishedAttendance.records>();

for (const record of publishedAttendance.records) {
  const records = recordsByDate.get(record.date);
  if (records) {
    records.push(record);
  } else {
    recordsByDate.set(record.date, [record]);
  }
}

export function generateStaticParams() {
  const dates = Array.from(recordsByDate.keys(), (date) => ({ date }));
  return dates.length > 0 ? dates : [{ date: "sin-sesiones" }];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ date: string }> },
) {
  const { date } = await params;
  const records = recordsByDate.get(date);
  if (!records) {
    return new Response("No hay una sesión publicada para esa fecha.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return attendanceCsvResponse(records, date);
}

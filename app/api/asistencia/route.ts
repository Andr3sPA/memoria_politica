import { listAttendanceRecords } from "@/app/db/attendance.mjs";

export async function GET(request: Request) {
  const rawLimit = new URL(request.url).searchParams.get("limit");
  const limit = rawLimit === null ? 50 : Number(rawLimit);

  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    return Response.json({ status: "invalid_limit" }, { status: 400 });
  }

  try {
    const result = await listAttendanceRecords(limit);
    if (result.status === "not_configured") {
      return Response.json({ status: "database_not_configured" }, { status: 503 });
    }
    if (result.status === "invalid_limit") {
      return Response.json({ status: "invalid_limit" }, { status: 400 });
    }

    return Response.json({ status: "ok", records: result.records });
  } catch {
    console.error("Neon attendance query failed.");
    return Response.json({ status: "database_unavailable" }, { status: 503 });
  }
}

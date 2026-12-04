import {
  ATTENDANCE_QUERY_TIMEOUT_MS,
  listAttendanceRecords,
  MAX_ATTENDANCE_LIMIT,
} from "@/app/db/attendance.mjs";

export async function GET(request: Request) {
  const { search, searchParams } = new URL(request.url);
  const limits = searchParams.getAll("limit");
  const limit = limits.length === 0 ? 50 : Number(limits[0]);

  if (
    limits.length > 1 ||
    (limits.length === 1 && String(limit) !== limits[0]) ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > MAX_ATTENDANCE_LIMIT
  ) {
    return Response.json({ status: "invalid_limit" }, { status: 400 });
  }

  try {
    const signal = AbortSignal.any([
      request.signal,
      AbortSignal.timeout(ATTENDANCE_QUERY_TIMEOUT_MS),
    ]);
    const result = await listAttendanceRecords(limit, process.env, signal);
    if (result.status === "not_configured") {
      return Response.json({ status: "database_not_configured" }, { status: 503 });
    }
    if (result.status === "invalid_limit") {
      return Response.json({ status: "invalid_limit" }, { status: 400 });
    }

    const cacheable = search === "" || search === `?limit=${limit}`;
    return Response.json(
      { status: "ok", records: result.records },
      cacheable
        ? { headers: { "Vercel-CDN-Cache-Control": "public, s-maxage=300, stale-while-revalidate=60" } }
        : undefined,
    );
  } catch {
    console.error("Neon attendance query failed.");
    return Response.json({ status: "database_unavailable" }, { status: 503 });
  }
}

import { ATTENDANCE_QUERY_TIMEOUT_MS, listAttendanceRecords } from "../app/db/attendance.mjs";
import { loadDatabaseUrl } from "./database-environment.mjs";

let status;
try {
  const result = await listAttendanceRecords(
    1,
    { DATABASE_URL: loadDatabaseUrl() ?? undefined },
    AbortSignal.timeout(ATTENDANCE_QUERY_TIMEOUT_MS),
  );
  if (result.status === "ok") {
    status = result.records.length > 0 ? "ready" : "empty";
  } else {
    status = result.status;
  }
} catch (error) {
  status = error?.code === "42P01" ? "migration_required" : "database_unavailable";
}

process.stdout.write(`${JSON.stringify({ status })}\n`);
if (status !== "ready" && status !== "empty") {
  process.exitCode = 1;
}

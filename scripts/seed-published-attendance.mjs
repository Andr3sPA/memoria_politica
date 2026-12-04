import { neon } from "@neondatabase/serverless";
import { publishedAttendance } from "../data/published-attendance.mjs";
import { loadDatabaseUrl } from "./database-environment.mjs";

const databaseUrl = loadDatabaseUrl();
if (!databaseUrl) {
  throw new Error("DATABASE_URL no está configurada.");
}

const records = JSON.stringify(
  publishedAttendance.records.map(
    ({ representative, party, department, date, status }) => ({
      representative,
      party,
      department,
      session_date: date,
      status,
      source_id: publishedAttendance.sourceId,
    }),
  ),
);
const sql = neon(databaseUrl);
const [{ inserted_count: insertedCount }] = await sql`
  WITH inserted AS (
    INSERT INTO public.attendance_records (
      representative, party, department, session_date, status, source_id
    )
    SELECT representative, party, department, session_date, status, source_id
    FROM jsonb_to_recordset(${records}::jsonb) AS published(
      representative text,
      party text,
      department text,
      session_date date,
      status text,
      source_id text
    )
    ON CONFLICT (representative, session_date) DO NOTHING
    RETURNING 1
  )
  SELECT count(*)::integer AS inserted_count FROM inserted
`;

process.stdout.write(
  `${JSON.stringify({
    insertedCount,
    skippedCount: publishedAttendance.records.length - insertedCount,
  })}\n`,
);

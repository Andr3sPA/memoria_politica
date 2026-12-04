BEGIN;

CREATE INDEX IF NOT EXISTS attendance_records_session_date_representative_idx
  ON public.attendance_records (session_date DESC, representative ASC);

-- The composite index also supports scans by session_date alone.
DROP INDEX IF EXISTS public.attendance_records_session_date_idx;

COMMIT;

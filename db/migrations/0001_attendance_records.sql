CREATE TABLE IF NOT EXISTS public.attendance_records (
  representative text NOT NULL,
  party text NOT NULL,
  department text NOT NULL,
  session_date date NOT NULL,
  status text NOT NULL CHECK (
    status IN ('asistio', 'no_asistio', 'excusa', 'no_reportado')
  ),
  source_id text NOT NULL,
  PRIMARY KEY (representative, session_date)
);

CREATE INDEX IF NOT EXISTS attendance_records_session_date_idx
  ON public.attendance_records (session_date DESC);

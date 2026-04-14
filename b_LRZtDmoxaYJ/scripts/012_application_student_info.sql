-- Store applicant name and email directly in the application row.
-- This avoids cross-user RLS issues when employers view applications:
-- employers can read job_applications for their own postings (existing policy),
-- so student info is immediately available without querying profiles.
ALTER TABLE public.job_applications
  ADD COLUMN IF NOT EXISTS student_name  TEXT,
  ADD COLUMN IF NOT EXISTS student_email TEXT;

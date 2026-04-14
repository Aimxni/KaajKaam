-- Add cover letter file URL to job applications
ALTER TABLE public.job_applications
  ADD COLUMN IF NOT EXISTS cover_letter_url TEXT;

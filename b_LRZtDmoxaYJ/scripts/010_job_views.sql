-- Add views counter to job_postings
ALTER TABLE public.job_postings
  ADD COLUMN IF NOT EXISTS views INTEGER NOT NULL DEFAULT 0;

-- Atomic increment function (avoids race conditions)
CREATE OR REPLACE FUNCTION increment_job_views(job_id UUID)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
AS $$
  UPDATE public.job_postings
  SET views = views + 1
  WHERE id = job_id;
$$;

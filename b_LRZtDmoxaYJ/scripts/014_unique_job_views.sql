-- ──────────────────────────────────────────────────────────────────────────
-- 014 — Deduplicate job views (one view per student per posting)
-- Run this in your Supabase SQL Editor
-- ──────────────────────────────────────────────────────────────────────────

-- 1. Log table — one row per (job, viewer) pair
CREATE TABLE IF NOT EXISTS public.job_view_log (
  job_id    UUID NOT NULL REFERENCES public.job_postings(id) ON DELETE CASCADE,
  viewer_id UUID NOT NULL REFERENCES public.profiles(id)    ON DELETE CASCADE,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (job_id, viewer_id)   -- unique constraint baked in
);

ALTER TABLE public.job_view_log ENABLE ROW LEVEL SECURITY;

-- Students can insert their own view records
CREATE POLICY "student_log_view"
  ON public.job_view_log FOR INSERT
  WITH CHECK (viewer_id = auth.uid());

-- Employers can read view logs for their own postings (optional, not required for counting)
CREATE POLICY "employer_read_view_log"
  ON public.job_view_log FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.job_postings
      WHERE id = job_id AND employer_id = auth.uid()
    )
  );

-- 2. Replace the increment function with one that handles deduplication
--    (upsert into log; only increment views when the row is newly inserted)
CREATE OR REPLACE FUNCTION increment_job_views_unique(p_job_id UUID, p_viewer_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Try to record this view
  INSERT INTO public.job_view_log (job_id, viewer_id)
  VALUES (p_job_id, p_viewer_id)
  ON CONFLICT (job_id, viewer_id) DO NOTHING;

  -- Only bump the counter when a new row was inserted (xact_rows = 1)
  IF FOUND THEN
    UPDATE public.job_postings
    SET views = views + 1
    WHERE id = p_job_id;
  END IF;
END;
$$;

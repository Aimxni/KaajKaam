-- Saved jobs table — students can bookmark/save job postings
CREATE TABLE IF NOT EXISTS public.saved_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES public.job_postings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, job_id)
);

-- Enable Row Level Security
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;

-- Students can manage their own saved jobs
CREATE POLICY "Students manage own saved jobs" ON public.saved_jobs
  FOR ALL USING (student_id = auth.uid());

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_saved_jobs_student ON public.saved_jobs(student_id);
CREATE INDEX IF NOT EXISTS idx_saved_jobs_job ON public.saved_jobs(job_id);

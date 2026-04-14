-- Job applications table
CREATE TABLE IF NOT EXISTS public.job_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.job_postings(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  resume_url TEXT,
  cover_letter TEXT,
  start_date DATE,
  duration TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'reviewed', 'shortlisted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  -- A student can only apply once per posting
  UNIQUE (job_id, student_id)
);

ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

-- Students can create and view their own applications
CREATE POLICY "Students manage own applications" ON public.job_applications
  FOR ALL USING (student_id = auth.uid());

-- Employers can read applications for their own job postings
CREATE POLICY "Employers read applications for own jobs" ON public.job_applications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.job_postings
      WHERE id = job_id AND employer_id = auth.uid()
    )
  );

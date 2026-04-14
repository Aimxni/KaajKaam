-- Create job postings table
CREATE TABLE IF NOT EXISTS public.job_postings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Full-time', 'Part-time', 'Remote', 'Hybrid')),
  description TEXT NOT NULL,
  requirements TEXT,
  stipend TEXT,
  deadline DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'closed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.job_postings ENABLE ROW LEVEL SECURITY;

-- Employers can do everything on their own postings
CREATE POLICY "Employers manage own postings" ON public.job_postings
  FOR ALL USING (employer_id = auth.uid());

-- All authenticated users can read active postings
CREATE POLICY "Authenticated users can read active postings" ON public.job_postings
  FOR SELECT TO authenticated USING (status = 'active');

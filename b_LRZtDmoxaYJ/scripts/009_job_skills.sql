-- Add required_skills as a text array to job_postings
-- Used internally by employers + platform to filter/match applicants
ALTER TABLE public.job_postings
  ADD COLUMN IF NOT EXISTS required_skills TEXT[] DEFAULT '{}';

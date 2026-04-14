-- Add student profile fields to profiles table
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS university TEXT,
  ADD COLUMN IF NOT EXISTS year_of_study INT CHECK (year_of_study BETWEEN 1 AND 8),
  ADD COLUMN IF NOT EXISTS major TEXT,
  ADD COLUMN IF NOT EXISTS study_start_date DATE,
  ADD COLUMN IF NOT EXISTS graduation_date DATE;

-- Add company profile fields to profiles table
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS company_description TEXT,
  ADD COLUMN IF NOT EXISTS company_industry TEXT,
  ADD COLUMN IF NOT EXISTS company_size TEXT CHECK (company_size IN ('1-10', '11-50', '51-200', '201-500', '501-1000', '1000+')),
  ADD COLUMN IF NOT EXISTS company_location TEXT,
  ADD COLUMN IF NOT EXISTS company_founded_year INT CHECK (company_founded_year BETWEEN 1800 AND 2100),
  ADD COLUMN IF NOT EXISTS company_website TEXT;

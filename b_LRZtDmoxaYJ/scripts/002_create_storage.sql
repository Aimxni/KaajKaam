-- Create storage bucket for resumes (run this in Supabase SQL editor)
INSERT INTO storage.buckets (id, name, public)
VALUES ('resumes', 'resumes', false)
ON CONFLICT (id) DO NOTHING;

-- Allow students to upload their own resume
CREATE POLICY "Students can upload own resume" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'resumes'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow students to update/replace their own resume
CREATE POLICY "Students can update own resume" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'resumes'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow students to read their own resume
CREATE POLICY "Students can read own resume" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'resumes'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow students to delete their own resume
CREATE POLICY "Students can delete own resume" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'resumes'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow employers to view resumes (needed when reviewing applications)
CREATE POLICY "Employers can view resumes" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'resumes'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'employer'
    )
  );

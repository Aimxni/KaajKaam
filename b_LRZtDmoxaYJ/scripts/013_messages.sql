-- ──────────────────────────────────────────────────────────────────────────
-- 013 — Interview messaging system
-- Run this in your Supabase SQL Editor
-- ──────────────────────────────────────────────────────────────────────────

-- 1. Add application_id to notifications so the student can open the conversation from a notification
ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS application_id UUID REFERENCES public.job_applications(id) ON DELETE SET NULL;

-- 2. Conversation messages table (one thread per application)
CREATE TABLE IF NOT EXISTS public.application_messages (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID        NOT NULL REFERENCES public.job_applications(id) ON DELETE CASCADE,
  sender_id      UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  sender_role    TEXT        NOT NULL CHECK (sender_role IN ('employer', 'student')),
  sender_name    TEXT,
  content        TEXT        NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.application_messages ENABLE ROW LEVEL SECURITY;

-- Student: read messages for their own applications
CREATE POLICY "student_read_own_messages"
  ON public.application_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.job_applications
      WHERE id = application_id AND student_id = auth.uid()
    )
  );

-- Employer: read messages for applications on their job postings
CREATE POLICY "employer_read_job_messages"
  ON public.application_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.job_applications ja
      JOIN  public.job_postings jp ON jp.id = ja.job_id
      WHERE ja.id = application_id AND jp.employer_id = auth.uid()
    )
  );

-- Student: send a message on their own applications
CREATE POLICY "student_send_messages"
  ON public.application_messages FOR INSERT
  WITH CHECK (
    sender_role = 'student'
    AND sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.job_applications
      WHERE id = application_id AND student_id = auth.uid()
    )
  );

-- Employer: send a message on their job postings
CREATE POLICY "employer_send_messages"
  ON public.application_messages FOR INSERT
  WITH CHECK (
    sender_role = 'employer'
    AND sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.job_applications ja
      JOIN  public.job_postings jp ON jp.id = ja.job_id
      WHERE ja.id = application_id AND jp.employer_id = auth.uid()
    )
  );

-- Server-side inserts (the status route uses service role or the employer's session):
-- no additional policy needed beyond the above for status route.

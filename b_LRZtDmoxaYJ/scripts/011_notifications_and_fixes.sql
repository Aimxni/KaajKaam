-- ── 1. Let employers read profiles of students who applied to their jobs ──────
CREATE POLICY "students_visible_to_employers" ON public.profiles
  FOR SELECT USING (
    role = 'student'
    AND EXISTS (
      SELECT 1
      FROM public.job_applications ja
      JOIN public.job_postings jp ON jp.id = ja.job_id
      WHERE ja.student_id = profiles.id
        AND jp.employer_id = auth.uid()
    )
  );

-- ── 2. Let employers update status on applications for their jobs ──────────────
CREATE POLICY "employers_update_applications" ON public.job_applications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.job_postings
      WHERE id = job_id AND employer_id = auth.uid()
    )
  );

-- ── 3. Add 'waitlisted' to the application status enum ───────────────────────
ALTER TABLE public.job_applications
  DROP CONSTRAINT IF EXISTS job_applications_status_check;

ALTER TABLE public.job_applications
  ADD CONSTRAINT job_applications_status_check
  CHECK (status IN ('pending', 'reviewed', 'shortlisted', 'rejected', 'waitlisted'));

-- ── 4. Notifications table ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.notifications (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title       TEXT        NOT NULL,
  message     TEXT        NOT NULL,
  type        TEXT        NOT NULL DEFAULT 'info'
                CHECK (type IN ('info', 'success', 'warning', 'error')),
  read        BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Students/users can read, mark-read, and delete their own notifications
CREATE POLICY "users_select_own_notifications" ON public.notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "users_update_own_notifications" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "users_delete_own_notifications" ON public.notifications
  FOR DELETE USING (user_id = auth.uid());

-- Any authenticated user (employer) can insert a notification for any user_id.
-- Business-logic validation (employer owns the job) is enforced in the API route.
CREATE POLICY "authenticated_insert_notifications" ON public.notifications
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

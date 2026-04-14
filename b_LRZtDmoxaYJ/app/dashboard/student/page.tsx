import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getLang, translations } from "@/lib/lang";
import { Button } from "@/components/ui/button";
import { ResumeUpload } from "@/components/resume-upload";
import { StudentProfile } from "@/components/student-profile";
import { ApplyJob } from "@/components/apply-job";
import { ViewJob } from "@/components/view-job";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { NotificationsPanel } from "@/components/notifications-panel";
import { StudentApplicationsList } from "@/components/student-applications-list";
import { SaveJobButton } from "@/components/save-job-button";
import { SavedJobsPanel } from "@/components/saved-jobs-panel";
import { JobSearchAndListings } from "@/components/job-search-and-listings";
import { calculateMLATSScore } from "@/lib/ml-scoring";
import {
  Briefcase,
  Search,
  BookmarkIcon,
  MapPin,
  Clock,
  Building2,
  LogOut,
  Sparkles,
  ChevronRight,
  LayoutDashboard,
  FileText,
  Send,
  CheckCircle2,
  PauseCircle,
  XCircle,
  Activity,
  Flame,
} from "lucide-react";

/* ─── Palette — Evening Night / Visions of Grandeur blues ─── */
const C = {
  lav1: "#b5dff5", // pale cyan
  lav2: "#bfcef5", // periwinkle
  lav3: "#a8c4ee", // steel blue
  lav4: "#cce4f8", // powder blue
  lav5: "#b8eaf8", // pale aqua
};

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export default async function StudentDashboard() {
  const supabase = await createClient();
  const lang = await getLang();
  const T = translations[lang];

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?role=student");

  const fullName = user.user_metadata?.full_name || "Student";

  let { data: profile } = await supabase
    .from("profiles")
    .select(
      "resume_url, university, year_of_study, major, study_start_date, graduation_date",
    )
    .eq("id", user.id)
    .single();

  if (!profile) {
    await supabase.from("profiles").insert({
      id: user.id,
      email: user.email,
      full_name: user.user_metadata?.full_name ?? null,
      role: "student",
    });
    profile = {
      resume_url: null,
      university: null,
      year_of_study: null,
      major: null,
      study_start_date: null,
      graduation_date: null,
    };
  }

  // Auto-close expired postings
  await supabase
    .from("job_postings")
    .update({ status: "closed" })
    .eq("status", "active")
    .lt("deadline", new Date().toISOString())
    .not("deadline", "is", null);

  const { data: jobPostingsRaw } = await supabase
    .from("job_postings")
    .select(
      "id, title, company_name, location, type, stipend, deadline, description, requirements, required_skills, created_at",
    )
    .eq("status", "active")
    .order("created_at", { ascending: false });

  let jobPostings: any[] = jobPostingsRaw ?? [];

  // Determine whether scores are ready or still being computed in the background
  let scoresComputing = false;

  if (profile?.resume_url) {
    const { data: scoresBlob } = await supabase.storage.from("resumes").download(`${user.id}/job_scores.json`);
    if (scoresBlob) {
      const cachedScores: Record<string, number> = JSON.parse(await scoresBlob.text());

      // For any jobs posted after the last resume upload, fall back to computing on demand
      const { data: resumeTextBlob } = await supabase.storage.from("resumes").download(`${user.id}/resume_text.txt`);
      const resumeText = resumeTextBlob ? await resumeTextBlob.text() : "";

      jobPostings = jobPostings
        .map(job => {
          const mlScore = cachedScores[job.id] !== undefined
            ? cachedScores[job.id]
            : (resumeText.trim() ? calculateMLATSScore(resumeText, job.required_skills ?? []).score : 0);
          return { ...job, mlScore };
        })
        .filter(job => job.mlScore >= 60)
        .sort((a, b) => b.mlScore - a.mlScore);
    } else {
      // Resume uploaded but scores not ready yet — show empty list while background job runs
      scoresComputing = true;
      jobPostings = [];
    }
  } else {
    jobPostings = jobPostings.slice(0, 5);
  }

  const { data: applicationsRaw } = await supabase
    .from("job_applications")
    .select("id, job_id, status, created_at, job_postings(title, company_name)")
    .eq("student_id", user.id)
    .order("created_at", { ascending: false });

  const applications = (applicationsRaw ?? []).map((a) => ({
    id: a.id,
    job_id: a.job_id,
    status: a.status,
    created_at: a.created_at,
    job_title: (a.job_postings as any)?.title ?? "Unknown Position",
    company_name: (a.job_postings as any)?.company_name ?? "Unknown Company",
  }));

  const appliedJobIds = new Set(applications.map((a) => a.job_id));
  const applicationCount = appliedJobIds.size;

  // Fetch saved jobs for this student
  const { data: savedJobsData } = await supabase
    .from("saved_jobs")
    .select("job_id")
    .eq("student_id", user.id);
  const savedJobIds = new Set((savedJobsData ?? []).map((s: any) => s.job_id));
  const savedJobCount = savedJobIds.size;

  const interviewCount = applications.filter(
    (a) => a.status === "shortlisted",
  ).length;

  const { data: notificationsData } = await supabase
    .from("notifications")
    .select("id, title, message, type, read, created_at, application_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  const notifications = notificationsData ?? [];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const locale = lang === "bn" ? "bn-BD" : "en-GB";

  // Application status breakdown
  const statusCounts = applications.reduce<Record<string, number>>((acc, a) => {
    acc[a.status] = (acc[a.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="page-bg min-h-screen relative">
      {/* ── Background accent glows ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-20 right-0 w-[700px] h-[500px] rounded-full blur-[160px] opacity-20"
          style={{ background: "#003a80" }}
        />
        <div
          className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-[130px] opacity-15"
          style={{ background: "#0090cc" }}
        />
      </div>

      {/* ════════════════════════════════════
          HEADER
      ════════════════════════════════════ */}
      <header className="sticky top-0 z-40 px-4 pt-3 pb-2">
        <div className="max-w-7xl mx-auto rounded-2xl px-5 h-14 flex items-center justify-between backdrop-blur-xl bg-white/15 dark:bg-black/25 border border-white/20 dark:border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 cursor-pointer">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center shadow-md"
              style={{
                background: C.lav2,
                boxShadow: `0 4px 14px ${C.lav2}40`,
              }}
            >
              <Briefcase className="w-4 h-4 text-black" />
            </div>
            <span
              className="text-sm font-bold tracking-tight hidden sm:block"
              style={{
                fontFamily:
                  "var(--font-inter-tight, 'Inter Tight', sans-serif)",
              }}
            >
              {T.brandName}
            </span>
          </Link>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/dashboard/student"
              className="px-3 py-1.5 text-sm text-black/100 dark:text-white hover:text-black dark:hover:text-white rounded-lg hover:bg-white/4 transition-colors bg-white/5 dark:bg-white/10"
            >
              {T.dashboard}
            </Link>
            <Link
              href="/dashboard/student/search"
              className="px-3 py-1.5 text-sm text-black/100 dark:text-white hover:text-black dark:hover:text-white rounded-lg hover:bg-white/4 transition-colors"
            >
              {T.findInternships}
            </Link>
            <Link
              href="/dashboard/student/applications"
              className="px-3 py-1.5 text-sm text-black/100 dark:text-white hover:text-black dark:hover:text-white rounded-lg hover:bg-white/4 transition-colors"
            >
              {T.myApplications}
            </Link>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1.5">
            <LanguageToggle current={lang} variant="adaptive" />
            <ThemeToggle variant="adaptive" />
            <NotificationsPanel
              notifications={notifications}
              unreadCount={unreadCount}
              currentUserId={user.id}
            />
            <form action={signOut}>
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="px-3 py-1.5 text-sm text-black/80 dark:text-white hover:text-black dark:hover:text-white rounded-lg hover:bg-white/4 transition-colors"
              >
                <LogOut className="w-4 h-4 mr-1.5" />
                <span className="hidden sm:inline">{T.signOut}</span>
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* ════════════════════════════════════
          MAIN
      ════════════════════════════════════ */}
      <main className="max-w-7xl mx-auto px-4 py-10 relative z-10">
        {/* ── Welcome ── */}
        <div className="mb-10">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-white mb-3">
            Student Dashboard
          </p>
          <h1
            className="mb-2"
            style={{
              fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)",
              fontWeight: 900,
              fontSize: "clamp(36px, 5vw, 64px)",
              letterSpacing: "-0.035em",
              lineHeight: 0.95,
            }}
          >
            {T.welcomeBack},{" "}
            <span style={{ color: C.lav2 }}>{fullName.split(" ")[0]}.</span>
          </h1>
          <p className="text-white/70 text-sm mt-3">{T.studentSubtitle}</p>
        </div>

        {/* ── Main grid ── */}
        <div className="grid lg:grid-cols-3 gap-5">
          {/* ════════════════════════════════════
              LEFT COLUMN
          ════════════════════════════════════ */}
          <div className="space-y-4">
                {/* ── Stat cards (DP lavender palette) ── */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Applications */}
                  <div className="stat-card-lav" style={{ background: C.lav1 }}>
                    <div className="w-8 h-8 rounded-lg bg-black/10 flex items-center justify-center mb-3">
                      <Send className="w-4 h-4 text-black/60" />
                    </div>
                    <div className="text-black font-black mb-0.5" style={{ fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)", fontSize: "clamp(22px, 3vw, 30px)", letterSpacing: "-0.04em", lineHeight: 1 }}>
                      {applicationCount}
                    </div>
                    <div className="text-black/50 text-[11px] font-medium leading-tight">{T.applications}</div>
                  </div>

                  {/* Saved Jobs — interactive panel */}
                  <SavedJobsPanel savedCount={savedJobCount} />

                  {/* Interviews */}
                  <div className="stat-card-lav" style={{ background: C.lav2 }}>
                    <div className="w-8 h-8 rounded-lg bg-black/10 flex items-center justify-center mb-3">
                      <LayoutDashboard className="w-4 h-4 text-black/60" />
                    </div>
                    <div className="text-black font-black mb-0.5" style={{ fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)", fontSize: "clamp(22px, 3vw, 30px)", letterSpacing: "-0.04em", lineHeight: 1 }}>
                      {interviewCount}
                    </div>
                    <div className="text-black/50 text-[11px] font-medium leading-tight">{T.interviews}</div>
                  </div>

                  {/* Profile Views */}
                  <div className="stat-card-lav" style={{ background: C.lav5 }}>
                    <div className="w-8 h-8 rounded-lg bg-black/10 flex items-center justify-center mb-3">
                      <FileText className="w-4 h-4 text-black/60" />
                    </div>
                    <div className="text-black font-black mb-0.5" style={{ fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)", fontSize: "clamp(22px, 3vw, 30px)", letterSpacing: "-0.04em", lineHeight: 1 }}>
                      0
                    </div>
                    <div className="text-black/50 text-[11px] font-medium leading-tight">{T.profileViews}</div>
                  </div>
                </div>

                {/* ── Quick Actions ── */}
                <div className="glass-card p-4">
                  <h2 className="text-[11px] font-semibold text-muted-foreground dark:text-white/70 uppercase tracking-wider mb-3">
                    {T.quickActions}
                  </h2>
                  <div className="space-y-1">
                    <ResumeUpload
                      userId={user.id}
                      currentResumeUrl={profile?.resume_url ?? null}
                      lang={lang}
                    />
                    <StudentProfile
                      userId={user.id}
                      fullName={fullName}
                      lang={lang}
                      profile={{
                        university: profile?.university ?? null,
                        year_of_study: profile?.year_of_study ?? null,
                        major: profile?.major ?? null,
                        study_start_date: profile?.study_start_date ?? null,
                        graduation_date: profile?.graduation_date ?? null,
                      }}
                    />
                    <button className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/4 dark:hover:bg-white/4 transition-colors w-full text-left cursor-pointer">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: `${C.lav3}25` }}
                      >
                        <BookmarkIcon
                          className="w-4 h-4"
                          style={{ color: C.lav2 }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-medium text-foreground">
                          {T.savedJobs}
                        </span>
                        <p className="text-xs text-muted-foreground truncate">
                          {T.viewSavedInternships}
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* ── My Applications ── */}
                {applications.length > 0 && (
                  <div className="glass-card p-4">
                    <h2 className="text-[11px] font-semibold text-muted-foreground dark:text-white/70 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5" />
                      My Applications
                    </h2>
                    <StudentApplicationsList
                      applications={applications}
                      currentUserId={user.id}
                    />
                  </div>
                )}

                {/* ── Application Tracker ── */}
                {applications.length > 0 && (
                  <div className="glass-card p-4">
                    <h2 className="text-[11px] font-semibold text-black/75 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5" />
                      Application Tracker
                    </h2>

                    <div className="space-y-2.5 mb-4">
                      {[
                        { key: "pending", label: "Under Review", icon: Clock, bg: C.lav2 },
                        { key: "shortlisted", label: "Interview Invited", icon: CheckCircle2, bg: C.lav1 },
                        { key: "reviewed", label: "Reviewed", icon: FileText, bg: C.lav5 },
                        { key: "rejected", label: "Not Selected", icon: XCircle, bg: C.lav3 },
                        { key: "waitlisted", label: "Waitlisted", icon: PauseCircle, bg: C.lav4 },
                      ]
                        .filter(({ key }) => (statusCounts[key] ?? 0) > 0)
                        .map(({ key, label, icon: Icon, bg }) => (
                          <div key={key} className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs text-black/80 dark:text-white">
                              <Icon className="tracker-icon w-3.5 h-3.5" style={{ color: bg }} />
                              {label}
                            </div>
                            <span
                              className="text-[11px] font-bold px-2.5 py-0.5 rounded-full text-[#001840] dark:text-white"
                              style={{ background: `${bg}35` }}
                            >
                              {statusCounts[key]}
                            </span>
                          </div>
                        ))}
                    </div>

                    {interviewCount > 0 && (
                      <div>
                        <div className="text-[10px] text-black/80 dark:text-white mb-1.5 font-medium">
                          Interview rate
                        </div>
                        <div className="h-2 rounded-full overflow-hidden bg-white/5">
                          <div
                            className="h-full rounded-full transition-all tracker-bar"
                            style={{ width: `${Math.round((interviewCount / applications.length) * 100)}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between mt-1.5">
                          <span className="text-[10px] text-black/65 dark:text-white/70">
                            {interviewCount} of {applications.length} apps
                          </span>
                          <span className="text-[10px] font-bold text-[#001840] dark:text-white">
                            {Math.round((interviewCount / applications.length) * 100)}%
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
          </div>

          {/* ════════════════════════════════════
              RIGHT COLUMN — Search + Job Listings
          ════════════════════════════════════ */}
          <div className="lg:col-span-2">
            <JobSearchAndListings
              hideFilters={true}
              jobPostings={jobPostings}
              applicationCount={applicationCount}
              interviewCount={interviewCount}
              appliedJobIds={Array.from(appliedJobIds)}
              savedJobIds={Array.from(savedJobIds)}
              studentId={user.id}
              existingResumeUrl={profile?.resume_url ?? null}
              locale={locale}
              scoresComputing={scoresComputing}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

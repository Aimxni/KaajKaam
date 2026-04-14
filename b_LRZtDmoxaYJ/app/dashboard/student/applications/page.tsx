import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getLang, translations } from "@/lib/lang";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { NotificationsPanel } from "@/components/notifications-panel";
import { StudentApplicationsList } from "@/components/student-applications-list";
import { ApplicationCard } from "@/components/application-card";
import {
  Briefcase,
  LogOut,
  Send,
  Clock,
  CheckCircle2,
  FileText,
  XCircle,
  PauseCircle,
  ArrowLeft,
  BarChart3,
} from "lucide-react";

/* ─── Palette — Evening Night / Visions of Grandeur blues ─── */
const C = {
  lav1: "#b5dff5",
  lav2: "#bfcef5",
  lav3: "#a8c4ee",
  lav4: "#cce4f8",
  lav5: "#b8eaf8",
};

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export default async function MyApplicationsPage() {
  const supabase = await createClient();
  const lang = await getLang();
  const T = translations[lang];

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?role=student");

  const fullName = user.user_metadata?.full_name || "Student";

  // Fetch all applications with job details
  const { data: applicationsRaw } = await supabase
    .from("job_applications")
    .select(
      "id, job_id, status, created_at, job_postings(title, company_name, location, type, stipend, deadline, description, requirements)"
    )
    .eq("student_id", user.id)
    .order("created_at", { ascending: false });

  const applications = (applicationsRaw ?? []).map((a) => ({
    id: a.id,
    job_id: a.job_id,
    status: a.status,
    created_at: a.created_at,
    job_title: (a.job_postings as any)?.title ?? "Unknown Position",
    company_name: (a.job_postings as any)?.company_name ?? "Unknown Company",
    location: (a.job_postings as any)?.location ?? null,
    type: (a.job_postings as any)?.type ?? null,
    stipend: (a.job_postings as any)?.stipend ?? null,
    deadline: (a.job_postings as any)?.deadline ?? null,
    description: (a.job_postings as any)?.description ?? null,
    requirements: (a.job_postings as any)?.requirements ?? null,
  }));

  // Notifications
  const { data: notificationsData } = await supabase
    .from("notifications")
    .select("id, title, message, type, read, created_at, application_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  const notifications = notificationsData ?? [];
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Status breakdown
  const statusCounts = applications.reduce<Record<string, number>>((acc, a) => {
    acc[a.status] = (acc[a.status] ?? 0) + 1;
    return acc;
  }, {});

  const totalApplications = applications.length;
  const pendingCount = statusCounts["pending"] ?? 0;
  const shortlistedCount = statusCounts["shortlisted"] ?? 0;
  const reviewedCount = statusCounts["reviewed"] ?? 0;
  const rejectedCount = statusCounts["rejected"] ?? 0;
  const waitlistedCount = statusCounts["waitlisted"] ?? 0;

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
              className="px-3 py-1.5 text-sm text-black/80 dark:text-white/70 hover:text-black dark:hover:text-white rounded-lg hover:bg-white/4 transition-colors"
            >
              {T.dashboard}
            </Link>
            <Link
              href="#"
              className="px-3 py-1.5 text-sm text-black/80 dark:text-white/70 hover:text-black dark:hover:text-white rounded-lg hover:bg-white/4 transition-colors"
            >
              {T.findInternships}
            </Link>
            <Link
              href="/dashboard/student/applications"
              className="px-3 py-1.5 text-sm text-black dark:text-white font-semibold rounded-lg bg-white/8 transition-colors"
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
        {/* ── Back + Title ── */}
        <div className="mb-8">
          <Link
            href="/dashboard/student"
            className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </Link>
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-white/70 mb-3">
            {T.myApplications}
          </p>
          <h1
            className="mb-2"
            style={{
              fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)",
              fontWeight: 900,
              fontSize: "clamp(32px, 4vw, 52px)",
              letterSpacing: "-0.035em",
              lineHeight: 0.95,
            }}
          >
            Your{" "}
            <span style={{ color: C.lav2 }}>Applications</span>
          </h1>
          <p className="text-white/60 text-sm mt-3">
            Track and manage all your internship applications in one place.
          </p>
        </div>

        {/* ── Stats row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
          {[
            { label: "Total", value: totalApplications, icon: BarChart3, bg: C.lav2 },
            { label: "Under Review", value: pendingCount, icon: Clock, bg: C.lav1 },
            { label: "Shortlisted", value: shortlistedCount, icon: CheckCircle2, bg: C.lav5 },
            { label: "Reviewed", value: reviewedCount, icon: FileText, bg: C.lav4 },
            { label: "Not Selected", value: rejectedCount, icon: XCircle, bg: C.lav3 },
          ].map(({ label, value, icon: Icon, bg }) => (
            <div
              key={label}
              className="stat-card-lav"
              style={{ background: bg }}
            >
              <div className="w-7 h-7 rounded-lg bg-black/10 flex items-center justify-center mb-2">
                <Icon className="w-3.5 h-3.5 text-black/60" />
              </div>
              <div
                className="text-black font-black mb-0.5"
                style={{
                  fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                  fontSize: "clamp(20px, 2.5vw, 28px)",
                  letterSpacing: "-0.04em",
                  lineHeight: 1,
                }}
              >
                {value}
              </div>
              <div className="text-black/50 text-[10px] font-medium leading-tight">
                {label}
              </div>
            </div>
          ))}
        </div>

        {/* ── Applications list ── */}
        <div className="glass-card p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(26, 95, 180, 0.14)" }}
              >
                <Send
                  className="w-4 h-4"
                  style={{ color: "#1a5fb4" }}
                />
              </div>
              <h2
                className="font-bold tracking-tight text-base"
                style={{
                  fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                }}
              >
                All Applications
              </h2>
            </div>

            {/* Status chips */}
            {totalApplications > 0 && (
              <div className="hidden sm:flex items-center gap-2 flex-wrap">
                {waitlistedCount > 0 && (
                  <span
                    className="flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full text-[#001840] dark:text-white"
                    style={{ background: `${C.lav4}40` }}
                  >
                    <PauseCircle className="w-3 h-3" />
                    {waitlistedCount} waitlisted
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Applications */}
          {applications.length > 0 ? (
            <div className="space-y-3">
              {applications.map((app) => (
                <ApplicationCard key={app.id} app={app} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
                style={{
                  background: `${C.lav2}18`,
                  border: `1px solid ${C.lav2}20`,
                }}
              >
                <Send className="w-7 h-7" style={{ color: C.lav2 }} />
              </div>
              <p className="font-semibold text-base mb-1.5 text-gray-900 dark:text-white">
                No applications yet
              </p>
              <p className="text-sm text-gray-500 dark:text-white/50 mb-6 max-w-sm mx-auto">
                Start exploring internships and apply to positions that match your skills and interests.
              </p>
              <Link
                href="/dashboard/student"
                className="inline-flex items-center gap-2 btn-gradient rounded-xl px-6 py-2.5 font-bold text-sm"
              >
                <Briefcase className="w-4 h-4" />
                Browse Internships
              </Link>
            </div>
          )}
        </div>

        {/* ── Interview Messages (reuse existing component for shortlisted) ── */}
        {applications.some((a) => a.status === "shortlisted" || a.status === "rejected") && (
          <div className="glass-card p-5 mt-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(26, 95, 180, 0.14)" }}
              >
                <FileText className="w-4 h-4" style={{ color: "#1a5fb4" }} />
              </div>
              <h2
                className="font-bold tracking-tight text-base"
                style={{
                  fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                }}
              >
                Actions & Feedback
              </h2>
            </div>
            <StudentApplicationsList
              applications={applications.filter(
                (a) => a.status === "shortlisted" || a.status === "rejected"
              )}
              currentUserId={user.id}
            />
          </div>
        )}
      </main>
    </div>
  );
}

import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getLang, translations } from "@/lib/lang";
import { Button } from "@/components/ui/button";
import { PostJob } from "@/components/post-job";
import { EditJob } from "@/components/edit-job";
import { DeleteJobButton } from "@/components/delete-job-button";
import { ViewApplications } from "@/components/view-applications";
import { CompanyProfile } from "@/components/company-profile";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import {
  Briefcase,
  FileText,
  Users,
  Bell,
  Building2,
  LogOut,
  Eye,
  MapPin,
  Calendar,
  Globe,
  MessageSquare,
  TrendingUp,
  Lock,
  ChevronRight,
  BarChart2,
  PauseCircle,
  CheckCircle2,
  XCircle,
  Activity,
} from "lucide-react";

/* ─── Palette — blue theme ─── */
const C = {
  lav1: "#b5e0fa", // sky blue
  lav2: "#8ec4f0", // medium light blue
  lav3: "#6aa8e8", // blue
  lav4: "#a0c8f0", // blue-gray
  lav5: "#cce8fa", // pale blue
};

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export default async function EmployerDashboard() {
  const supabase = await createClient();
  const lang = await getLang();
  const T = translations[lang];

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?role=employer");

  const companyName = user.user_metadata?.company_name || "Your Company";
  const fullName = user.user_metadata?.full_name || "Employer";

  // Auto-close expired postings
  await supabase
    .from("job_postings")
    .update({ status: "closed" })
    .eq("employer_id", user.id)
    .eq("status", "active")
    .lt("deadline", new Date().toISOString())
    .not("deadline", "is", null);

  const { data: postings } = await supabase
    .from("job_postings")
    .select(
      "id, title, location, type, status, created_at, stipend, deadline, description, requirements, required_skills, views",
    )
    .eq("employer_id", user.id)
    .order("created_at", { ascending: false });

  let { data: profile } = await supabase
    .from("profiles")
    .select(
      "company_description, company_industry, company_size, company_location, company_founded_year, company_website",
    )
    .eq("id", user.id)
    .single();

  if (!profile) {
    await supabase.from("profiles").insert({
      id: user.id,
      email: user.email,
      full_name: user.user_metadata?.full_name ?? null,
      role: "employer",
      company_name: user.user_metadata?.company_name ?? null,
    });
    profile = {
      company_description: null,
      company_industry: null,
      company_size: null,
      company_location: null,
      company_founded_year: null,
      company_website: null,
    };
  }

  const activeCount =
    postings?.filter((p) => p.status === "active").length ?? 0;
  const pausedCount =
    postings?.filter((p) => p.status === "paused").length ?? 0;
  const closedCount =
    postings?.filter((p) => p.status === "closed").length ?? 0;
  const totalPostings = postings?.length ?? 0;
  const totalViews = postings?.reduce((sum, p) => sum + (p.views ?? 0), 0) ?? 0;

  const jobIds = postings?.map((p) => p.id) ?? [];
  let totalApplications = 0;
  let appCountByJob: Record<string, number> = {};
  if (jobIds.length > 0) {
    const { data: appRows } = await supabase
      .from("job_applications")
      .select("job_id")
      .in("job_id", jobIds);
    appCountByJob = (appRows ?? []).reduce<Record<string, number>>((acc, a) => {
      acc[a.job_id] = (acc[a.job_id] ?? 0) + 1;
      return acc;
    }, {});
    totalApplications = (appRows ?? []).length;
  }

  const locale = lang === "bn" ? "bn-BD" : "en-GB";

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
          <Link href="/" className="flex items-center gap-2.5 cursor-pointer">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center shadow-md"
              style={{
                background: C.lav4,
                boxShadow: `0 4px 14px ${C.lav4}40`,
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

          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/dashboard/employer"
              className="px-3 py-1.5 text-sm text-black/100 dark:text-white hover:text-black dark:hover:text-white rounded-lg hover:bg-white/4 transition-colors"
            >
              {T.dashboard}
            </Link>
            <Link
              href="#"
              className="px-3 py-1.5 text-sm text-black/100 dark:text-white hover:text-black dark:hover:text-white rounded-lg hover:bg-white/4 transition-colors"
            >
              {T.jobPostings}
            </Link>
            <Link
              href="#"
              className="px-3 py-1.5 text-sm text-black/100 dark:text-white hover:text-black dark:hover:text-white rounded-lg hover:bg-white/4 transition-colors"
            >
              {T.candidates}
            </Link>
          </nav>

          <div className="flex items-center gap-1.5">
            <LanguageToggle current={lang} variant="adaptive" />
            <ThemeToggle variant="adaptive" />
            <button
              className="relative text-black/80 hover:text-black transition-colors p-2 rounded-lg hover:bg-white/6 cursor-pointer"
              aria-label={T.notifications}
            >
              <Bell className="w-4 h-4" />
              <span
                className="absolute top-1 right-1 w-2 h-2 rounded-full"
                style={{ background: C.lav2 }}
              />
            </button>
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
        {/* ── Welcome + Post button ── */}
        <div className="flex items-start justify-between mb-10 gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-white mb-3">
              Employer Dashboard
            </p>
            <h1
              className="mb-2"
              style={{
                fontFamily:
                  "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                fontWeight: 900,
                fontSize: "clamp(36px, 5vw, 64px)",
                letterSpacing: "-0.035em",
                lineHeight: 0.95,
              }}
            >
              {T.welcomeBack},{" "}
              <span style={{ color: C.lav4 }}>{fullName.split(" ")[0]}.</span>
            </h1>
            <p className="text-white text-sm mt-3">
              {T.employerSubtitle} {companyName}.
            </p>
          </div>
          <div className="pt-8">
            <PostJob
              employerId={user.id}
              companyName={companyName}
              variant="header"
              lang={lang}
            />
          </div>
        </div>

        {/* ── Stats (DP lavender palette) ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          {[
            {
              icon: FileText,
              value: activeCount,
              label: T.activePostings,
              bg: C.lav1,
            },
            {
              icon: Users,
              value: totalApplications,
              label: T.totalApplications,
              bg: C.lav2,
            },
            { icon: Eye, value: totalViews, label: T.totalViews, bg: C.lav3 },
            {
              icon: MessageSquare,
              value: "—",
              label: T.newMessages,
              bg: C.lav5,
            },
          ].map(({ icon: Icon, value, label, bg }) => (
            <div
              key={label}
              className="stat-card-lav"
              style={{ background: bg }}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-black/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4.5 h-4.5 text-black/60" />
                </div>
                <div>
                  <div
                    className="text-black font-black"
                    style={{
                      fontFamily:
                        "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                      fontSize: "clamp(20px, 2.5vw, 28px)",
                      letterSpacing: "-0.04em",
                      lineHeight: 1,
                    }}
                  >
                    {value}
                  </div>
                  <div className="text-black/50 text-[11px] font-medium leading-tight mt-0.5">
                    {label}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-5">
          {/* ════════════════════════════════════
              LEFT COLUMN
          ════════════════════════════════════ */}
          <div className="space-y-4">
            {/* ── Quick Actions ── */}
            <div className="glass-card p-4">
              <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                {T.quickActions}
              </h2>
              <div className="space-y-1">
                <PostJob
                  employerId={user.id}
                  companyName={companyName}
                  variant="sidebar"
                  lang={lang}
                />
                <button className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/70 dark:hover:bg-white/4 transition-colors w-full text-left cursor-pointer">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-[rgba(181,224,250,0.35)] dark:bg-[rgba(181,224,250,0.20)]">
                    <Users className="w-4 h-4 text-[#001840] dark:text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium">
                      {T.browseCandidates}
                    </span>
                    <p className="text-xs text-muted-foreground truncate">
                      {T.findQualifiedStudents}
                    </p>
                  </div>
                </button>
                <CompanyProfile
                  userId={user.id}
                  companyName={companyName}
                  lang={lang}
                  profile={{
                    company_description: profile?.company_description ?? null,
                    company_industry: profile?.company_industry ?? null,
                    company_size: profile?.company_size ?? null,
                    company_location: profile?.company_location ?? null,
                    company_founded_year: profile?.company_founded_year ?? null,
                    company_website: profile?.company_website ?? null,
                  }}
                />
              </div>
            </div>

            {/* ── Company card ── */}
            <div className="glass-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    background: `${C.lav4}22`,
                    border: `1px solid ${C.lav4}25`,
                  }}
                >
                  <Building2 className="w-5 h-5" style={{ color: "#1a6fb0" }} />
                </div>
                <div className="min-w-0">
                  <h2 className="font-semibold text-sm truncate">
                    {companyName}
                  </h2>
                  {profile?.company_industry && (
                    <p className="text-xs text-muted-foreground truncate">
                      {profile.company_industry}
                    </p>
                  )}
                </div>
              </div>

              {profile?.company_description ? (
                <p className="text-xs text-muted-foreground line-clamp-3 mb-4 leading-relaxed">
                  {profile.company_description}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground/50 italic mb-4">
                  {T.noCompanyDesc}
                </p>
              )}

              <div className="space-y-2">
                {profile?.company_location && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: "#5b9fd4" }}
                    />
                    <span>{profile.company_location}</span>
                  </div>
                )}
                {profile?.company_founded_year && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: "#5b9fd4" }}
                    />
                    <span>
                      {T.founded} {profile.company_founded_year}
                    </span>
                  </div>
                )}
                {profile?.company_size && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Users
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: "#5b9fd4" }}
                    />
                    <span>
                      {profile.company_size} {T.employees}
                    </span>
                  </div>
                )}
                {profile?.company_website && (
                  <div className="flex items-center gap-2">
                    <Globe
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: "#5b9fd4" }}
                    />
                    <a
                      href={profile.company_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs hover:underline truncate underline-offset-2 transition-colors"
                      style={{ color: "#1a6fb0" }}
                    >
                      {profile.company_website.replace(/^https?:\/\//, "")}
                    </a>
                  </div>
                )}
              </div>
            </div>
            {/* ── At a Glance ── */}
            {totalPostings > 0 && (
              <div className="glass-card p-4">
                <h2 className="text-[11px] font-semibold text-black/80 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  At a Glance
                </h2>

                {/* Status rows */}
                <div className="space-y-2.5 mb-4">
                  {[
                    {
                      label: "Active",
                      count: activeCount,
                      bg: C.lav1,
                      textColor: "#001840",
                      icon: CheckCircle2,
                    },
                    {
                      label: "Paused",
                      count: pausedCount,
                      bg: C.lav2,
                      textColor: "#001840",
                      icon: PauseCircle,
                    },
                    {
                      label: "Closed",
                      count: closedCount,
                      bg: C.lav3,
                      textColor: "#001840",
                      icon: XCircle,
                    },
                  ].map(({ label, count, bg, textColor, icon: Icon }) => (
                    <div
                      key={label}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2 text-xs text-black/80 dark:text-white">
                        <Icon className="w-3.5 h-3.5 text-[#003a80] dark:text-[#8ec4f0]" />
                        {label}
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full text-black/90 dark:text-white bg-white/20 dark:bg-white/10 border border-transparent dark:border-white/20">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Stacked progress bar */}
                <div>
                  <div className="text-[10px] text-black/80 dark:text-white mb-1.5 font-medium">
                    Posting mix
                  </div>
                  <div className="h-2 rounded-full overflow-hidden bg-white/5 flex">
                    {activeCount > 0 && (
                      <div
                        className="h-full"
                        style={{
                          width: `${(activeCount / totalPostings) * 100}%`,
                          background: C.lav1,
                        }}
                      />
                    )}
                    {pausedCount > 0 && (
                      <div
                        className="h-full"
                        style={{
                          width: `${(pausedCount / totalPostings) * 100}%`,
                          background: C.lav2,
                        }}
                      />
                    )}
                    {closedCount > 0 && (
                      <div
                        className="h-full"
                        style={{
                          width: `${(closedCount / totalPostings) * 100}%`,
                          background: C.lav3,
                        }}
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    {[
                      { label: "Active", bg: C.lav1 },
                      { label: "Paused", bg: C.lav2 },
                      { label: "Closed", bg: C.lav3 },
                    ].map(({ label, bg }) => (
                      <span
                        key={label}
                        className="flex items-center gap-1 text-[10px] text-black/80 dark:text-white"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ background: bg }}
                        />
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ════════════════════════════════════
              RIGHT COLUMN — Job Postings
          ════════════════════════════════════ */}
          <div className="lg:col-span-2">
            <div className="glass-card p-5">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center"
                    style={{ background: `${C.lav4}22` }}
                  >
                    <TrendingUp
                      className="w-4 h-4"
                      style={{ color: "#1a6fb0" }}
                    />
                  </div>
                  <h2
                    className="font-bold tracking-tight text-base"
                    style={{
                      fontFamily:
                        "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                    }}
                  >
                    {T.yourJobPostings}
                  </h2>
                </div>
                <Link
                  href="#"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors font-medium"
                >
                  {T.manageAll} <ChevronRight className="w-3 h-3 inline" />
                </Link>
              </div>

              {/* ── Aggregate chips ── */}
              {postings && postings.length > 0 && (
                <div className="flex items-center gap-2 mb-5 flex-wrap">
                  {[
                    {
                      icon: FileText,
                      value: `${activeCount} active`,
                      bg: C.lav1,
                      color: "#001840",
                    },
                    {
                      icon: Users,
                      value: `${totalApplications} applicants`,
                      bg: C.lav2,
                      color: "#001840",
                    },
                    {
                      icon: Eye,
                      value: `${totalViews} views`,
                      bg: C.lav3,
                      color: "#001840",
                    },
                  ].map(({ icon: Icon, value, bg, color }) => (
                    <span
                      key={value}
                      className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full text-[#001840] dark:text-white border border-transparent dark:border-white/20 dark:bg-[#1a6fb0]/25"
                      style={{
                        background: `color-mix(in srgb, ${bg} 30%, transparent)`,
                      }}
                    >
                      <Icon className="w-3 h-3" />
                      {value}
                    </span>
                  ))}
                </div>
              )}

              {postings && postings.length > 0 ? (
                <div className="space-y-2.5">
                  {postings.map((posting) => (
                    <div
                      key={posting.id}
                      className="p-4 border border-transparent dark:border-white/6 rounded-xl hover:border-[#001840]/8 dark:hover:border-white/10 hover:bg-white/2 dark:hover:bg-white/2 transition-all"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          {(() => {
                            const deadlinePassed =
                              posting.deadline &&
                              new Date(posting.deadline) < new Date();
                            const isExpired =
                              posting.status === "closed" && deadlinePassed;

                            const statusLabel = isExpired
                              ? T.statusExpired
                              : posting.status === "active"
                                ? T.statusActive
                                : posting.status === "paused"
                                  ? T.statusPaused
                                  : T.statusClosed;

                            const statusColorClass =
                              posting.status === "active"
                                ? "text-[#001840] dark:text-white"
                                : "";

                            const statusStyle: React.CSSProperties =
                              posting.status === "active"
                                ? {
                                    background: `${C.lav1}40`,
                                    border: `1px solid ${C.lav1}80`,
                                  }
                                : posting.status === "paused"
                                  ? {
                                      background: "rgba(251,191,36,0.10)",
                                      color: "rgb(251,191,36)",
                                      border: "1px solid rgba(251,191,36,0.20)",
                                    }
                                  : isExpired
                                    ? {
                                        background: "rgba(248,113,113,0.10)",
                                        color: "rgb(248,113,113)",
                                        border:
                                          "1px solid rgba(248,113,113,0.20)",
                                      }
                                    : {
                                        background: "rgba(255,255,255,0.04)",
                                        color: "var(--muted-foreground)",
                                        border:
                                          "1px solid rgba(255,255,255,0.08)",
                                      };

                            return (
                              <>
                                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                  <h3 className="font-semibold text-sm">
                                    {posting.title}
                                  </h3>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${statusColorClass}`}
                                    style={statusStyle}
                                  >
                                    {statusLabel}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-black/70 dark:text-white/90 flex-wrap">
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    {posting.location}
                                  </span>
                                  <span className="text-black/25 dark:text-white/25">·</span>
                                  <span>{posting.type}</span>
                                  {posting.stipend && (
                                    <>
                                      <span className="text-black/25 dark:text-white/25">·</span>
                                      <span
                                        className="font-semibold"
                                        style={{ color: "#1783d6ff" }}
                                      >
                                        {posting.stipend}
                                      </span>
                                    </>
                                  )}
                                </div>
                                <p className="text-xs text-black/60 dark:text-white/70 mt-1">
                                  {T.postedOn}{" "}
                                  {new Date(
                                    posting.created_at,
                                  ).toLocaleDateString(locale, {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                  {posting.deadline && (
                                    <span
                                      className={
                                        deadlinePassed
                                          ? "text-red-400 font-medium"
                                          : ""
                                      }
                                    >
                                      {" · "}
                                      {deadlinePassed
                                        ? T.deadlinePassed
                                        : T.deadline}{" "}
                                      {new Date(
                                        posting.deadline,
                                      ).toLocaleDateString(locale, {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      })}
                                    </span>
                                  )}
                                </p>

                                {/* Required skills */}
                                {posting.required_skills &&
                                  posting.required_skills.length > 0 && (
                                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                                      <Lock className="w-3 h-3 shrink-0 text-[#5b9fd4] dark:text-white" />
                                      {posting.required_skills.map(
                                        (skill: string) => (
                                          <span
                                            key={skill}
                                            className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full text-[#1a6fb0] dark:text-white"
                                            style={{
                                              background: `${C.lav1}25`,
                                              border: `1px solid ${C.lav1}40`,
                                            }}
                                          >
                                            {skill}
                                          </span>
                                        ),
                                      )}
                                    </div>
                                  )}

                                {/* ── Per-posting stats row ── */}
                                <div className="flex items-center gap-2 mt-3 flex-wrap">
                                  <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full text-[#001840] dark:text-white bg-[rgba(181,224,250,0.30)] dark:bg-[#1a6fb0]/30 border border-transparent dark:border-white/20">
                                    <Eye className="w-3 h-3 text-[#001840] dark:text-white" />
                                    {posting.views ?? 0} views
                                  </span>
                                  <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full text-[#001840] dark:text-white bg-[rgba(142,196,240,0.30)] dark:bg-[#1a6fb0]/30 border border-transparent dark:border-white/20">
                                    <Users className="w-3 h-3 text-[#001840] dark:text-white/90" />
                                    {appCountByJob[posting.id] ?? 0} applicants
                                  </span>
                                  {posting.deadline &&
                                    (() => {
                                      const daysLeft = Math.ceil(
                                        (new Date(posting.deadline).getTime() -
                                          Date.now()) /
                                          86400000,
                                      );
                                      if (daysLeft > 0 && daysLeft <= 7)
                                        return (
                                          <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full text-[#001840] dark:text-white bg-[rgba(106,168,232,0.25)] dark:bg-[#1a6fb0]/30 border border-[rgba(106,168,232,0.5)] dark:border-white/20">
                                            ⚡ {daysLeft}d left
                                          </span>
                                        );
                                      if (daysLeft > 7 && daysLeft <= 14)
                                        return (
                                          <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full text-[#001840] dark:text-white bg-[rgba(142,196,240,0.25)] dark:bg-[#1a6fb0]/30 border border-transparent dark:border-white/20">
                                            {daysLeft}d left
                                          </span>
                                        );
                                      return null;
                                    })()}
                                </div>
                              </>
                            );
                          })()}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 shrink-0">
                          <ViewApplications
                            jobId={posting.id}
                            jobTitle={posting.title}
                            applicationCount={appCountByJob[posting.id] ?? 0}
                            currentUserId={user.id}
                          />
                          <EditJob
                            job={{
                              id: posting.id,
                              title: posting.title,
                              location: posting.location,
                              type: posting.type,
                              description: posting.description ?? null,
                              requirements: posting.requirements ?? null,
                              stipend: posting.stipend ?? null,
                              deadline: posting.deadline ?? null,
                              status: posting.status,
                              required_skills: posting.required_skills ?? [],
                            }}
                          />
                          <DeleteJobButton
                            jobId={posting.id}
                            jobTitle={posting.title}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-16 text-center">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{
                      background: `${C.lav4}18`,
                      border: `1px solid ${C.lav4}20`,
                    }}
                  >
                    <FileText className="w-6 h-6" style={{ color: C.lav4 }} />
                  </div>
                  <p className="font-semibold text-sm mb-1">
                    {T.noPostingsYet}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {T.noPostingsDesc}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

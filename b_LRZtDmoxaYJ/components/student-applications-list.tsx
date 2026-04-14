"use client"

import { useState } from "react"
import {
  MessageSquare,
  Building2,
  CheckCircle2,
  Clock,
  XCircle,
  PauseCircle,
  Send,
  Loader2,
  Lightbulb,
  ScanText,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Briefcase,
  AlertCircle,
  Sparkles,
} from "lucide-react"
import { InterviewConversation } from "@/components/interview-conversation"
import type { MLATSResult, SkillSimilarity } from "@/lib/ml-scoring"

interface StudentApplication {
  id: string
  job_id: string
  status: string
  created_at: string
  job_title: string
  company_name: string
}

interface StudentApplicationsListProps {
  applications: StudentApplication[]
  currentUserId: string
}

const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  pending:     { label: "Under Review",     icon: Clock,        color: "text-black dark:text-white", bg: "bg-transparent border-black/20 dark:border-white/20" },
  reviewed:    { label: "Reviewed",         icon: CheckCircle2, color: "text-black dark:text-white", bg: "bg-transparent border-black/20 dark:border-white/20" },
  shortlisted: { label: "Interview Invited",icon: CheckCircle2, color: "text-black dark:text-white", bg: "bg-green-500/10 border-green-500/20 dark:bg-green-400/10 dark:border-green-400/20 text-green-700 dark:text-green-300" },
  waitlisted:  { label: "Waitlisted",       icon: PauseCircle,  color: "text-black dark:text-white", bg: "bg-transparent border-black/20 dark:border-white/20" },
  rejected:    { label: "Not Selected",     icon: XCircle,      color: "text-black dark:text-white", bg: "bg-transparent border-black/20 dark:border-white/20" },
}

// ── Rejection Feedback Component ───────────────────────────────────────────

function RejectionFeedback({ jobId }: { jobId: string }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<MLATSResult | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [error, setError] = useState(false)

  async function handleLoadFeedback() {
    if (result) {
      setExpanded((p) => !p)
      return
    }
    setLoading(true)
    setError(false)
    try {
      const res = await fetch("/api/resume-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      })
      if (!res.ok) { setError(true); setLoading(false); return }
      const data: MLATSResult = await res.json()
      setResult(data)
      setExpanded(true)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  // Don't show feedback trigger if result has a reason (no skills, no resume, etc.)
  const hasUsableFeedback = result && !result.reason

  return (
    <div className="mt-2.5">
      <button
        onClick={handleLoadFeedback}
        disabled={loading}
        className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/10 border border-black/10 dark:border-white/10 px-3 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Analysing your resume…
          </>
        ) : result && expanded ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            Hide Improvement Tips
          </>
        ) : (
          <>
            <Lightbulb className="w-3.5 h-3.5" />
            See How to Improve Your Resume
          </>
        )}
      </button>

      {error && (
        <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
          <AlertCircle className="w-3 h-3 shrink-0" />
          Could not load feedback. Try again later.
        </p>
      )}

      {expanded && hasUsableFeedback && (
        <div className="mt-2.5 rounded-xl bg-gradient-to-br from-[#001840]/5 to-[#6aa8e8]/5 dark:from-white/3 dark:to-[#6aa8e8]/5 border border-[#6aa8e8]/15 dark:border-white/8 p-4 space-y-3">
          {/* Score summary */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#6aa8e8]/10 flex items-center justify-center shrink-0">
              <ScanText className="w-5 h-5 text-[#6aa8e8]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className={`text-sm font-bold ${
                  result.score >= 75 ? "text-[#8ec4f0]" :
                  result.score >= 50 ? "text-[#6aa8e8]" :
                  "text-[#5b9fd4]"
                }`}>
                  {result.score}% Match
                </span>
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium bg-white/5 px-1.5 py-0.5 rounded border border-white/10">
                  <Sparkles className="w-2.5 h-2.5" />
                  ML
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {result.matched.length} matched · {result.partial.length} partial · {result.missing.length} missing
              </p>
            </div>
          </div>

          {/* Detected signals */}
          {(result.experienceYears > 0 || result.educationLevel) && (
            <div className="flex items-center gap-2 flex-wrap">
              {result.experienceYears > 0 && (
                <span className="flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#6aa8e8]/10 text-[#1a6fb0] dark:text-[#8ec4f0] border border-[#6aa8e8]/20">
                  <Briefcase className="w-2.5 h-2.5" />
                  {result.experienceYears}yr{result.experienceYears !== 1 ? "s" : ""} detected
                </span>
              )}
              {result.educationLevel && (
                <span className="flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#8ec4f0]/10 text-[#1a6fb0] dark:text-[#8ec4f0] border border-[#8ec4f0]/20">
                  <GraduationCap className="w-2.5 h-2.5" />
                  {result.educationLevel}
                </span>
              )}
            </div>
          )}

          {/* Missing skills */}
          {result.missing.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Skills to Add to Your Resume
              </p>
              <div className="flex flex-wrap gap-1.5">
                {result.missing.map((s) => (
                  <span key={s} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-red-400/8 text-red-500 dark:text-red-400 border border-red-400/15">
                    + {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Weak matches that need strengthening */}
          {result.partial.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Skills to Strengthen
              </p>
              <div className="flex flex-wrap gap-1.5">
                {result.partial.map((s) => (
                  <span key={s} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#6aa8e8]/10 text-[#1a6fb0] dark:text-[#6aa8e8] border border-[#6aa8e8]/20">
                    ↑ {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Actionable tips */}
          {result.tips && result.tips.length > 0 && (
            <div className="rounded-lg bg-[#001840]/4 dark:bg-white/3 p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6aa8e8] uppercase tracking-wider">
                <Lightbulb className="w-3 h-3" />
                How to Improve
              </div>
              {result.tips.map((tip, i) => (
                <p key={i} className="text-[11px] text-muted-foreground leading-relaxed">
                  💡 {tip}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {expanded && result && result.reason && (
        <p className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1">
          <AlertCircle className="w-3 h-3 shrink-0" />
          {result.reason === "no_skills"
            ? "This job didn't list specific required skills — detailed feedback unavailable."
            : result.reason === "no_resume"
              ? "Upload a resume to your profile to get personalised feedback."
              : result.reason === "not_pdf"
                ? "Upload your resume as PDF for detailed analysis."
                : "Could not analyse your resume — try re-uploading as a text-based PDF."}
        </p>
      )}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────

export function StudentApplicationsList({ applications, currentUserId }: StudentApplicationsListProps) {
  const [convoOpen, setConvoOpen] = useState(false)
  const [activeApp, setActiveApp] = useState<StudentApplication | null>(null)

  if (applications.length === 0) {
    return (
      <div className="py-8 text-center">
        <div className="w-10 h-10 bg-blue-400/10 rounded-xl flex items-center justify-center mx-auto mb-3">
          <Send className="w-4 h-4 text-blue-400" />
        </div>
        <p className="text-sm font-semibold text-foreground">No applications yet</p>
        <p className="text-xs text-muted-foreground mt-1">Apply to internships to see them here</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-2.5">
        {applications.slice(0, 2).map((app) => {
          const cfg = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.pending
          const StatusIcon = cfg.icon
          const isShortlisted = app.status === "shortlisted"
          const isRejected = app.status === "rejected"

          return (
            <div
              key={app.id}
              className="p-3.5 rounded-xl border border-black/5 dark:border-white/10 transition-colors bg-transparent"
            >
              {/* Company + title */}
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500/15 to-cyan-500/15 border border-blue-500/15 rounded-lg flex items-center justify-center shrink-0">
                  <Building2 className="w-3.5 h-3.5 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-black dark:text-white leading-snug truncate">{app.job_title}</p>
                  <p className="text-xs text-black dark:text-white truncate">{app.company_name}</p>
                </div>
              </div>

              {/* Status + date */}
              <div className="flex items-center justify-between mt-2.5 gap-2">
                <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${cfg.color} ${cfg.bg}`}>
                  <StatusIcon className="w-3 h-3" />
                  {cfg.label}
                </span>
                <span className="text-[10px] text-black dark:text-white shrink-0">
                  {new Date(app.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </span>
              </div>

              {/* View Messages — only for shortlisted */}
              {isShortlisted && (
                <button
                  onClick={() => { setActiveApp(app); setConvoOpen(true) }}
                  className="mt-2.5 w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-blue-800 hover:text-blue-900 bg-blue-200/60 hover:bg-blue-200 dark:text-cyan-400 dark:hover:text-cyan-300 dark:bg-cyan-400/10 dark:hover:bg-cyan-400/15 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  View &amp; Reply to Interview Message
                </button>
              )}

              {/* Rejection feedback — only for rejected applications */}
              {isRejected && (
                <RejectionFeedback jobId={app.job_id} />
              )}
            </div>
          )
        })}
      </div>

      {/* Conversation dialog */}
      {activeApp && (
        <InterviewConversation
          open={convoOpen}
          onOpenChange={setConvoOpen}
          applicationId={activeApp.id}
          currentUserId={currentUserId}
          currentUserRole="student"
          title={`${activeApp.job_title} — ${activeApp.company_name}`}
        />
      )}
    </>
  )
}

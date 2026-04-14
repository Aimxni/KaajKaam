"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import {
  Users,
  FileText,
  CalendarDays,
  Clock,
  ExternalLink,
  Loader2,
  Inbox,
  Download,
  CheckCircle2,
  XCircle,
  PauseCircle,
  ChevronDown,
  ChevronUp,
  ScanText,
  AlertCircle,
  MessageSquare,
  GraduationCap,
  Briefcase,
  Sparkles,
  ArrowUpDown,
} from "lucide-react"
import type { ATSResult } from "@/app/api/applications/[id]/ats-score/route"
import { InterviewConversation } from "@/components/interview-conversation"

interface Application {
  id: string
  student_id: string
  resume_url: string | null
  cover_letter: string | null
  cover_letter_url: string | null
  start_date: string | null
  duration: string | null
  status: string
  created_at: string
  resume_signed_url: string | null
  cover_letter_signed_url: string | null
  student_name: string | null
  student_email: string | null
}

interface ViewApplicationsProps {
  jobId: string
  jobTitle: string
  applicationCount: number
  currentUserId: string
}

const STATUS_STYLES: Record<string, string> = {
  pending:     "bg-sky-100 dark:bg-sky-950/30 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800",
  reviewed:    "bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800",
  shortlisted: "bg-blue-100 dark:bg-[#6aa8e8]/15 text-blue-700 dark:text-[#8ec4f0] border border-blue-300 dark:border-[#6aa8e8]/40",
  rejected:    "bg-slate-100 dark:bg-slate-900/30 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700",
  waitlisted:  "bg-indigo-100 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800",
}

const STATUS_LABELS: Record<string, string> = {
  pending:     "Pending Review",
  reviewed:    "Reviewed",
  shortlisted: "Interview Invited",
  rejected:    "Rejected",
  waitlisted:  "Waitlisted",
}

// ── ATS helpers ────────────────────────────────────────────────────────────

function atsColor(score: number): { ring: string; text: string; bg: string; label: string } {
  if (score >= 75) return { ring: "stroke-[#8ec4f0]", text: "text-[#8ec4f0]", bg: "bg-[#8ec4f0]/10 border-[#8ec4f0]/25", label: "Strong Match" }
  if (score >= 50) return { ring: "stroke-[#6aa8e8]", text: "text-[#6aa8e8]", bg: "bg-[#6aa8e8]/10 border-[#6aa8e8]/25", label: "Partial Match" }
  return               { ring: "stroke-[#5b9fd4]", text: "text-[#5b9fd4]", bg: "bg-[#5b9fd4]/10 border-[#5b9fd4]/25", label: "Weak Match" }
}

function ScoreRing({ score, size = 56 }: { score: number; size?: number }) {
  const r = (size - 8) / 2
  const circ = 2 * Math.PI * r
  const filled = (score / 100) * circ
  const colors = atsColor(score)

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={4} className="stroke-border fill-none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} strokeWidth={4}
          className={`fill-none ${colors.ring}`}
          strokeDasharray={circ}
          strokeDashoffset={circ - filled}
          strokeLinecap="round"
        />
      </svg>
      <div className={`absolute inset-0 flex items-center justify-center font-bold text-xs ${colors.text}`}>
        {score}%
      </div>
    </div>
  )
}

function ATSBadge({ result, loading }: { result: ATSResult | null | undefined; loading: boolean }) {
  const [expanded, setExpanded] = useState(false)
  const [showSimilarities, setShowSimilarities] = useState(false)

  if (loading) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        <span>Analysing resume with ML…</span>
      </div>
    )
  }

  if (!result) return null

  if (result.reason === "no_skills") {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <AlertCircle className="w-3.5 h-3.5" />
        No required skills set for this job
      </div>
    )
  }

  if (result.reason === "no_resume") {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <FileText className="w-3.5 h-3.5" />
        No resume submitted
      </div>
    )
  }

  if (result.reason === "not_pdf") {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <AlertCircle className="w-3.5 h-3.5 text-[#6aa8e8]" />
        Resume is a Word document — ATS requires PDF format
      </div>
    )
  }

  if (result.reason === "no_text") {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <AlertCircle className="w-3.5 h-3.5 text-[#6aa8e8]" />
        Resume is a scanned image — no extractable text found
      </div>
    )
  }

  if (result.reason === "parse_error") {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <AlertCircle className="w-3.5 h-3.5" />
        Could not read resume
      </div>
    )
  }

  const colors = atsColor(result.score)
  const total = result.matched.length + result.partial.length + result.missing.length
  const hasSimilarities = result.skillSimilarities && result.skillSimilarities.length > 0

  return (
    <div className="space-y-2">
      {/* Score row */}
      <button
        onClick={() => setExpanded((p) => !p)}
        className="flex items-center gap-3 w-full text-left cursor-pointer group outline-none"
      >
        <ScoreRing score={result.score} size={52} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`text-sm font-bold ${colors.text}`}>{colors.label}</span>
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium bg-white/5 px-1.5 py-0.5 rounded">
              <Sparkles className="w-2.5 h-2.5" />
              ML Score
            </span>
          </div>
          <div className="text-xs text-muted-foreground">
            {result.matched.length} matched · {result.partial.length} partial · {result.missing.length} missing
            {total > 0 && ` out of ${total} skills`}
          </div>
          {/* Experience & Education badges */}
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {result.experienceYears > 0 && (
              <span className="flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#6aa8e8]/10 text-[#1a6fb0] dark:text-[#8ec4f0] border border-[#6aa8e8]/20">
                <Briefcase className="w-2.5 h-2.5" />
                {result.experienceYears}yr{result.experienceYears !== 1 ? "s" : ""} exp
              </span>
            )}
            {result.educationLevel && (
              <span className="flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#8ec4f0]/10 text-[#1a6fb0] dark:text-[#8ec4f0] border border-[#8ec4f0]/20">
                <GraduationCap className="w-2.5 h-2.5" />
                {result.educationLevel}
              </span>
            )}
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
        )}
      </button>

      {/* Breakdown */}
      {expanded && (
        <div className="space-y-3 pt-1">
          {/* Skill match breakdown */}
          {result.matched.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-[#8ec4f0] uppercase tracking-wider mb-1.5">
                ✓ Matched ({result.matched.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {result.matched.map((s) => (
                  <span key={s} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#8ec4f0]/10 text-[#1a6fb0] dark:text-[#8ec4f0] border border-[#8ec4f0]/20">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
          {result.partial.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-[#6aa8e8] uppercase tracking-wider mb-1.5">
                ~ Partial ({result.partial.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {result.partial.map((s) => (
                  <span key={s} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#6aa8e8]/10 text-[#1a6fb0] dark:text-[#6aa8e8] border border-[#6aa8e8]/20">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
          {result.missing.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                ✗ Missing ({result.missing.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {result.missing.map((s) => (
                  <span key={s} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Similarity details (toggle) */}
          {hasSimilarities && (
            <div>
              <button
                onClick={(e) => { e.stopPropagation(); setShowSimilarities((p) => !p) }}
                className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6aa8e8] hover:text-[#8ec4f0] transition-colors cursor-pointer outline-none"
              >
                <ArrowUpDown className="w-3 h-3" />
                {showSimilarities ? "Hide" : "Show"} Similarity Scores
              </button>
              {showSimilarities && (
                <div className="mt-2 space-y-1.5">
                  {result.skillSimilarities
                    .sort((a, b) => b.similarity - a.similarity)
                    .map((sim) => (
                      <div key={sim.skill} className="flex items-center gap-2 text-xs">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="font-medium text-foreground truncate">{sim.skill}</span>
                            <span className={`font-bold text-[11px] ${
                              sim.similarity >= 0.55 ? "text-[#8ec4f0]" :
                              sim.similarity >= 0.30 ? "text-[#6aa8e8]" :
                              "text-muted-foreground"
                            }`}>
                              {Math.round(sim.similarity * 100)}%
                            </span>
                          </div>
                          <div className="h-1 rounded-full bg-white/5 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${Math.round(sim.similarity * 100)}%`,
                                background: sim.similarity >= 0.55 ? "#8ec4f0" :
                                           sim.similarity >= 0.30 ? "#6aa8e8" :
                                           "#5b9fd4",
                              }}
                            />
                          </div>
                          {sim.bestMatch !== sim.skill && (
                            <span className="text-[10px] text-muted-foreground mt-0.5 block">
                              matched via &ldquo;{sim.bestMatch}&rdquo;
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}


        </div>
      )}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────

export function ViewApplications({ jobId, jobTitle, applicationCount, currentUserId }: ViewApplicationsProps) {
  const [open, setOpen] = useState(false)
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(false)
  const [expandedCoverLetter, setExpandedCoverLetter] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [atsScores, setAtsScores] = useState<Record<string, ATSResult | null>>({})
  const [atsLoading, setAtsLoading] = useState<Record<string, boolean>>({})
  const [sortByScore, setSortByScore] = useState(false)

  // Conversation dialog state
  const [convoOpen, setConvoOpen] = useState(false)
  const [convoApp, setConvoApp] = useState<Application | null>(null)

  const supabase = createClient()

  async function loadApplications() {
    setLoading(true)

    const { data: rows } = await supabase
      .from("job_applications")
      .select("id, student_id, student_name, student_email, resume_url, cover_letter, cover_letter_url, start_date, duration, status, created_at")
      .eq("job_id", jobId)
      .order("created_at", { ascending: false })

    if (!rows || rows.length === 0) {
      setApplications([])
      setLoading(false)
      return
    }

    let enriched = await Promise.all(
      rows.map(async (row) => {
        let resume_signed_url: string | null = null
        let cover_letter_signed_url: string | null = null

        if (row.resume_url) {
          const { data } = await supabase.storage
            .from("resumes")
            .createSignedUrl(row.resume_url, 60 * 60)
          resume_signed_url = data?.signedUrl ?? null
        }

        if (row.cover_letter_url) {
          const { data } = await supabase.storage
            .from("resumes")
            .createSignedUrl(row.cover_letter_url, 60 * 60)
          cover_letter_signed_url = data?.signedUrl ?? null
        }

        return { ...row, resume_signed_url, cover_letter_signed_url }
      })
    )

    // Fallback: profile name/email for pre-migration-012 applications
    const missingIds = enriched.filter((r) => !r.student_name).map((r) => r.student_id)
    if (missingIds.length > 0) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", missingIds)
      const profileMap = Object.fromEntries((profiles ?? []).map((p) => [p.id, p]))
      enriched = enriched.map((r) =>
        r.student_name
          ? r
          : {
              ...r,
              student_name: profileMap[r.student_id]?.full_name ?? null,
              student_email: profileMap[r.student_id]?.email ?? null,
            }
      )
    }

    setApplications(enriched)
    setLoading(false)

    // ── Kick off ATS scoring for each application in parallel ──
    const loadingMap: Record<string, boolean> = {}
    enriched.forEach((a) => { loadingMap[a.id] = true })
    setAtsLoading(loadingMap)

    await Promise.all(
      enriched.map(async (app) => {
        try {
          const res = await fetch(`/api/applications/${app.id}/ats-score`)
          const data: ATSResult = await res.json()
          setAtsScores((prev) => ({ ...prev, [app.id]: data }))
        } catch {
          setAtsScores((prev) => ({ ...prev, [app.id]: null }))
        } finally {
          setAtsLoading((prev) => ({ ...prev, [app.id]: false }))
        }
      })
    )
  }

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      setAtsScores({})
      setAtsLoading({})
      setSortByScore(false)
      loadApplications()
    } else {
      setExpandedCoverLetter(null)
    }
  }

  async function handleAction(applicationId: string, status: string) {
    setActionLoading(applicationId + status)
    const res = await fetch(`/api/applications/${applicationId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      setApplications((prev) =>
        prev.map((a) => (a.id === applicationId ? { ...a, status } : a))
      )
    }
    setActionLoading(null)
  }

  function openConversation(app: Application) {
    setConvoApp(app)
    setOpen(false)       // close the applications panel first
    setConvoOpen(true)
  }

  // Sort applications by ML score when enabled
  const displayedApplications = sortByScore
    ? [...applications].sort((a, b) => {
        const scoreA = atsScores[a.id]?.score ?? 0
        const scoreB = atsScores[b.id]?.score ?? 0
        return scoreB - scoreA
      })
    : applications

  // Check if all scores are loaded
  const allScoresLoaded = applications.length > 0 && applications.every((a) => !atsLoading[a.id])

  return (
    <>
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer px-2 py-1 rounded-lg hover:bg-white/70 dark:hover:bg-secondary focus-visible:outline-none">
          <Users className="w-3.5 h-3.5" />
          <span>{applicationCount} {applicationCount === 1 ? "applicant" : "applicants"}</span>
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-4xl w-full max-h-[88vh] overflow-y-auto">
        <DialogHeader className="pb-4 border-b border-border">
          <DialogTitle className="font-display text-lg flex items-center gap-2">
            <ScanText className="w-5 h-5 text-[#6aa8e8]" />
            Applications —{" "}
            <span className="gradient-text-blue">{jobTitle}</span>
          </DialogTitle>
          {!loading && applications.length > 0 && (
            <div className="flex items-center justify-between mt-0.5">
              <p className="text-sm text-muted-foreground">
                {applications.length} {applications.length === 1 ? "application" : "applications"} · ML-powered ATS analysis
              </p>
              {allScoresLoaded && applications.length > 1 && (
                <button
                  onClick={() => setSortByScore((p) => !p)}
                  className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    sortByScore
                      ? "bg-[#6aa8e8]/15 text-[#1a6fb0] dark:text-[#8ec4f0] border border-[#6aa8e8]/30"
                      : "bg-secondary text-muted-foreground hover:text-foreground border border-transparent"
                  }`}
                >
                  <ArrowUpDown className="w-3 h-3" />
                  {sortByScore ? "Sorted by ML Score" : "Sort by ML Score"}
                </button>
              )}
            </div>
          )}
        </DialogHeader>

        {loading ? (
          <div className="py-20 flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-sm">Loading applications…</span>
          </div>
        ) : applications.length === 0 ? (
          <div className="py-20 flex flex-col items-center gap-3 text-center">
            <div className="w-14 h-14 bg-secondary rounded-2xl flex items-center justify-center">
              <Inbox className="w-7 h-7 text-muted-foreground" />
            </div>
            <p className="text-sm font-semibold text-foreground">No applications yet</p>
            <p className="text-xs text-muted-foreground">Applications will appear here once students apply.</p>
          </div>
        ) : (
          <div className="space-y-5 pt-2">
            {displayedApplications.map((app, i) => (
              <div
                key={app.id}
                className="border border-transparent dark:border-white/6 rounded-2xl p-5 space-y-4 bg-card"
              >
                {/* ── Header ── */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-gradient-to-br from-[#6aa8e8]/15 to-[#b5e0fa]/15 rounded-xl flex items-center justify-center shrink-0 text-base font-bold text-[#6aa8e8]">
                      {(app.student_name ?? "?")[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {app.student_name ?? "Unknown Student"}
                      </p>
                      {app.student_email && (
                        <p className="text-xs text-muted-foreground">{app.student_email}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {/* ML score badge (compact) — visible next to status */}
                    {atsScores[app.id] && !atsScores[app.id]?.reason && (
                      <span className={`flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${atsColor(atsScores[app.id]!.score).bg}`}>
                        <Sparkles className="w-2.5 h-2.5" />
                        {atsScores[app.id]!.score}%
                      </span>
                    )}
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_STYLES[app.status] ?? STATUS_STYLES.pending}`}>
                      {STATUS_LABELS[app.status] ?? app.status}
                    </span>
                    <span className="text-xs text-muted-foreground font-medium">#{i + 1}</span>
                  </div>
                </div>

                {/* ── ATS Score section ── */}
                <div className="bg-[#001840]/4 dark:bg-white/3 rounded-xl p-4 border border-transparent dark:border-white/6">
                  <div className="flex items-center gap-2 mb-3">
                    <ScanText className="w-3.5 h-3.5 text-[#6aa8e8]" />
                    <span className="text-xs font-semibold text-foreground uppercase tracking-wider">ML Resume Analysis</span>
                  </div>
                  <ATSBadge
                    result={atsScores[app.id]}
                    loading={atsLoading[app.id] ?? false}
                  />
                </div>

                {/* ── Meta row ── */}
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  {app.start_date && (
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-[#6aa8e8]" />
                      Available from{" "}
                      <strong className="text-foreground">
                        {new Date(app.start_date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </strong>
                    </span>
                  )}
                  {app.duration && (
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#6aa8e8]" />
                      Duration: <strong className="text-foreground">{app.duration}</strong>
                    </span>
                  )}
                  <span className="flex items-center gap-1.5 ml-auto">
                    Applied {new Date(app.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>

                {/* ── Documents ── */}
                <div className="flex flex-wrap gap-2">
                  {app.resume_signed_url ? (
                    <a
                      href={app.resume_signed_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs font-medium text-[#1a6fb0] dark:text-[#8ec4f0] bg-[#6aa8e8]/10 hover:bg-[#6aa8e8]/20 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Resume
                      <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  ) : app.resume_url ? (
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground bg-secondary px-3 py-1.5 rounded-lg">
                      <FileText className="w-3.5 h-3.5" />
                      Resume (unavailable)
                    </span>
                  ) : null}

                  {app.cover_letter_signed_url ? (
                    <a
                      href={app.cover_letter_signed_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs font-medium text-[#1a6fb0] dark:text-[#8ec4f0] bg-[#6aa8e8]/10 hover:bg-[#6aa8e8]/20 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Cover Letter (file)
                      <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  ) : app.cover_letter ? (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCoverLetter(expandedCoverLetter === app.id ? null : app.id)
                      }
                      className="flex items-center gap-1.5 text-xs font-medium text-[#1a6fb0] dark:text-[#8ec4f0] bg-[#6aa8e8]/10 hover:bg-[#6aa8e8]/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      {expandedCoverLetter === app.id ? "Hide" : "Read"} Cover Letter
                    </button>
                  ) : null}
                </div>

                {/* ── Cover letter text ── */}
                {expandedCoverLetter === app.id && app.cover_letter && (
                  <div className="bg-secondary rounded-xl p-4 text-sm text-foreground leading-relaxed whitespace-pre-line border border-border">
                    {app.cover_letter}
                  </div>
                )}

                {/* ── Action buttons ── */}
                <div className="flex items-center gap-2 pt-1 border-t border-border flex-wrap">
                  <span className="text-xs text-muted-foreground mr-1">Decision:</span>

                  <Button
                    size="sm"
                    disabled={app.status === "shortlisted" || actionLoading === app.id + "shortlisted"}
                    onClick={() => handleAction(app.id, "shortlisted")}
                    className="h-8 px-3 text-xs rounded-lg border border-[#6aa8e8] text-[#1a6fb0] dark:text-[#8ec4f0] bg-transparent hover:bg-[#6aa8e8]/10 disabled:opacity-40 cursor-pointer"
                  >
                    {actionLoading === app.id + "shortlisted" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    Invite to Interview
                  </Button>

                  <Button
                    size="sm"
                    disabled={app.status === "waitlisted" || actionLoading === app.id + "waitlisted"}
                    onClick={() => handleAction(app.id, "waitlisted")}
                    className="h-8 px-3 text-xs rounded-lg border border-[#8ec4f0] text-[#1a6fb0] dark:text-[#b5e0fa] bg-transparent hover:bg-[#8ec4f0]/10 disabled:opacity-40 cursor-pointer"
                  >
                    {actionLoading === app.id + "waitlisted" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <PauseCircle className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    Waitlist
                  </Button>

                  <Button
                    size="sm"
                    disabled={app.status === "rejected" || actionLoading === app.id + "rejected"}
                    onClick={() => handleAction(app.id, "rejected")}
                    className="h-8 px-3 text-xs rounded-lg border border-[#5b9fd4] text-[#1a6fb0] dark:text-[#6aa8e8] bg-transparent hover:bg-[#5b9fd4]/10 disabled:opacity-40 cursor-pointer"
                  >
                    {actionLoading === app.id + "rejected" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    Reject
                  </Button>

                  {/* Messages button — visible once an interview has been initiated */}
                  {app.status === "shortlisted" && (
                    <button
                      onClick={() => openConversation(app)}
                      className="ml-auto flex items-center gap-1.5 h-8 px-3 text-xs font-semibold text-[#1a6fb0] dark:text-[#8ec4f0] hover:text-[#1a6fb0] dark:hover:text-[#b5e0fa] bg-[#6aa8e8]/10 hover:bg-[#6aa8e8]/15 rounded-lg transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      View Messages
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>

    {/* Conversation dialog — opens when employer clicks "View Messages" */}
    {convoApp && (
      <InterviewConversation
        open={convoOpen}
        onOpenChange={(next) => {
          setConvoOpen(next)
          if (!next) setOpen(true) // re-open applications panel when conversation closes
        }}
        applicationId={convoApp.id}
        currentUserId={currentUserId}
        currentUserRole="employer"
        title={`${convoApp.student_name ?? "Applicant"} — ${jobTitle}`}
      />
    )}
    </>
  )
}

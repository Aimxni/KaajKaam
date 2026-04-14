"use client"

import { useState } from "react"
import {
  ScanText,
  Loader2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  FileText,
  GraduationCap,
  Briefcase,
  Lightbulb,
  Sparkles,
  CheckCircle2,
  XCircle,
} from "lucide-react"
import type { MLATSResult } from "@/lib/ml-scoring"

interface ResumeScorePreviewProps {
  jobId: string
  hasResume: boolean
}

function atsColor(score: number) {
  if (score >= 75) return { ring: "stroke-[#8ec4f0]", text: "text-[#8ec4f0]", label: "Strong Match", gradFrom: "#8ec4f0", gradTo: "#b5e0fa" }
  if (score >= 50) return { ring: "stroke-[#6aa8e8]", text: "text-[#6aa8e8]", label: "Partial Match", gradFrom: "#6aa8e8", gradTo: "#8ec4f0" }
  return               { ring: "stroke-[#5b9fd4]", text: "text-[#5b9fd4]", label: "Weak Match", gradFrom: "#5b9fd4", gradTo: "#6aa8e8" }
}

function ScoreRing({ score, size = 64 }: { score: number; size?: number }) {
  const r = (size - 8) / 2
  const circ = 2 * Math.PI * r
  const filled = (score / 100) * circ
  const colors = atsColor(score)

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={4} className="stroke-border/30 fill-none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} strokeWidth={4}
          className={`fill-none ${colors.ring}`}
          strokeDasharray={circ}
          strokeDashoffset={circ - filled}
          strokeLinecap="round"
        />
      </svg>
      <div className={`absolute inset-0 flex items-center justify-center font-black text-sm ${colors.text}`}>
        {score}%
      </div>
    </div>
  )
}

export function ResumeScorePreview({ jobId, hasResume }: ResumeScorePreviewProps) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<MLATSResult | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleCheck() {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch("/api/resume-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      })

      if (!res.ok) {
        setError("Could not analyse resume. Please try again.")
        setLoading(false)
        return
      }

      const data: MLATSResult = await res.json()
      setResult(data)
      setExpanded(true)
    } catch {
      setError("Network error — please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Not checked yet — show the trigger button
  if (!result && !loading) {
    return (
      <div className="mt-4">
        {!hasResume ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground p-3 rounded-xl bg-[#001840]/4 dark:bg-white/3 border border-transparent dark:border-white/6">
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>Upload a resume to check your match score</span>
          </div>
        ) : (
          <button
            onClick={handleCheck}
            className="flex items-center gap-2 w-full p-3 rounded-xl bg-gradient-to-r from-[#6aa8e8]/10 to-[#8ec4f0]/10 hover:from-[#6aa8e8]/20 hover:to-[#8ec4f0]/20 border border-[#6aa8e8]/20 hover:border-[#6aa8e8]/40 text-[#1a6fb0] dark:text-[#8ec4f0] transition-all cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6aa8e8]/20 to-[#8ec4f0]/20 flex items-center justify-center shrink-0">
              <ScanText className="w-4 h-4" />
            </div>
            <div className="flex-1 text-left">
              <span className="text-sm font-semibold block">Check Your Resume Match</span>
              <span className="text-[11px] text-muted-foreground">See how your resume scores with ML analysis</span>
            </div>
            <Sparkles className="w-4 h-4 opacity-60 group-hover:opacity-100 transition-opacity" />
          </button>
        )}
        {error && (
          <div className="flex items-center gap-2 mt-2 text-xs text-destructive">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            {error}
          </div>
        )}
      </div>
    )
  }

  // Loading state
  if (loading) {
    return (
      <div className="mt-4 p-4 rounded-xl bg-[#001840]/4 dark:bg-white/3 border border-transparent dark:border-white/6">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin text-[#6aa8e8]" />
          <div>
            <span className="font-medium text-foreground block">Analysing your resume…</span>
            <span className="text-xs">Running ML-powered skill matching</span>
          </div>
        </div>
      </div>
    )
  }

  // Result display
  if (!result) return null

  // Handle edge cases
  if (result.reason === "no_skills") {
    return (
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground p-3 rounded-xl bg-[#001840]/4 dark:bg-white/3">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        This job hasn&apos;t listed specific required skills — ATS scoring unavailable.
      </div>
    )
  }
  if (result.reason === "no_resume") {
    return (
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground p-3 rounded-xl bg-[#001840]/4 dark:bg-white/3">
        <FileText className="w-3.5 h-3.5 shrink-0" />
        Upload a resume to your profile first.
      </div>
    )
  }
  if (result.reason === "not_pdf") {
    return (
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground p-3 rounded-xl bg-[#001840]/4 dark:bg-white/3">
        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#6aa8e8]" />
        Upload your resume as PDF for ATS analysis.
      </div>
    )
  }
  if (result.reason) {
    return (
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground p-3 rounded-xl bg-[#001840]/4 dark:bg-white/3">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        Could not analyse your resume — please try re-uploading as a text-based PDF.
      </div>
    )
  }

  const colors = atsColor(result.score)

  return (
    <div className="mt-4 rounded-xl bg-gradient-to-br from-[#001840]/5 to-[#6aa8e8]/5 dark:from-white/3 dark:to-[#6aa8e8]/5 border border-[#6aa8e8]/15 dark:border-white/8 overflow-hidden">
      {/* Header with score */}
      <button
        onClick={() => setExpanded((p) => !p)}
        className="flex items-center gap-3 w-full p-4 text-left cursor-pointer outline-none"
      >
        <ScoreRing score={result.score} size={56} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`text-sm font-bold ${colors.text}`}>{colors.label}</span>
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium bg-white/5 dark:bg-white/5 px-1.5 py-0.5 rounded border border-white/10">
              <Sparkles className="w-2.5 h-2.5" />
              ML Score
            </span>
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            {result.matched.length} matched · {result.partial.length} partial · {result.missing.length} missing
          </div>
          {/* Badges */}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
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
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
        )}
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3">
          {/* Skill bars */}
          {result.skillSimilarities && result.skillSimilarities.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Skill Match Breakdown</p>
              {result.skillSimilarities
                .sort((a, b) => b.similarity - a.similarity)
                .map((sim) => (
                  <div key={sim.skill} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        {sim.category === "matched" ? (
                          <CheckCircle2 className="w-3 h-3 text-[#8ec4f0]" />
                        ) : sim.category === "partial" ? (
                          <AlertCircle className="w-3 h-3 text-[#6aa8e8]" />
                        ) : (
                          <XCircle className="w-3 h-3 text-muted-foreground" />
                        )}
                        <span className="font-medium text-foreground">{sim.skill}</span>
                      </div>
                      <span className={`font-bold text-[11px] ${
                        sim.similarity >= 0.55 ? "text-[#8ec4f0]" :
                        sim.similarity >= 0.30 ? "text-[#6aa8e8]" :
                        "text-muted-foreground"
                      }`}>
                        {Math.round(sim.similarity * 100)}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 dark:bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.round(sim.similarity * 100)}%`,
                          background: `linear-gradient(90deg, ${
                            sim.similarity >= 0.55 ? colors.gradFrom : "#5b9fd4"
                          }, ${
                            sim.similarity >= 0.55 ? colors.gradTo : "#6aa8e8"
                          })`,
                        }}
                      />
                    </div>
                    {sim.bestMatch !== sim.skill && (
                      <p className="text-[10px] text-muted-foreground">
                        matched via &ldquo;{sim.bestMatch}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
            </div>
          )}

          {/* Tips */}
          {result.tips && result.tips.length > 0 && (
            <div className="rounded-lg bg-[#001840]/4 dark:bg-white/3 p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6aa8e8] uppercase tracking-wider">
                <Lightbulb className="w-3 h-3" />
                Tips to Improve Your Score
              </div>
              {result.tips.map((tip, i) => (
                <p key={i} className="text-[11px] text-muted-foreground leading-relaxed">
                  💡 {tip}
                </p>
              ))}
            </div>
          )}

          {/* Re-check button */}
          <button
            onClick={handleCheck}
            disabled={loading}
            className="text-[11px] font-medium text-[#6aa8e8] hover:text-[#8ec4f0] transition-colors cursor-pointer"
          >
            ↻ Re-analyse resume
          </button>
        </div>
      )}
    </div>
  )
}

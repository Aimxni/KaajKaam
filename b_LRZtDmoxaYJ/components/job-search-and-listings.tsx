"use client"

import { useState, useRef, useEffect, useMemo, useCallback } from "react"
import { SaveJobButton } from "@/components/save-job-button"
import { ViewJob } from "@/components/view-job"
import { ApplyJob } from "@/components/apply-job"
import {
  Search,
  MapPin,
  Clock,
  ChevronDown,
  X,
  Briefcase,
  GraduationCap,
  SlidersHorizontal,
  Building2,
  Sparkles,
  ChevronRight,
  Send,
  CheckCircle2,
  Flame,
  Loader2,
} from "lucide-react"

/* ─── Filter option lists ─── */

const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Remote",
  "Hybrid",
] as const

const FIELDS = [
  "Computer Science",
  "Software Engineering",
  "Electrical Engineering",
  "Electronics Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Biomedical Engineering",
  "Aerospace Engineering",
  "Industrial Engineering",
  "Architecture",
  "Business Administration",
  "Accounting & Finance",
  "Marketing",
  "Economics",
  "Data Science & Analytics",
  "Cybersecurity",
  "Information Technology",
  "Graphic Design",
  "UX/UI Design",
  "Pharmacy",
  "Law",
  "Media & Communication",
  "Environmental Science",
  "Agriculture",
] as const

const LOCATIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
] as const

/* ─── Palette ─── */
const C = {
  lav1: "#b5dff5",
  lav2: "#bfcef5",
  lav3: "#a8c4ee",
  lav4: "#cce4f8",
  lav5: "#b8eaf8",
}

/* ─── Dropdown component ─── */

function FilterDropdown({
  label,
  icon: Icon,
  options,
  value,
  onChange,
}: {
  label: string
  icon: typeof Clock
  options: readonly string[]
  value: string
  onChange: (v: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((p) => !p)}
        className={`
          flex items-center gap-2 px-3 py-2 text-xs font-medium
          transition-all cursor-pointer glass-card text-black dark:text-white
          ${value ? "border-blue-400/50 shadow-[0_0_10px_rgba(100,180,255,0.2)]" : ""}
        `}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate max-w-[120px]">{value || label}</span>
        {value ? (
          <X
            className="w-3 h-3 shrink-0 hover:text-red-500 transition-colors"
            onClick={(e) => {
              e.stopPropagation()
              onChange("")
              setOpen(false)
            }}
          />
        ) : (
          <ChevronDown className={`w-3 h-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        )}
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1.5 z-50 min-w-[200px] max-h-[280px] overflow-y-auto
          rounded-xl border shadow-xl
          bg-white dark:bg-[#111b2e] border-gray-200 dark:border-white/10
          animate-in fade-in slide-in-from-top-2 duration-150
        ">
          <button
            onClick={() => { onChange(""); setOpen(false) }}
            className="w-full px-3.5 py-2 text-left text-xs text-gray-400 dark:text-white/40 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors border-b border-gray-100 dark:border-white/5"
          >
            All {label}s
          </button>
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => { onChange(opt); setOpen(false) }}
              className={`
                w-full px-3.5 py-2.5 text-left text-xs transition-colors
                ${value === opt
                  ? "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 font-semibold"
                  : "text-gray-700 dark:text-white/80 hover:bg-gray-50 dark:hover:bg-white/5"
                }
              `}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ─── Main export ─── */

export interface JobPosting {
  id: string
  title: string
  company_name: string
  location: string
  type: string
  stipend: string | null
  deadline: string | null
  description: string | null
  requirements: string | null
  required_skills?: string[]
  mlScore?: number
  created_at: string
}

interface Props {
  jobPostings: JobPosting[]
  applicationCount: number
  interviewCount: number
  appliedJobIds: string[]
  savedJobIds: string[]
  studentId: string
  existingResumeUrl: string | null
  locale: string
  hideFilters?: boolean
  scoresComputing?: boolean
}

export function JobSearchAndListings({
  jobPostings: initialJobPostings,
  applicationCount,
  interviewCount,
  appliedJobIds,
  savedJobIds,
  studentId,
  existingResumeUrl,
  locale,
  hideFilters = false,
  scoresComputing: initialScoresComputing = false,
}: Props) {
  const [query, setQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState("")
  const [fieldFilter, setFieldFilter] = useState("")
  const [locationFilter, setLocationFilter] = useState("")
  const [liveJobs, setLiveJobs] = useState<JobPosting[]>(initialJobPostings)
  const [isComputing, setIsComputing] = useState(initialScoresComputing)
  const [computeProgress, setComputeProgress] = useState(0)
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Sync server props when they change (e.g. normal navigation)
  useEffect(() => {
    setLiveJobs(initialJobPostings)
  }, [initialJobPostings])

  useEffect(() => {
    setIsComputing(initialScoresComputing)
    if (initialScoresComputing) setComputeProgress(0)
  }, [initialScoresComputing])

  // Animated progress bar: fills gradually toward 90%, then jumps to 100% when done
  useEffect(() => {
    if (!isComputing) {
      if (progressRef.current) clearInterval(progressRef.current)
      return
    }

    setComputeProgress(5)
    progressRef.current = setInterval(() => {
      setComputeProgress(prev => {
        // Ease toward 90% — fast at first, slowing down as it approaches
        if (prev >= 90) return prev
        const remaining = 90 - prev
        return prev + Math.max(0.5, remaining * 0.06)
      })
    }, 200)

    return () => {
      if (progressRef.current) clearInterval(progressRef.current)
    }
  }, [isComputing])

  // Poll /api/job-scores while scores are computing — no page refresh needed
  useEffect(() => {
    if (!isComputing) return

    const poll = async () => {
      try {
        const res = await fetch("/api/job-scores")
        const data = await res.json()
        if (!data.computing && data.jobs) {
          // Jump to 100% before showing results
          setComputeProgress(100)
          await new Promise(r => setTimeout(r, 400))

          const scored: JobPosting[] = data.jobs
          const filtered = hideFilters
            ? scored.filter((j: JobPosting) => (j.mlScore ?? 0) >= 60).sort((a: JobPosting, b: JobPosting) => (b.mlScore ?? 0) - (a.mlScore ?? 0))
            : scored
          setLiveJobs(filtered)
          setIsComputing(false)
        }
      } catch {
        // Silently retry on next interval
      }
    }

    const id = setInterval(poll, 3000)
    poll()
    return () => clearInterval(id)
  }, [isComputing, hideFilters])

  const appliedSet = new Set(appliedJobIds)
  const savedSet = new Set(savedJobIds)

  const jobPostings = liveJobs

  const activeFilterCount = [typeFilter, fieldFilter, locationFilter].filter(Boolean).length

  const filtered = useMemo(() => {
    let results = jobPostings

    if (query.trim()) {
      const q = query.toLowerCase()
      results = results.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company_name.toLowerCase().includes(q) ||
          (j.description ?? "").toLowerCase().includes(q) ||
          (j.requirements ?? "").toLowerCase().includes(q),
      )
    }

    if (typeFilter) {
      results = results.filter((j) =>
        j.type.toLowerCase().includes(typeFilter.toLowerCase()),
      )
    }

    if (fieldFilter) {
      const f = fieldFilter.toLowerCase()
      results = results.filter(
        (j) =>
          j.title.toLowerCase().includes(f) ||
          (j.description ?? "").toLowerCase().includes(f) ||
          (j.requirements ?? "").toLowerCase().includes(f),
      )
    }

    if (locationFilter) {
      const loc = locationFilter.toLowerCase()
      results = results.filter((j) =>
        j.location.toLowerCase().includes(loc),
      )
    }

    return results
  }, [jobPostings, query, typeFilter, fieldFilter, locationFilter])

  const clearAll = () => {
    setQuery("")
    setTypeFilter("")
    setFieldFilter("")
    setLocationFilter("")
  }

  return (
    <>
      {!hideFilters && (
        <>
          {/* ── Search bar ── */}
          <div className="glass-card p-1.5 mb-4">
            <div className="flex flex-col md:flex-row gap-1.5">
              <div className="flex-1 relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground dark:text-white/50" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Job title, keywords, or company"
                  className="w-full pl-10 pr-4 py-3 bg-transparent text-foreground dark:text-white placeholder:text-muted-foreground dark:placeholder:text-white/50 focus:outline-none text-sm"
                  style={{ fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)" }}
                />
              </div>
              <button
                onClick={clearAll}
                className="btn-gradient rounded-xl px-8 py-3 font-bold text-sm cursor-pointer transition-all dark:text-white whitespace-nowrap"
              >
                Search
              </button>
            </div>
          </div>

          {/* ── Filter chips ── */}
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-black dark:text-white mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-black dark:text-white" />
              Filters
            </div>
            <FilterDropdown label="Job Type" icon={Clock} options={JOB_TYPES} value={typeFilter} onChange={setTypeFilter} />
            <FilterDropdown label="Field" icon={GraduationCap} options={FIELDS} value={fieldFilter} onChange={setFieldFilter} />
            <FilterDropdown label="Location" icon={MapPin} options={LOCATIONS} value={locationFilter} onChange={setLocationFilter} />
            {activeFilterCount > 0 && (
              <button
                onClick={clearAll}
                className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-full
                  bg-black/5 dark:bg-white/10 text-black dark:text-white
                  border border-black/10 dark:border-white/20
                  hover:bg-black/10 dark:hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
                Clear {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}
              </button>
            )}
          </div>
        </>
      )}

      {/* ── Job listings ── */}
      <div className="glass-card p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(26, 95, 180, 0.14)" }}
            >
              <Sparkles className="w-4 h-4" style={{ color: "#1a5fb4" }} />
            </div>
            <h2
              className="font-bold tracking-tight text-base"
              style={{ fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)" }}
            >
              {activeFilterCount > 0 ? "Filtered Results" : hideFilters ? "Recommended Internships" : "All Jobs"}
            </h2>
          </div>
        </div>

        {/* Quick chips */}
        <div className="flex items-center gap-2 mb-5 flex-wrap">
          <span
            className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full text-[#001840] dark:text-white"
            style={{ background: `${C.lav1}30`, border: `1px solid ${C.lav1}50` }}
          >
            <Sparkles className="w-3 h-3" />
            {activeFilterCount > 0
              ? `${filtered.length} of ${jobPostings.length} roles`
              : `${filtered.length} open roles`
            }
          </span>
          {applicationCount > 0 && (
            <span
              className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full text-[#001840] dark:text-white"
              style={{ background: `${C.lav3}30`, border: `1px solid ${C.lav3}50` }}
            >
              <Send className="w-3 h-3" />
              {applicationCount} applied
            </span>
          )}
          {interviewCount > 0 && (
            <span
              className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full text-[#001840] dark:text-white"
              style={{ background: `${C.lav3}30`, border: `1px solid ${C.lav3}50` }}
            >
              <CheckCircle2 className="w-3 h-3" />
              {interviewCount} interview{interviewCount !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {/* Cards */}
        {isComputing ? (
          <div className="flex flex-col items-center justify-center py-14 px-6">
            {/* Icon */}
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
              style={{ background: `${C.lav1}25`, border: `1px solid ${C.lav1}35` }}
            >
              <Sparkles className="w-6 h-6 text-blue-500 dark:text-blue-400" />
            </div>

            {/* Status text */}
            <p className="font-semibold text-sm mb-1 text-foreground">
              {computeProgress < 100 ? "Analyzing your resume…" : "Done!"}
            </p>
            <p className="text-xs text-muted-foreground dark:text-white/60 mb-5">
              {computeProgress < 40
                ? "Extracting skills and experience"
                : computeProgress < 75
                ? "Matching with open positions"
                : computeProgress < 100
                ? "Computing match scores"
                : "Loading your results"}
            </p>

            {/* Progress bar */}
            <div className="w-full max-w-xs">
              <div className="h-2 rounded-full bg-blue-100 dark:bg-white/8 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300 ease-out"
                  style={{
                    width: `${computeProgress}%`,
                    background: "linear-gradient(90deg, #3b82f6, #1a5fb4)",
                  }}
                />
              </div>
              <p className="text-[11px] text-muted-foreground dark:text-white/50 text-center mt-2">
                {Math.round(computeProgress)}%
              </p>
            </div>
          </div>
        ) : filtered.length > 0 ? (
          <div className="space-y-2.5">
            {filtered.map((internship) => (
              <div
                key={internship.id}
                className="relative p-4 border border-blue-200 dark:border-white/6 rounded-xl hover:border-blue-300 dark:hover:border-white/15 hover:bg-white/2 dark:hover:bg-white/2 transition-all"
              >
                <ViewJob
                  jobId={internship.id}
                  title={internship.title}
                  companyName={internship.company_name}
                  location={internship.location}
                  type={internship.type}
                  stipend={internship.stipend ?? null}
                  deadline={internship.deadline ?? null}
                  description={internship.description ?? null}
                  requirements={internship.requirements ?? null}
                  postedAt={internship.created_at}
                  studentId={studentId}
                  existingResumeUrl={existingResumeUrl}
                  alreadyApplied={appliedSet.has(internship.id)}
                />

                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: `${C.lav4}22`, border: `1px solid ${C.lav4}25` }}
                    >
                      <Building2 className="w-4.5 h-4.5" style={{ color: C.lav2 }} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-sm leading-snug flex items-center flex-wrap gap-2">
                          {internship.title}
                          {internship.mlScore !== undefined && (
                            <span className="inline-flex items-center gap-1 text-[9px] font-black px-1.5 py-0.5 rounded-full tracking-wide shrink-0 text-blue-800 dark:text-blue-300 bg-blue-100 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/20">
                              <Sparkles className="w-2.5 h-2.5" />
                              {internship.mlScore}% Match
                            </span>
                          )}
                        </h3>
                        {(() => {
                          const ageHours = (Date.now() - new Date(internship.created_at).getTime()) / 3600000
                          if (ageHours < 72)
                            return (
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full tracking-wide shrink-0 text-[#001840] dark:text-white bg-[#b5dff5] dark:bg-blue-400/20">
                                NEW
                              </span>
                            )
                          return null
                        })()}
                        {internship.deadline && (() => {
                          const daysLeft = Math.ceil((new Date(internship.deadline).getTime() - Date.now()) / 86400000)
                          if (daysLeft > 0 && daysLeft <= 5)
                            return (
                              <span
                                className="flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 text-[#001840] dark:text-white"
                                style={{ background: `${C.lav3}30`, border: `1px solid ${C.lav3}50` }}
                              >
                                <Flame className="w-2.5 h-2.5" />
                                {daysLeft}d left
                              </span>
                            )
                          if (daysLeft > 5 && daysLeft <= 10)
                            return (
                              <span
                                className="text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 text-[#001840] dark:text-white"
                                style={{ background: `${C.lav2}30` }}
                              >
                                {daysLeft}d left
                              </span>
                            )
                          return null
                        })()}
                        {appliedSet.has(internship.id) && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-400/15">
                            ✓ Applied
                          </span>
                        )}
                      </div>
                      <p className="text-muted-foreground dark:text-white/80 text-xs mt-0.5">
                        {internship.company_name}
                      </p>
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground dark:text-white/70">
                          <MapPin className="w-3 h-3" />
                          {internship.location}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground dark:text-white/70">
                          <Clock className="w-3 h-3" />
                          {internship.type}
                        </span>
                        {internship.stipend && (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full text-[#001840] dark:text-white bg-[#a8c4ee] dark:bg-blue-400/20">
                            {internship.stipend}
                          </span>
                        )}
                      </div>
                      {internship.description && (
                        <p className="text-xs text-muted-foreground dark:text-white/70 mt-2 line-clamp-2 max-w-xs">
                          {internship.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0 relative z-10">
                    <div className="flex items-center gap-1.5">
                      <SaveJobButton
                        jobId={internship.id}
                        initialSaved={savedSet.has(internship.id)}
                      />
                      <span className="text-xs text-muted-foreground dark:text-white/70 whitespace-nowrap">
                        {new Date(internship.created_at).toLocaleDateString(locale, { day: "numeric", month: "short" })}
                      </span>
                    </div>
                    <ApplyJob
                      jobId={internship.id}
                      jobTitle={internship.title}
                      companyName={internship.company_name}
                      location={internship.location}
                      studentId={studentId}
                      existingResumeUrl={existingResumeUrl}
                      alreadyApplied={appliedSet.has(internship.id)}
                    />
                    <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground/50 dark:text-white/50">
                      Click card to view details <ChevronRight className="w-2.5 h-2.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: `${C.lav2}18`, border: `1px solid ${C.lav2}20` }}
            >
              {activeFilterCount > 0 ? (
                <Search className="w-6 h-6" style={{ color: C.lav2 }} />
              ) : (
                <Briefcase className="w-6 h-6" style={{ color: C.lav2 }} />
              )}
            </div>
            <p className="font-semibold text-sm mb-1">
              {activeFilterCount > 0 ? "No matching jobs found" : "No internships yet"}
            </p>
            <p className="text-xs text-muted-foreground dark:text-white/70">
              {activeFilterCount > 0
                ? "Try adjusting your filters or search terms."
                : "Check back soon — new opportunities will appear here."
              }
            </p>
          </div>
        )}
      </div>
    </>
  )
}

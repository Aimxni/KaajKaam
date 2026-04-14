"use client"

import { SaveJobButton } from "@/components/save-job-button"
import type { JobPosting } from "@/components/job-search-filters"
import {
  MapPin,
  Clock,
  Building2,
  Sparkles,
  ChevronRight,
  Send,
  CheckCircle2,
  Flame,
  Briefcase,
  Search,
} from "lucide-react"

/* ─── Palette ─── */
const C = {
  lav1: "#b5dff5",
  lav2: "#bfcef5",
  lav3: "#a8c4ee",
  lav4: "#cce4f8",
  lav5: "#b8eaf8",
}

interface FilteredJobListingsProps {
  filteredJobs: JobPosting[]
  allJobsCount: number
  activeFilters: number
  applicationCount: number
  interviewCount: number
  appliedJobIds: string[]
  savedJobIds: string[]
  studentId: string
  existingResumeUrl: string | null
  locale: string
}

export function FilteredJobListings({
  filteredJobs,
  allJobsCount,
  activeFilters,
  applicationCount,
  interviewCount,
  appliedJobIds,
  savedJobIds,
  studentId,
  existingResumeUrl,
  locale,
}: FilteredJobListingsProps) {
  const appliedSet = new Set(appliedJobIds)
  const savedSet = new Set(savedJobIds)

  return (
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
            {activeFilters > 0 ? "Filtered Results" : "Recommended Internships"}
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
          {activeFilters > 0
            ? `${filteredJobs.length} of ${allJobsCount} roles`
            : `${filteredJobs.length} open roles`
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

      {/* Job cards */}
      {filteredJobs.length > 0 ? (
        <div className="space-y-2.5">
          {filteredJobs.map((internship) => (
            <div
              key={internship.id}
              className="relative p-4 border border-blue-200 dark:border-white/6 rounded-xl hover:border-blue-300 dark:hover:border-white/15 hover:bg-white/2 dark:hover:bg-white/2 transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `${C.lav4}22`, border: `1px solid ${C.lav4}25` }}
                  >
                    <Building2 className="w-4.5 h-4.5" style={{ color: C.lav2 }} />
                  </div>
                  <div className="min-w-0">
                    {/* Title + badges */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-sm leading-snug">
                        {internship.title}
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
                      {new Date(internship.created_at).toLocaleDateString(
                        locale,
                        { day: "numeric", month: "short" },
                      )}
                    </span>
                  </div>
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
            {activeFilters > 0 ? (
              <Search className="w-6 h-6" style={{ color: C.lav2 }} />
            ) : (
              <Briefcase className="w-6 h-6" style={{ color: C.lav2 }} />
            )}
          </div>
          <p className="font-semibold text-sm mb-1">
            {activeFilters > 0 ? "No matching jobs found" : "No internships yet"}
          </p>
          <p className="text-xs text-muted-foreground dark:text-white/70">
            {activeFilters > 0
              ? "Try adjusting your filters or search terms."
              : "Check back soon — new opportunities will appear here."
            }
          </p>
        </div>
      )}
    </div>
  )
}

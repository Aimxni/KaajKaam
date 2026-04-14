"use client"

import { useState, useEffect, useCallback } from "react"
import { Bookmark, X, MapPin, Clock, Building2, Trash2, ExternalLink } from "lucide-react"

interface SavedJob {
  id: string
  job_id: string
  created_at: string
  job_postings: {
    id: string
    title: string
    company_name: string
    location: string
    type: string
    stipend: string | null
    deadline: string | null
    description: string | null
    created_at: string
  }
}

interface SavedJobsPanelProps {
  savedCount: number
}

/* ─── Palette ─── */
const C = {
  lav1: "#b5dff5",
  lav2: "#bfcef5",
  lav3: "#a8c4ee",
  lav4: "#cce4f8",
  lav5: "#b8eaf8",
}

export function SavedJobsPanel({ savedCount: initialCount }: SavedJobsPanelProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([])
  const [loading, setLoading] = useState(false)
  const [count, setCount] = useState(initialCount)

  const fetchSavedJobs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/saved-jobs")
      const data = await res.json()
      setSavedJobs(data.savedJobs ?? [])
      setCount(data.savedJobs?.length ?? 0)
    } catch (e) {
      console.error("Failed to fetch saved jobs:", e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isOpen) fetchSavedJobs()
  }, [isOpen, fetchSavedJobs])

  // Listen for save-job-toggled custom events from SaveJobButton
  useEffect(() => {
    const handler = () => {
      setCount(prev => {
        // We'll refetch to get accurate count
        fetch("/api/saved-jobs")
          .then(r => r.json())
          .then(d => {
            setCount(d.savedJobs?.length ?? 0)
            if (isOpen) setSavedJobs(d.savedJobs ?? [])
          })
        return prev
      })
    }
    window.addEventListener("saved-jobs-changed", handler)
    return () => window.removeEventListener("saved-jobs-changed", handler)
  }, [isOpen])

  const unsaveJob = async (jobId: string) => {
    try {
      await fetch(`/api/saved-jobs?jobId=${jobId}`, { method: "DELETE" })
      setSavedJobs(prev => prev.filter(sj => sj.job_id !== jobId))
      setCount(prev => Math.max(0, prev - 1))
      window.dispatchEvent(new CustomEvent("saved-jobs-changed"))
    } catch (e) {
      console.error("Failed to unsave:", e)
    }
  }

  return (
    <>
      {/* ── Clickable stat card (rendered in sidebar) ── */}
      <button
        onClick={() => setIsOpen(true)}
        className="stat-card-lav w-full text-left cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
        style={{ background: C.lav3 }}
      >
        <div className="w-8 h-8 rounded-lg bg-black/10 flex items-center justify-center mb-3">
          <Bookmark className="w-4 h-4 text-black/60" />
        </div>
        <div
          className="text-black font-black mb-0.5"
          style={{
            fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)",
            fontSize: "clamp(22px, 3vw, 30px)",
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          {count}
        </div>
        <div className="text-black/50 text-[11px] font-medium leading-tight">
          Saved Jobs
        </div>
      </button>

      {/* ── Modal overlay ── */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />

          {/* Panel */}
          <div
            className="relative w-full max-w-2xl max-h-[80vh] rounded-2xl overflow-hidden shadow-2xl
              bg-white dark:bg-[#0f1729] border border-gray-200 dark:border-white/10
              flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-300"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-white/8">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${C.lav3}30` }}
                >
                  <Bookmark className="w-5 h-5" style={{ color: C.lav2 }} />
                </div>
                <div>
                  <h2
                    className="font-bold text-lg text-gray-900 dark:text-white"
                    style={{ fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)" }}
                  >
                    Saved Jobs
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-white/50">
                    {count} {count === 1 ? "position" : "positions"} bookmarked
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center
                  hover:bg-gray-100 dark:hover:bg-white/8 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 text-gray-500 dark:text-white/50" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : savedJobs.length === 0 ? (
                <div className="py-16 text-center">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{
                      background: `${C.lav2}18`,
                      border: `1px solid ${C.lav2}20`,
                    }}
                  >
                    <Bookmark className="w-6 h-6" style={{ color: C.lav2 }} />
                  </div>
                  <p className="font-semibold text-sm mb-1 text-gray-900 dark:text-white">
                    No saved jobs yet
                  </p>
                  <p className="text-xs text-gray-500 dark:text-white/50">
                    Click the bookmark icon on any job posting to save it for later
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedJobs.map((sj) => {
                    const job = sj.job_postings
                    if (!job) return null

                    const savedDate = new Date(sj.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })

                    return (
                      <div
                        key={sj.id}
                        className="group p-4 rounded-xl border transition-all
                          border-gray-200 dark:border-white/8
                          hover:border-blue-300 dark:hover:border-white/15
                          bg-white dark:bg-white/[0.02]
                          hover:bg-blue-50/50 dark:hover:bg-white/[0.04]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex gap-3 min-w-0">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                              style={{
                                background: `${C.lav4}22`,
                                border: `1px solid ${C.lav4}25`,
                              }}
                            >
                              <Building2 className="w-4 h-4" style={{ color: C.lav2 }} />
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-semibold text-sm text-gray-900 dark:text-white leading-snug">
                                {job.title}
                              </h3>
                              <p className="text-xs text-gray-500 dark:text-white/60 mt-0.5">
                                {job.company_name}
                              </p>
                              <div className="flex items-center gap-3 mt-2 flex-wrap">
                                <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-white/50">
                                  <MapPin className="w-3 h-3" />
                                  {job.location}
                                </span>
                                <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-white/50">
                                  <Clock className="w-3 h-3" />
                                  {job.type}
                                </span>
                                {job.stipend && (
                                  <span className="text-xs font-bold px-2 py-0.5 rounded-full text-[#001840] dark:text-white bg-[#a8c4ee]/30 dark:bg-blue-400/20">
                                    {job.stipend}
                                  </span>
                                )}
                              </div>
                              {job.description && (
                                <p className="text-xs text-gray-400 dark:text-white/40 mt-2 line-clamp-2">
                                  {job.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-2 shrink-0">
                            <span className="text-[10px] text-gray-400 dark:text-white/40 whitespace-nowrap">
                              Saved {savedDate}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => unsaveJob(sj.job_id)}
                                className="w-7 h-7 rounded-lg flex items-center justify-center
                                  opacity-0 group-hover:opacity-100 transition-opacity
                                  hover:bg-red-50 dark:hover:bg-red-500/10
                                  text-gray-400 hover:text-red-500 dark:text-white/40 dark:hover:text-red-400
                                  cursor-pointer"
                                title="Remove from saved"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

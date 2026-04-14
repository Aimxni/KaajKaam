"use client"

import { useState } from "react"
import {
  Briefcase,
  Clock,
  CheckCircle2,
  XCircle,
  PauseCircle,
  MapPin,
  ChevronDown,
  ChevronUp,
} from "lucide-react"

/* ─── Palette ─── */
const C = {
  lav2: "#bfcef5",
  lav4: "#cce4f8",
}

interface ApplicationCardProps {
  app: {
    id: string
    job_id: string
    status: string
    created_at: string
    job_title: string
    company_name: string
    location: string | null
    type: string | null
    stipend: string | null
    deadline: string | null
    description: string | null
    requirements: string | null
  }
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: typeof Clock }> = {
  pending:     { label: "Under Review",      color: "text-blue-500 dark:text-blue-400",    bg: "bg-blue-100/60 dark:bg-blue-400/10 border-blue-200 dark:border-blue-400/20",  icon: Clock },
  reviewed:    { label: "Reviewed",          color: "text-sky-500 dark:text-sky-400",      bg: "bg-sky-100/60 dark:bg-sky-400/10 border-sky-200 dark:border-sky-400/20",    icon: CheckCircle2 },
  shortlisted: { label: "Interview Invited", color: "text-emerald-600 dark:text-cyan-400", bg: "bg-emerald-100/60 dark:bg-cyan-400/10 border-emerald-200 dark:border-cyan-400/20", icon: CheckCircle2 },
  waitlisted:  { label: "Waitlisted",        color: "text-amber-500 dark:text-blue-300",   bg: "bg-amber-100/60 dark:bg-blue-300/10 border-amber-200 dark:border-blue-300/20",  icon: PauseCircle },
  rejected:    { label: "Not Selected",      color: "text-red-500 dark:text-red-400",      bg: "bg-red-100/60 dark:bg-red-400/10 border-red-200 dark:border-red-400/20",    icon: XCircle },
}

export function ApplicationCard({ app }: ApplicationCardProps) {
  const [expanded, setExpanded] = useState(false)

  const cfg = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.pending
  const StatusIcon = cfg.icon
  const isShortlisted = app.status === "shortlisted"

  return (
    <div
      onClick={() => setExpanded((p) => !p)}
      className={`p-4 rounded-xl border transition-all cursor-pointer ${
        isShortlisted
          ? "border-emerald-200 bg-emerald-50/50 dark:border-cyan-400/20 dark:bg-cyan-400/5"
          : "border-gray-200/60 dark:border-white/8 bg-transparent"
      } hover:border-blue-300 dark:hover:border-white/15`}
    >
      <div className="flex items-start justify-between gap-4">
        {/* Left: company info */}
        <div className="flex gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: `${C.lav4}22`,
              border: `1px solid ${C.lav4}25`,
            }}
          >
            <Briefcase className="w-4 h-4" style={{ color: C.lav2 }} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-gray-900 dark:text-white leading-snug">
                {app.job_title}
              </h3>
              {expanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-gray-400 dark:text-white/50 shrink-0" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 dark:text-white/50 shrink-0" />
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-white/60 mt-0.5">
              {app.company_name}
            </p>
            <div className="flex items-center gap-3 mt-2 flex-wrap text-[11px] text-gray-600 dark:text-white">
              {app.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-gray-500 dark:text-white border border-gray-300 dark:border-white/40 rounded-sm p-[1px]" />
                  {app.location}
                </span>
              )}
              {app.type && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-gray-500 dark:text-white" />
                  {app.type}
                </span>
              )}
              {app.stipend && (
                <span className="font-bold px-1.5 py-0.5 rounded-full bg-[#a8c4ee]/20 dark:bg-blue-400/15 text-[#001840] dark:text-white">
                  {app.stipend}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: status + date */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${cfg.color} ${cfg.bg}`}>
            <StatusIcon className="w-3 h-3" />
            {cfg.label}
          </span>
          <span className="text-[10px] text-gray-400 dark:text-white/40">
            Applied{" "}
            {new Date(app.created_at).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* ── Expandable job description ── */}
      {expanded && (app.description || app.requirements || app.deadline) && (
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/8 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          {app.description && (
            <div>
              <p className="text-[11px] font-semibold text-gray-500 dark:text-white/50 uppercase tracking-wider mb-1.5">
                Job Description
              </p>
              <p className="text-xs text-gray-700 dark:text-white/80 leading-relaxed whitespace-pre-line">
                {app.description}
              </p>
            </div>
          )}
          {app.requirements && (
            <div>
              <p className="text-[11px] font-semibold text-gray-500 dark:text-white/50 uppercase tracking-wider mb-1.5">
                Requirements
              </p>
              <p className="text-xs text-gray-700 dark:text-white/80 leading-relaxed whitespace-pre-line">
                {app.requirements}
              </p>
            </div>
          )}
          {app.deadline && (
            <div className="flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-white/50">
              <Clock className="w-3 h-3" />
              Deadline:{" "}
              <span className="font-semibold text-gray-700 dark:text-white/80">
                {new Date(app.deadline).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

"use client"

import React, { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { ApplyJob } from "@/components/apply-job"
import { ResumeScorePreview } from "@/components/resume-score-preview"
import {
  Building2,
  MapPin,
  Clock,
  CalendarDays,
  Banknote,
  ChevronRight,
  ListChecks,
  FileText,
} from "lucide-react"

interface ViewJobProps {
  jobId: string
  title: string
  companyName: string
  location: string
  type: string
  stipend: string | null
  deadline: string | null
  description: string | null
  requirements: string | null
  postedAt: string
  studentId: string
  existingResumeUrl: string | null
  alreadyApplied: boolean
}

export function ViewJob({
  jobId,
  title,
  companyName,
  location,
  type,
  stipend,
  deadline,
  description,
  requirements,
  postedAt,
  studentId,
  existingResumeUrl,
  alreadyApplied,
}: ViewJobProps) {
  const [open, setOpen] = useState(false)
  const viewedRef = React.useRef(false)

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next && !viewedRef.current) {
      viewedRef.current = true
      fetch(`/api/jobs/${jobId}/view`, { method: "POST" })
    }
  }

  const deadlineDate = deadline
    ? new Date(deadline).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : null

  const isDeadlineSoon =
    deadline ? (new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24) <= 7 : false

  const requirementsList = requirements
    ? requirements.split("\n").map((r) => r.trim()).filter(Boolean)
    : []

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {/* Invisible overlay covering the card — actual card markup lives in the parent */}
        <button
          className="absolute inset-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
          aria-label={`View details for ${title} at ${companyName}`}
        />
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">{title} — {companyName}</DialogTitle>
        </DialogHeader>

        {/* Hero */}
        <div className="flex items-start gap-4 pb-5 border-b border-border">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-500/35 to-cyan-500/30 rounded-2xl flex items-center justify-center shrink-0">
            <Building2 className="w-7 h-7 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-display text-xl font-bold text-foreground leading-tight">{title}</h2>
            <p className="text-sm text-muted-foreground mt-0.5">{companyName}</p>

            {/* Meta pills */}
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="flex items-center gap-1.5 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 px-2.5 py-1 rounded-full">
                <MapPin className="w-3 h-3 text-blue-500 dark:text-blue-400" />
                {location}
              </span>
              <span className="flex items-center gap-1.5 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 px-2.5 py-1 rounded-full">
                <Clock className="w-3 h-3 text-blue-500 dark:text-blue-400" />
                {type}
              </span>
              {stipend && (
                <span className="flex items-center gap-1.5 text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2.5 py-1 rounded-full">
                  <Banknote className="w-3 h-3" />
                  {stipend}
                </span>
              )}
              {deadlineDate && (
                <span className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${
                  isDeadlineSoon
                    ? "bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-500 font-semibold"
                    : "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200"
                }`}>
                  <CalendarDays className="w-3 h-3" />
                  Apply by {deadlineDate}
                  {isDeadlineSoon && " · Closing soon!"}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {description && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-500" />
              <h3 className="font-display text-sm font-bold text-foreground tracking-tight">About this role</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
              {description}
            </p>
          </div>
        )}

        {/* Requirements */}
        {requirementsList.length > 0 && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-blue-500" />
              <h3 className="font-display text-sm font-bold text-foreground tracking-tight">What we&apos;re looking for</h3>
            </div>
            <ul className="space-y-2">
              {requirementsList.map((req, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <ChevronRight className="w-3.5 h-3.5 text-blue-500 mt-0.5 shrink-0" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!description && !requirements && (
          <p className="text-sm text-muted-foreground py-2 italic">No additional details provided for this posting.</p>
        )}

        {/* ML Resume Match Preview */}
        <ResumeScorePreview
          jobId={jobId}
          hasResume={!!existingResumeUrl}
        />

        {/* Posted date */}
        <p className="text-xs text-muted-foreground pt-1 border-t border-border">
          Posted {new Date(postedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
        </p>

        {/* Apply CTA */}
        <div className="pt-1">
          <ApplyJob
            jobId={jobId}
            jobTitle={title}
            companyName={companyName}
            location={location}
            studentId={studentId}
            existingResumeUrl={existingResumeUrl}
            alreadyApplied={alreadyApplied}
            fullWidth
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

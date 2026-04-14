"use client"

import { useState, useTransition } from "react"
import { Bookmark } from "lucide-react"

interface SaveJobButtonProps {
  jobId: string
  initialSaved: boolean
  onToggle?: (jobId: string, saved: boolean) => void
}

export function SaveJobButton({ jobId, initialSaved, onToggle }: SaveJobButtonProps) {
  const [saved, setSaved] = useState(initialSaved)
  const [isPending, startTransition] = useTransition()

  const toggle = () => {
    startTransition(async () => {
      try {
        if (saved) {
          await fetch(`/api/saved-jobs?jobId=${jobId}`, { method: "DELETE" })
          setSaved(false)
          onToggle?.(jobId, false)
          window.dispatchEvent(new CustomEvent("saved-jobs-changed"))
        } else {
          await fetch("/api/saved-jobs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jobId }),
          })
          setSaved(true)
          onToggle?.(jobId, true)
          window.dispatchEvent(new CustomEvent("saved-jobs-changed"))
        }
      } catch (e) {
        console.error("Failed to toggle save:", e)
      }
    })
  }

  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        toggle()
      }}
      disabled={isPending}
      title={saved ? "Unsave job" : "Save job"}
      className={`
        group relative w-8 h-8 rounded-lg flex items-center justify-center
        transition-all duration-200 cursor-pointer
        ${saved
          ? "bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400"
          : "bg-transparent hover:bg-gray-100 dark:hover:bg-white/8 text-gray-400 dark:text-white/40 hover:text-gray-600 dark:hover:text-white/70"
        }
        ${isPending ? "opacity-50 cursor-wait" : ""}
      `}
    >
      <Bookmark
        className={`w-4 h-4 transition-transform duration-200 ${saved ? "fill-current scale-110" : "group-hover:scale-110"}`}
      />
      {/* Pulse animation on save */}
      {saved && (
        <span className="absolute inset-0 rounded-lg animate-ping opacity-20 bg-blue-400 dark:bg-blue-500 pointer-events-none" style={{ animationIterationCount: 1, animationDuration: "0.4s" }} />
      )}
    </button>
  )
}

"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { FileText, Upload, CheckCircle, AlertCircle, Trash2, ExternalLink, ChevronRight, Loader2 } from "lucide-react"
import { translations } from "@/lib/translations"
import type { Lang } from "@/lib/translations"

type UploadStep = "idle" | "uploading" | "saving" | "done"

const STEP_LABELS: Record<UploadStep, string> = {
  idle: "",
  uploading: "Uploading resume...",
  saving: "Saving to profile...",
  done: "All done!",
}

const STEPS_ORDER: UploadStep[] = ["uploading", "saving", "done"]

const MAX_FILE_SIZE_MB = 5
const ACCEPTED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]
const ACCEPTED_EXTENSIONS = ".pdf,.doc,.docx"

interface ResumeUploadProps {
  userId: string
  currentResumeUrl: string | null
  lang?: Lang
}

export function ResumeUpload({ userId, currentResumeUrl, lang = "en" }: ResumeUploadProps) {
  const router = useRouter()
  const T = translations[lang]
  const [open, setOpen] = useState(false)
  const [resumeUrl, setResumeUrl] = useState<string | null>(currentResumeUrl)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [uploadStep, setUploadStep] = useState<UploadStep>("idle")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const hasResume = !!resumeUrl

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null)
    setSuccess(false)
    const file = e.target.files?.[0]
    if (!file) return

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError(T.errFileType)
      return
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`${T.errFileSize} ${MAX_FILE_SIZE_MB}MB.`)
      return
    }
    setSelectedFile(file)
  }

  async function handleUpload() {
    if (!selectedFile) return
    setUploading(true)
    setError(null)
    setProgress(10)
    setUploadStep("uploading")

    const ext = selectedFile.name.split(".").pop()
    const filePath = `${userId}/resume.${ext}`

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(filePath, selectedFile, { upsert: true })

    if (uploadError) {
      setError(uploadError.message)
      setUploading(false)
      setProgress(0)
      setUploadStep("idle")
      return
    }

    setProgress(40)
    setUploadStep("saving")

    // Get a signed URL valid for 1 year (students can view their own resume)
    const { data: signedData, error: signedError } = await supabase.storage
      .from("resumes")
      .createSignedUrl(filePath, 60 * 60 * 24 * 365)

    if (signedError) {
      setError(T.errPreviewLink)
      setUploading(false)
      setProgress(0)
      setUploadStep("idle")
      return
    }

    // Store the file path (not the signed URL) in the profile so we can regenerate links
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ resume_url: filePath, updated_at: new Date().toISOString() })
      .eq("id", userId)

    if (profileError) {
      setError(profileError.message)
      setUploading(false)
      setProgress(0)
      setUploadStep("idle")
      return
    }

    // Delete stale cached scores/text from old resume so the dashboard
    // shows the "computing" banner instead of reading outdated data
    await Promise.all([
      supabase.storage.from("resumes").remove([`${userId}/job_scores.json`]),
      supabase.storage.from("resumes").remove([`${userId}/resume_text.txt`]),
    ])

    setProgress(100)
    setUploadStep("done")
    setResumeUrl(filePath)
    setSuccess(true)
    setUploading(false)
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ""

    // Refresh immediately so old jobs disappear and the "computing" banner shows
    router.refresh()

    // Fire-and-forget: extract text + compute job scores in the background
    fetch("/api/extract-resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resumePath: filePath }),
    })
      .then(() => router.refresh())
      .catch(e => console.error("Failed to trigger extraction:", e))
  }

  async function handleDelete() {
    if (!resumeUrl) return
    setError(null)

    const { error: deleteError } = await supabase.storage
      .from("resumes")
      .remove([resumeUrl])

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    await supabase
      .from("profiles")
      .update({ resume_url: null, updated_at: new Date().toISOString() })
      .eq("id", userId)

    setResumeUrl(null)
    setSuccess(false)
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  async function handleViewResume() {
    if (!resumeUrl) return
    const { data } = await supabase.storage
      .from("resumes")
      .createSignedUrl(resumeUrl, 60 * 60) // 1 hour for viewing
    if (data?.signedUrl) {
      window.open(data.signedUrl, "_blank")
    }
  }

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen)
    if (!isOpen) {
      setError(null)
      setSuccess(false)
      setSelectedFile(null)
      setProgress(0)
      setUploadStep("idle")
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/70 dark:hover:bg-white/5 transition-colors w-full text-left focus-visible:outline-none">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-[rgba(181,223,245,0.25)] dark:bg-white/6">
            <FileText className="w-5 h-5 text-[#1a5fb4] dark:text-white/60" />
          </div>
          <div className="flex-1">
            <span className="font-medium text-foreground">
              {hasResume ? T.updateResume : T.uploadResume}
            </span>
            <p className="text-sm text-muted-foreground">
              {hasResume ? T.replaceResume : T.keepResumeUpdated}
            </p>
          </div>
          {hasResume && (
            <span className="text-xs font-medium text-blue-700 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-0.5 rounded-full">
              {T.resumeUploaded}
            </span>
          )}
          <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md dark:border-white/30">
        <DialogHeader>
          <DialogTitle>{T.resumeDialogTitle}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Current resume status */}
          {resumeUrl && (
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-transparent dark:border-white/30">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-sm font-medium text-foreground">{T.resumeOnFile}</p>
                  <p className="text-xs text-muted-foreground">
                    {resumeUrl.split("/").pop()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleViewResume}
                  title="View resume"
                  className="cursor-pointer focus-visible:ring-blue-400/40 dark:focus-visible:ring-blue-400/40"
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDelete}
                  className="text-destructive hover:text-destructive cursor-pointer"
                  title="Delete resume"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Upload area */}
          <div
            className="border-2 border-dashed border-blue-200 dark:border-blue-800/50 rounded-xl p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/40 dark:hover:border-blue-500/60 dark:hover:bg-blue-950/20 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm font-medium text-foreground">
              {selectedFile ? selectedFile.name : T.resumeSelectFile}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {T.resumeFileTypes} {MAX_FILE_SIZE_MB}MB
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_EXTENSIONS}
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {/* Step-based loading indicator */}
          {uploading && (
            <div className="space-y-3 rounded-xl border border-blue-100 dark:border-blue-900/40 bg-blue-50/60 dark:bg-blue-950/20 p-4">
              <Progress value={progress} className="h-1.5 mb-1" />
              <div className="space-y-2">
                {STEPS_ORDER.filter(s => s !== "done").map((step) => {
                  const stepIndex = STEPS_ORDER.indexOf(step)
                  const currentIndex = STEPS_ORDER.indexOf(uploadStep)
                  const isDone = stepIndex < currentIndex || uploadStep === "done"
                  const isActive = step === uploadStep

                  return (
                    <div key={step} className="flex items-center gap-2.5">
                      {isDone ? (
                        <CheckCircle className="w-4 h-4 text-blue-500 shrink-0" />
                      ) : isActive ? (
                        <Loader2 className="w-4 h-4 text-blue-500 shrink-0 animate-spin" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30 shrink-0" />
                      )}
                      <span className={`text-sm ${isActive ? "text-foreground font-medium" : isDone ? "text-muted-foreground line-through" : "text-muted-foreground/50"}`}>
                        {STEP_LABELS[step]}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{T.resumeUploadSuccess}</span>
            </div>
          )}

          {/* Upload button */}
          <Button
            className="w-full btn-gradient rounded-xl h-11 font-semibold cursor-pointer"
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
          >
            {uploading ? T.resumeUploading : T.resumeUploadBtn}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

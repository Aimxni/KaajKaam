"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import {
  CheckCircle,
  AlertCircle,
  FileText,
  Upload,
  Building2,
} from "lucide-react"

interface ApplyJobProps {
  jobId: string
  jobTitle: string
  companyName: string
  location: string
  studentId: string
  existingResumeUrl: string | null
  alreadyApplied: boolean
  fullWidth?: boolean
}

const MAX_FILE_SIZE_MB = 5
const ACCEPTED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]

const DURATIONS = [
  "1 month",
  "2 months",
  "3 months",
  "4 months",
  "6 months",
  "Flexible",
]

export function ApplyJob({
  jobId,
  jobTitle,
  companyName,
  location,
  studentId,
  existingResumeUrl,
  alreadyApplied: initiallyApplied,
  fullWidth = false,
}: ApplyJobProps) {
  const [open, setOpen] = useState(false)
  const [applied, setApplied] = useState(initiallyApplied)

  // Form state
  const [resumeChoice, setResumeChoice] = useState<"existing" | "new">(
    existingResumeUrl ? "existing" : "new"
  )
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [coverLetterMode, setCoverLetterMode] = useState<"write" | "upload">("write")
  const [coverLetter, setCoverLetter] = useState("")
  const [coverLetterFile, setCoverLetterFile] = useState<File | null>(null)
  const [startDate, setStartDate] = useState("")
  const [duration, setDuration] = useState("")

  // UI state
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const coverLetterFileRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()
  const router = useRouter()

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null)
    const file = e.target.files?.[0]
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Only PDF, DOC, and DOCX files are accepted.")
      return
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`File must be smaller than ${MAX_FILE_SIZE_MB}MB.`)
      return
    }
    setSelectedFile(file)
  }

  async function handleSubmit() {
    // Validate
    if (resumeChoice === "new" && !selectedFile) {
      setError("Please select a resume file to upload.")
      return
    }
    if (!resumeChoice || (resumeChoice === "existing" && !existingResumeUrl)) {
      setError("Please upload a resume before applying.")
      return
    }
    if (coverLetterMode === "write" && !coverLetter.trim()) {
      setError("Please write a cover letter.")
      return
    }
    if (coverLetterMode === "upload" && !coverLetterFile) {
      setError("Please upload a cover letter file.")
      return
    }
    if (!startDate) {
      setError("Please select when you can start.")
      return
    }
    if (!duration) {
      setError("Please select your preferred internship duration.")
      return
    }

    setUploading(true)
    setError(null)
    setUploadProgress(10)

    let resumeUrl = existingResumeUrl

    // Upload new resume if selected
    if (resumeChoice === "new" && selectedFile) {
      const ext = selectedFile.name.split(".").pop()
      const filePath = `${studentId}/resume.${ext}`

      const { error: uploadError } = await supabase.storage
        .from("resumes")
        .upload(filePath, selectedFile, { upsert: true })

      if (uploadError) {
        setError(uploadError.message)
        setUploading(false)
        setUploadProgress(0)
        return
      }

      // Also update the profile resume so it stays in sync
      await supabase
        .from("profiles")
        .update({ resume_url: filePath, updated_at: new Date().toISOString() })
        .eq("id", studentId)

      resumeUrl = filePath
      setUploadProgress(50)
    } else {
      setUploadProgress(50)
    }

    // Upload cover letter file if selected
    let coverLetterUrl: string | null = null
    if (coverLetterMode === "upload" && coverLetterFile) {
      const ext = coverLetterFile.name.split(".").pop()
      const clPath = `${studentId}/cover-letter-${jobId}.${ext}`

      const { error: clUploadError } = await supabase.storage
        .from("resumes")
        .upload(clPath, coverLetterFile, { upsert: true })

      if (clUploadError) {
        setError(clUploadError.message)
        setUploading(false)
        setUploadProgress(0)
        return
      }

      coverLetterUrl = clPath
    }

    setUploadProgress(80)

    // Fetch student's own name + email (students can always read their own profile)
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    const studentName = currentUser?.user_metadata?.full_name ?? null
    const studentEmail = currentUser?.email ?? null

    // Insert application
    const { error: insertError } = await supabase.from("job_applications").insert({
      job_id: jobId,
      student_id: studentId,
      resume_url: resumeUrl,
      cover_letter: coverLetterMode === "write" ? coverLetter.trim() : null,
      cover_letter_url: coverLetterUrl,
      start_date: startDate,
      duration,
      student_name: studentName,
      student_email: studentEmail,
    })

    if (insertError) {
      setError(
        insertError.code === "23505"
          ? "You have already applied to this internship."
          : insertError.message
      )
      setUploading(false)
      setUploadProgress(0)
      return
    }

    setUploadProgress(100)
    setSuccess(true)
    setApplied(true)
    setUploading(false)
    router.refresh()
  }

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen)
    if (!isOpen) {
      setError(null)
      if (!success) {
        // Reset form only if not successfully submitted
        setSelectedFile(null)
        setCoverLetter("")
        setCoverLetterFile(null)
        setCoverLetterMode("write")
        setStartDate("")
        setDuration("")
        setUploadProgress(0)
        if (fileInputRef.current) fileInputRef.current.value = ""
        if (coverLetterFileRef.current) coverLetterFileRef.current.value = ""
      }
      setSuccess(false)
    }
  }

  if (applied && !open) {
    return (
      <span className={`text-xs font-semibold text-blue-700 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 ${fullWidth ? "block text-center" : ""}`}>
        ✓ Already Applied
      </span>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          size={fullWidth ? "default" : "sm"}
          className={`btn-gradient rounded-lg cursor-pointer ${fullWidth ? "w-full h-11 text-sm font-semibold" : "text-xs h-8 px-4"}`}
        >
          Apply Now
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Apply for Internship</DialogTitle>
        </DialogHeader>

        {success ? (
          <div className="py-8 flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 bg-[#6aa8e8]/15 dark:bg-[#6aa8e8]/15 rounded-2xl flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-[#1a6fb0] dark:text-[#8ec4f0]" />
            </div>
            <div>
              <p className="text-lg font-display font-bold text-foreground">Application sent!</p>
              <p className="text-sm text-muted-foreground mt-1">
                You&apos;ve applied to <strong>{jobTitle}</strong> at {companyName}. Good luck!
              </p>
            </div>
            <Button onClick={() => handleOpenChange(false)} className="btn-gradient rounded-xl cursor-pointer">
              Done
            </Button>
          </div>
        ) : (
          <div className="space-y-5 pt-1">

            {/* Job summary */}
            <div className="flex items-center gap-3 p-3 bg-[#001840]/5 dark:bg-white/5 rounded-xl">
              <div className="w-10 h-10 bg-[#6aa8e8]/15 rounded-xl flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-[#1a6fb0] dark:text-[#8ec4f0]" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-foreground text-sm truncate">{jobTitle}</p>
                <p className="text-xs text-muted-foreground">{companyName} · {location}</p>
              </div>
            </div>

            {/* Resume */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Resume <span className="text-destructive">*</span>
              </Label>

              {existingResumeUrl && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setResumeChoice("existing")}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      resumeChoice === "existing"
                        ? "border-[#6aa8e8] bg-[#6aa8e8]/8"
                        : "border-[#001840]/20 dark:border-white/15 hover:border-[#6aa8e8]/50"
                    }`}
                  >
                    <FileText className={`w-4 h-4 shrink-0 ${resumeChoice === "existing" ? "text-[#1a6fb0] dark:text-[#8ec4f0]" : "text-muted-foreground"}`} />
                    <span className={`text-xs font-medium ${resumeChoice === "existing" ? "text-[#1a6fb0] dark:text-[#8ec4f0]" : "text-foreground"}`}>
                      Use saved resume
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setResumeChoice("new")}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      resumeChoice === "new"
                        ? "border-[#6aa8e8] bg-[#6aa8e8]/8"
                        : "border-[#001840]/20 dark:border-white/15 hover:border-[#6aa8e8]/50"
                    }`}
                  >
                    <Upload className={`w-4 h-4 shrink-0 ${resumeChoice === "new" ? "text-[#1a6fb0] dark:text-[#8ec4f0]" : "text-muted-foreground"}`} />
                    <span className={`text-xs font-medium ${resumeChoice === "new" ? "text-[#1a6fb0] dark:text-[#8ec4f0]" : "text-foreground"}`}>
                      Upload new
                    </span>
                  </button>
                </div>
              )}

              {(resumeChoice === "new" || !existingResumeUrl) && (
                <div
                  className="border-2 border-dashed border-[#001840]/20 dark:border-white/20 rounded-xl p-4 text-center cursor-pointer hover:border-[#6aa8e8]/60 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-1.5" />
                  <p className="text-sm font-medium text-foreground">
                    {selectedFile ? selectedFile.name : "Click to select file"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">PDF, DOC, or DOCX — max {MAX_FILE_SIZE_MB}MB</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>
              )}

              {resumeChoice === "existing" && existingResumeUrl && (
                <div className="flex items-center gap-2 p-2.5 bg-[#6aa8e8]/10 dark:bg-[#6aa8e8]/10 border border-[#6aa8e8]/30 dark:border-[#6aa8e8]/20 rounded-xl">
                  <FileText className="w-4 h-4 text-[#1a6fb0] dark:text-[#8ec4f0] shrink-0" />
                  <span className="text-xs text-[#1a6fb0] dark:text-[#8ec4f0] truncate">
                    {existingResumeUrl.split("/").pop()}
                  </span>
                </div>
              )}
            </div>

            {/* Cover Letter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Cover Letter <span className="text-destructive">*</span>
              </Label>

              {/* Mode toggle */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCoverLetterMode("write")}
                  className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    coverLetterMode === "write"
                      ? "border-[#6aa8e8] bg-[#6aa8e8]/8"
                      : "border-[#001840]/20 dark:border-white/15 hover:border-[#6aa8e8]/50"
                  }`}
                >
                  <FileText className={`w-4 h-4 shrink-0 ${coverLetterMode === "write" ? "text-[#1a6fb0] dark:text-[#8ec4f0]" : "text-muted-foreground"}`} />
                  <span className={`text-xs font-medium ${coverLetterMode === "write" ? "text-[#1a6fb0] dark:text-[#8ec4f0]" : "text-foreground"}`}>
                    Write
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCoverLetterMode("upload")}
                  className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    coverLetterMode === "upload"
                      ? "border-[#6aa8e8] bg-[#6aa8e8]/8"
                      : "border-[#001840]/20 dark:border-white/15 hover:border-[#6aa8e8]/50"
                  }`}
                >
                  <Upload className={`w-4 h-4 shrink-0 ${coverLetterMode === "upload" ? "text-[#1a6fb0] dark:text-[#8ec4f0]" : "text-muted-foreground"}`} />
                  <span className={`text-xs font-medium ${coverLetterMode === "upload" ? "text-[#1a6fb0] dark:text-[#8ec4f0]" : "text-foreground"}`}>
                    Upload file
                  </span>
                </button>
              </div>

              {coverLetterMode === "write" ? (
                <div className="space-y-1">
                  <Textarea
                    id="coverLetter"
                    placeholder="Tell us why you're the perfect fit for this role. Mention your skills, experience, and what excites you about this opportunity..."
                    className="min-h-[120px] rounded-xl text-sm resize-none border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15"
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground text-right">{coverLetter.length} chars</p>
                </div>
              ) : (
                <div>
                  <div
                    className="border-2 border-dashed border-[#001840]/20 dark:border-white/20 rounded-xl p-4 text-center cursor-pointer hover:border-[#6aa8e8]/60 transition-colors"
                    onClick={() => coverLetterFileRef.current?.click()}
                  >
                    <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-1.5" />
                    <p className="text-sm font-medium text-foreground">
                      {coverLetterFile ? coverLetterFile.name : "Click to select file"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">PDF, DOC, or DOCX — max {MAX_FILE_SIZE_MB}MB</p>
                    <input
                      ref={coverLetterFileRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      onChange={(e) => {
                        setError(null)
                        const file = e.target.files?.[0]
                        if (!file) return
                        if (!ACCEPTED_TYPES.includes(file.type)) {
                          setError("Only PDF, DOC, and DOCX files are accepted.")
                          return
                        }
                        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
                          setError(`File must be smaller than ${MAX_FILE_SIZE_MB}MB.`)
                          return
                        }
                        setCoverLetterFile(file)
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Start Date + Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="startDate" className="text-sm font-medium">
                  Available From <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="startDate"
                  type="date"
                  className="rounded-xl text-sm border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15"
                  value={startDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">
                  Duration <span className="text-destructive">*</span>
                </Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger className="rounded-xl text-sm border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15">
                    <SelectValue placeholder="How long?" />
                  </SelectTrigger>
                  <SelectContent>
                    {DURATIONS.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Upload progress */}
            {uploading && <Progress value={uploadProgress} className="h-1.5" />}

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button
              className="w-full btn-gradient rounded-xl h-11 font-semibold cursor-pointer"
              onClick={handleSubmit}
              disabled={uploading}
            >
              {uploading ? "Submitting..." : "Submit Application"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, CheckCircle, AlertCircle, ChevronRight, GraduationCap, BookOpen } from "lucide-react"
import { translations } from "@/lib/translations"
import type { Lang } from "@/lib/translations"

export interface StudentProfileData {
  university: string | null
  year_of_study: number | null
  major: string | null
  study_start_date: string | null
  graduation_date: string | null
}

interface StudentProfileProps {
  userId: string
  profile: StudentProfileData
  fullName: string
  lang?: Lang
}


function isProfileComplete(p: StudentProfileData) {
  return !!(p.university && p.year_of_study && p.major && p.graduation_date)
}

export function StudentProfile({ userId, profile: initial, fullName, lang = "en" }: StudentProfileProps) {
  const T = translations[lang]
  const YEAR_LABELS: Record<number, string> = {
    1: T.year1, 2: T.year2, 3: T.year3, 4: T.year4,
    5: T.year5, 6: T.year6, 7: T.year7, 8: T.year8,
  }
  const [open, setOpen] = useState(false)
  const [profile, setProfile] = useState<StudentProfileData>(initial)
  const [form, setForm] = useState<StudentProfileData>(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const supabase = createClient()

  const complete = isProfileComplete(profile)

  function handleChange(field: keyof StudentProfileData, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]: value === "" ? null : field === "year_of_study" ? Number(value) : value,
    }))
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    setSuccess(false)

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        ...form,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId)

    if (updateError) {
      setError(updateError.message)
      setSaving(false)
      return
    }

    setProfile(form)
    setSuccess(true)
    setSaving(false)
  }

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen)
    if (!isOpen) {
      setForm(profile) // reset unsaved changes
      setError(null)
      setSuccess(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/70 dark:hover:bg-white/5 transition-colors w-full text-left focus-visible:outline-none">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-[rgba(181,223,245,0.25)] dark:bg-white/6">
            <User className="w-5 h-5 text-[#1a5fb4] dark:text-white/60" />
          </div>
          <div className="flex-1">
            <span className="font-medium text-foreground">{T.editProfile}</span>
            <p className="text-sm text-muted-foreground">
              {complete ? T.editProfileSubComplete : T.editProfileSubIncomplete}
            </p>
          </div>
          {complete ? (
            <span className="text-xs font-medium text-blue-700 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-0.5 rounded-full shrink-0">
              {T.profileComplete}
            </span>
          ) : (
            <span className="text-xs font-medium text-sky-700 bg-sky-100 dark:bg-sky-900/30 dark:text-sky-300 px-2 py-0.5 rounded-full shrink-0">
              {T.profileIncomplete}
            </span>
          )}
          <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg dark:border-white/30">
        <DialogHeader>
          <DialogTitle>{T.profileDialogTitle}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* Name (read-only, set at signup) */}
          <div className="space-y-1.5">
            <Label>{T.fullNameLabel}</Label>
            <Input value={fullName} disabled className="bg-blue-50 dark:bg-blue-950/30 rounded-xl dark:border-white/40 dark:text-white focus-visible:ring-blue-400/40" />
          </div>

          {/* University */}
          <div className="space-y-1.5">
            <Label htmlFor="university">{T.universityLabel}</Label>
            <div className="relative">
              <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="university"
                placeholder={T.phUniversity}
                className="pl-9 rounded-xl dark:border-white/40 dark:text-white dark:placeholder:text-white/40 focus-visible:ring-blue-400/40"
                value={form.university ?? ""}
                onChange={(e) => handleChange("university", e.target.value)}
              />
            </div>
          </div>

          {/* Major */}
          <div className="space-y-1.5">
            <Label htmlFor="major">{T.majorLabel}</Label>
            <div className="relative">
              <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="major"
                placeholder={T.phMajor}
                className="pl-9 rounded-xl dark:border-white/40 dark:text-white dark:placeholder:text-white/40 focus-visible:ring-blue-400/40"
                value={form.major ?? ""}
                onChange={(e) => handleChange("major", e.target.value)}
              />
            </div>
          </div>

          {/* Year of Study */}
          <div className="space-y-1.5">
            <Label>{T.yearOfStudy}</Label>
            <Select
              value={form.year_of_study?.toString() ?? ""}
              onValueChange={(v) => handleChange("year_of_study", v)}
            >
              <SelectTrigger className="rounded-xl dark:border-white/40 dark:text-white">
                <SelectValue placeholder={T.phYearOfStudy} />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(YEAR_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Study period */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="study_start_date">{T.studyStartDate}</Label>
              <Input
                id="study_start_date"
                type="date"
                className="rounded-xl dark:border-white/40 dark:text-white focus-visible:ring-blue-400/40"
                value={form.study_start_date ?? ""}
                onChange={(e) => handleChange("study_start_date", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="graduation_date">{T.expectedGraduation}</Label>
              <Input
                id="graduation_date"
                type="date"
                className="rounded-xl dark:border-white/40 dark:text-white focus-visible:ring-blue-400/40"
                value={form.graduation_date ?? ""}
                onChange={(e) => handleChange("graduation_date", e.target.value)}
              />
            </div>
          </div>

          {/* Error / Success */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{T.profileSaved}</span>
            </div>
          )}

          <Button
            className="w-full btn-gradient rounded-xl h-11 font-semibold cursor-pointer"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? T.profileSaving : T.profileSaveBtn}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

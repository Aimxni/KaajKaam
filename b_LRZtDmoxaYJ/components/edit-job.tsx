"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Pencil, CheckCircle, AlertCircle } from "lucide-react"
import { SkillsInput } from "@/components/skills-input"

interface EditJobProps {
  job: {
    id: string
    title: string
    location: string
    type: string
    description: string | null
    requirements: string | null
    stipend: string | null
    deadline: string | null
    status: string
    required_skills: string[]
  }
}

export function EditJob({ job }: EditJobProps) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    title: job.title,
    location: job.location,
    type: job.type,
    description: job.description ?? "",
    requirements: job.requirements ?? "",
    stipend: job.stipend ?? "",
    deadline: job.deadline ? job.deadline.split("T")[0] : "",
    status: job.status,
  })
  const [skills, setSkills] = useState<string[]>(job.required_skills ?? [])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  function handleChange(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function isValid() {
    return form.title.trim() && form.location.trim() && form.type && form.description.trim()
  }

  async function handleSave() {
    if (!isValid()) {
      setError("Please fill in all required fields (title, location, type, description).")
      return
    }
    setSaving(true)
    setError(null)

    const { error: updateError } = await supabase
      .from("job_postings")
      .update({
        title: form.title.trim(),
        location: form.location.trim(),
        type: form.type,
        description: form.description.trim(),
        requirements: form.requirements.trim() || null,
        stipend: form.stipend.trim() || null,
        deadline: form.deadline || null,
        status: form.status,
        required_skills: skills,
        updated_at: new Date().toISOString(),
      })
      .eq("id", job.id)

    if (updateError) {
      setError(updateError.message)
      setSaving(false)
      return
    }

    setSuccess(true)
    setSaving(false)
    router.refresh()
  }

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen)
    if (!isOpen) {
      setError(null)
      setSuccess(false)
      // Reset form back to latest saved state
      setForm({
        title: job.title,
        location: job.location,
        type: job.type,
        description: job.description ?? "",
        requirements: job.requirements ?? "",
        stipend: job.stipend ?? "",
        deadline: job.deadline ? job.deadline.split("T")[0] : "",
        status: job.status,
      })
      setSkills(job.required_skills ?? [])
    }
  }

  const STATUS_OPTIONS = [
    { value: "active",  label: "Active",  color: "text-green-600" },
    { value: "paused",  label: "Paused",  color: "text-amber-600" },
    { value: "closed",  label: "Closed",  color: "text-muted-foreground" },
  ]

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-white/70 dark:hover:bg-white/10 cursor-pointer focus-visible:outline-none"
          aria-label="Edit posting"
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Job Posting</DialogTitle>
        </DialogHeader>

        {success ? (
          <div className="py-8 flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-950/20 rounded-2xl flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-500" />
            </div>
            <div>
              <p className="text-lg font-display font-bold text-foreground">Changes saved!</p>
              <p className="text-sm text-muted-foreground mt-1">
                Your posting has been updated successfully.
              </p>
            </div>
            <Button onClick={() => handleOpenChange(false)} className="btn-gradient rounded-xl cursor-pointer">
              Done
            </Button>
          </div>
        ) : (
          <div className="space-y-5 pt-2">

            {/* Status */}
            <div className="space-y-1.5">
              <Label>Posting Status</Label>
              <div className="grid grid-cols-3 gap-2">
                {STATUS_OPTIONS.map(({ value, label, color }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => handleChange("status", value)}
                    className={`p-3 rounded-xl border-2 text-sm font-medium transition-all cursor-pointer ${
                      form.status === value
                        ? "border-primary bg-primary/5 " + color
                        : "border-border text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {form.status === "active"  && "Students can see and apply to this posting."}
                {form.status === "paused"  && "Posting is hidden from students temporarily."}
                {form.status === "closed"  && "Posting is permanently closed — no new applications."}
              </p>
            </div>

            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="edit-title">
                Job Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit-title"
                placeholder="e.g. Software Engineering Intern"
                className="rounded-xl"
                value={form.title}
                onChange={(e) => handleChange("title", e.target.value)}
              />
            </div>

            {/* Location + Type */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-location">
                  Location <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="edit-location"
                  placeholder="e.g. Dhaka, Bangladesh"
                  className="rounded-xl"
                  value={form.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>
                  Type <span className="text-destructive">*</span>
                </Label>
                <Select value={form.type} onValueChange={(v) => handleChange("type", v)}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Full-time">Full-time</SelectItem>
                    <SelectItem value="Part-time">Part-time</SelectItem>
                    <SelectItem value="Remote">Remote</SelectItem>
                    <SelectItem value="Hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Stipend + Deadline */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-stipend">Stipend</Label>
                <Input
                  id="edit-stipend"
                  placeholder="e.g. 10,000 BDT/month"
                  className="rounded-xl"
                  value={form.stipend}
                  onChange={(e) => handleChange("stipend", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-deadline">Application Deadline</Label>
                <Input
                  id="edit-deadline"
                  type="date"
                  className="rounded-xl"
                  value={form.deadline}
                  onChange={(e) => handleChange("deadline", e.target.value)}
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="edit-description">
                Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="edit-description"
                placeholder="Describe the role, responsibilities, and what the intern will learn..."
                className="min-h-[120px] rounded-xl resize-none text-sm"
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
              />
            </div>

            {/* Requirements */}
            <div className="space-y-1.5">
              <Label htmlFor="edit-requirements">Requirements</Label>
              <Textarea
                id="edit-requirements"
                placeholder="One requirement per line, e.g.&#10;Currently enrolled in CSE or related field&#10;Familiarity with React"
                className="min-h-[100px] rounded-xl resize-none text-sm"
                value={form.requirements}
                onChange={(e) => handleChange("requirements", e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Enter each requirement on a new line.</p>
            </div>

            {/* Skills — employer/internal only */}
            <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20">
              <SkillsInput value={skills} onChange={setSkills} />
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button
              className="w-full btn-gradient rounded-xl h-11 font-semibold cursor-pointer"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving changes..." : "Save Changes"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

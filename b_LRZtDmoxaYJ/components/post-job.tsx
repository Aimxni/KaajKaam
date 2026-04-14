"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, CheckCircle, AlertCircle } from "lucide-react";
import { translations } from "@/lib/translations";
import type { Lang } from "@/lib/translations";
import { SkillsInput } from "@/components/skills-input";

interface PostJobProps {
  employerId: string;
  companyName: string;
  /** Controls how the trigger button looks */
  variant?: "header" | "sidebar";
  lang?: Lang;
}

const EMPTY_FORM = {
  title: "",
  location: "",
  type: "",
  description: "",
  requirements: "",
  stipend: "",
  deadline: "",
};

export function PostJob({
  employerId,
  companyName,
  variant = "sidebar",
  lang = "en",
}: PostJobProps) {
  const T = translations[lang];
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [skills, setSkills] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  function handleChange(field: keyof typeof EMPTY_FORM, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function isValid() {
    return (
      form.title.trim() &&
      form.location.trim() &&
      form.type &&
      form.description.trim()
    );
  }

  async function handleSubmit() {
    if (!isValid()) {
      setError(T.postJobError);
      return;
    }
    setSaving(true);
    setError(null);

    const { error: insertError } = await supabase.from("job_postings").insert({
      employer_id: employerId,
      company_name: companyName,
      title: form.title.trim(),
      location: form.location.trim(),
      type: form.type,
      description: form.description.trim(),
      requirements: form.requirements.trim() || null,
      stipend: form.stipend.trim() || null,
      deadline: form.deadline || null,
      required_skills: skills,
      status: "active",
    });

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    setSuccess(true);
    setSaving(false);
    router.refresh(); // re-fetch server component data
  }

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen);
    if (!isOpen) {
      setForm(EMPTY_FORM);
      setSkills([]);
      setError(null);
      setSuccess(false);
    }
  }

  const trigger =
    variant === "header" ? (
      <Button className="bg-white/75 backdrop-blur-md text-black font-semibold rounded-xl border border-white/60 shadow-md shadow-black/10 hover:bg-white/85 transition-all">
        <Plus className="w-5 h-5 mr-2" />
        {T.postNewInternship}
      </Button>
    ) : (
      <button className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/70 dark:hover:bg-white/5 transition-colors w-full text-left focus-visible:outline-none">
        <div className="w-10 h-10 bg-[rgba(181,224,250,0.5)] dark:bg-[rgba(181,224,250,0.20)] rounded-lg flex items-center justify-center shrink-0">
          <Plus className="w-5 h-5 text-[#1a6fb0] dark:text-white" />
        </div>
        <div className="flex-1">
          <span className="font-medium text-foreground">
            {T.postInternship}
          </span>
          <p className="text-sm text-muted-foreground">{T.createNewPosting}</p>
        </div>
      </button>
    );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{T.postJobDialogTitle}</DialogTitle>
        </DialogHeader>

        {success ? (
          <div className="py-8 flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-950/20 rounded-2xl flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-500" />
            </div>
            <div>
              <p className="text-lg font-display font-bold text-foreground">
                {T.postJobSuccess}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {T.postJobSuccessDesc}
              </p>
            </div>
            <Button
              onClick={() => handleOpenChange(false)}
              className="btn-gradient rounded-xl cursor-pointer"
            >
              {T.done}
            </Button>
          </div>
        ) : (
          <div className="space-y-5 pt-2">
            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="title">
                {T.fieldJobTitle}{" "}
                <span className="text-destructive">{T.required}</span>
              </Label>
              <Input
                id="title"
                placeholder={T.phJobTitle}
                className="rounded-xl border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 placeholder:text-white/50"
                value={form.title}
                onChange={(e) => handleChange("title", e.target.value)}
              />
            </div>

            {/* Location + Type */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="location">
                  {T.fieldLocation}{" "}
                  <span className="text-destructive">{T.required}</span>
                </Label>
                <Input
                  id="location"
                  placeholder={T.phLocation}
                  className="rounded-xl border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 placeholder:text-white/50"
                  value={form.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>
                  {T.fieldType}{" "}
                  <span className="text-destructive">{T.required}</span>
                </Label>
                <Select
                  value={form.type}
                  onValueChange={(v) => handleChange("type", v)}
                >
                  <SelectTrigger className="rounded-xl border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 data-[placeholder]:text-white/50">
                    <SelectValue placeholder={T.phType} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Full-time">{T.typeFullTime}</SelectItem>
                    <SelectItem value="Part-time">{T.typePartTime}</SelectItem>
                    <SelectItem value="Remote">{T.typeRemote}</SelectItem>
                    <SelectItem value="Hybrid">{T.typeHybrid}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Stipend + Deadline */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="stipend">{T.fieldStipend}</Label>
                <Input
                  id="stipend"
                  placeholder={T.phStipend}
                  className="rounded-xl border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 placeholder:text-white/50"
                  value={form.stipend}
                  onChange={(e) => handleChange("stipend", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="deadline">{T.fieldDeadline}</Label>
                <Input
                  id="deadline"
                  type="date"
                  className="rounded-xl border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 text-white/80"
                  value={form.deadline}
                  onChange={(e) => handleChange("deadline", e.target.value)}
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="description">
                {T.fieldDescription}{" "}
                <span className="text-destructive">{T.required}</span>
              </Label>
              <Textarea
                id="description"
                placeholder={T.phDescription}
                className="min-h-[120px] rounded-xl resize-none text-sm border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 placeholder:text-white/50"
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
              />
            </div>

            {/* Requirements */}
            <div className="space-y-1.5">
              <Label htmlFor="requirements">{T.fieldRequirements}</Label>
              <Textarea
                id="requirements"
                placeholder={T.phRequirements}
                className="min-h-[80px] rounded-xl resize-none text-sm border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 placeholder:text-white/50"
                value={form.requirements}
                onChange={(e) => handleChange("requirements", e.target.value)}
              />
            </div>

            {/* Skills — employer/internal only */}
            <div className="p-4 rounded-xl border border-[#001840]/20 dark:border-white/20 bg-white/5 dark:bg-white/5">
              <SkillsInput value={skills} onChange={setSkills} lang={lang} />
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
              onClick={handleSubmit}
              disabled={saving}
            >
              {saving ? T.publishing : T.publishInternship}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

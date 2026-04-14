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
import {
  Building2,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Globe,
  MapPin,
  Calendar,
} from "lucide-react"
import { translations } from "@/lib/translations"
import type { Lang } from "@/lib/translations"

export interface CompanyProfileData {
  company_description: string | null
  company_industry: string | null
  company_size: string | null
  company_location: string | null
  company_founded_year: number | null
  company_website: string | null
}

interface CompanyProfileProps {
  userId: string
  companyName: string
  profile: CompanyProfileData
  lang?: Lang
}

const INDUSTRIES = [
  "Technology & Software",
  "Finance & Banking",
  "Healthcare & Pharmaceuticals",
  "Education & E-learning",
  "E-commerce & Retail",
  "Telecommunications",
  "Manufacturing & Engineering",
  "Media & Entertainment",
  "NGO & Non-profit",
  "Consulting & Professional Services",
  "Logistics & Supply Chain",
  "Real Estate & Construction",
  "Food & Beverage",
  "Garments & Textile",
  "Agriculture",
  "Other",
]

const COMPANY_SIZES = [
  { value: "1-10", label: "1–10 employees" },
  { value: "11-50", label: "11–50 employees" },
  { value: "51-200", label: "51–200 employees" },
  { value: "201-500", label: "201–500 employees" },
  { value: "501-1000", label: "501–1,000 employees" },
  { value: "1000+", label: "1,000+ employees" },
]

function isProfileComplete(p: CompanyProfileData) {
  return !!(p.company_description && p.company_industry && p.company_location)
}

export function CompanyProfile({ userId, companyName, profile: initial, lang = "en" }: CompanyProfileProps) {
  const T = translations[lang]
  const [open, setOpen] = useState(false)
  const [profile, setProfile] = useState<CompanyProfileData>(initial)
  const [form, setForm] = useState<CompanyProfileData>(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const complete = isProfileComplete(profile)

  function handleChange(field: keyof CompanyProfileData, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]:
        value === ""
          ? null
          : field === "company_founded_year"
          ? Number(value)
          : value,
    }))
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    setSuccess(false)

    // Basic URL validation
    if (form.company_website && !/^https?:\/\/.+/.test(form.company_website)) {
      setError(T.errWebsite)
      setSaving(false)
      return
    }

    // Founded year sanity check
    const year = form.company_founded_year
    if (year && (year < 1800 || year > new Date().getFullYear())) {
      setError(`${T.errFoundedYear} ${new Date().getFullYear()}.`)
      setSaving(false)
      return
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ ...form, updated_at: new Date().toISOString() })
      .eq("id", userId)

    if (updateError) {
      setError(updateError.message)
      setSaving(false)
      return
    }

    setProfile(form)
    setSuccess(true)
    setSaving(false)
    router.refresh()
  }

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen)
    if (!isOpen) {
      setForm(profile)
      setError(null)
      setSuccess(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/70 dark:hover:bg-white/5 transition-colors w-full text-left focus-visible:outline-none">
          <div className="w-10 h-10 bg-[rgba(181,224,250,0.5)] dark:bg-[rgba(181,224,250,0.20)] rounded-lg flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-[#1a6fb0] dark:text-white" />
          </div>
          <div className="flex-1">
            <span className="font-medium text-foreground">{T.editCompanyProfile}</span>
            <p className="text-sm text-muted-foreground">
              {complete ? T.companyUpdateDetails : T.companyCompleteProfile}
            </p>
          </div>
          {complete ? (
            <span className="text-xs font-medium text-green-600 bg-green-50 dark:bg-green-950/20 dark:text-green-500 px-2 py-0.5 rounded-full shrink-0">
              {T.companyProfileComplete}
            </span>
          ) : (
            <span className="text-xs font-medium text-amber-600 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-500 px-2 py-0.5 rounded-full shrink-0">
              {T.companyProfileIncomplete}
            </span>
          )}
          <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{T.companyProfileTitle}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* Company name — read-only */}
          <div className="space-y-1.5">
            <Label>{T.companyNameLabel}</Label>
            <Input value={companyName} disabled className="bg-secondary rounded-xl border-[#001840]/20 dark:border-white/20" />
          </div>

          {/* About */}
          <div className="space-y-1.5">
            <Label htmlFor="company_description">
              {T.companyAbout} <span className="text-destructive">{T.required}</span>
            </Label>
            <Textarea
              id="company_description"
              placeholder={T.phCompanyAbout}
              className="min-h-[120px] rounded-xl resize-none text-sm border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 placeholder:text-white/50"
              value={form.company_description ?? ""}
              onChange={(e) => handleChange("company_description", e.target.value)}
            />
          </div>

          {/* Industry + Size */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>
                {T.companyIndustry} <span className="text-destructive">{T.required}</span>
              </Label>
              <Select
                value={form.company_industry ?? ""}
                onValueChange={(v) => handleChange("company_industry", v)}
              >
                <SelectTrigger className="rounded-xl border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 data-[placeholder]:text-white/50">
                  <SelectValue placeholder={T.phCompanyIndustry} />
                </SelectTrigger>
                <SelectContent>
                  {INDUSTRIES.map((industry) => (
                    <SelectItem key={industry} value={industry}>
                      {industry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>{T.companySize}</Label>
              <Select
                value={form.company_size ?? ""}
                onValueChange={(v) => handleChange("company_size", v)}
              >
                <SelectTrigger className="rounded-xl border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 data-[placeholder]:text-white/50">
                  <SelectValue placeholder={T.phCompanySize} />
                </SelectTrigger>
                <SelectContent>
                  {COMPANY_SIZES.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Location + Founded */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="company_location">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> {T.companyHq} <span className="text-destructive">{T.required}</span>
                </span>
              </Label>
              <Input
                id="company_location"
                placeholder={T.phCompanyHq}
                className="rounded-xl border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 placeholder:text-white/50"
                value={form.company_location ?? ""}
                onChange={(e) => handleChange("company_location", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="company_founded_year">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> {T.companyFounded}
                </span>
              </Label>
              <Input
                id="company_founded_year"
                type="number"
                placeholder="e.g. 2015"
                min={1800}
                max={new Date().getFullYear()}
                className="rounded-xl border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 placeholder:text-white/50"
                value={form.company_founded_year ?? ""}
                onChange={(e) => handleChange("company_founded_year", e.target.value)}
              />
            </div>
          </div>

          {/* Website */}
          <div className="space-y-1.5">
            <Label htmlFor="company_website">
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" /> {T.companyWebsite}
              </span>
            </Label>
            <Input
              id="company_website"
              type="url"
              placeholder={T.phCompanyWebsite}
              className="rounded-xl border-[#001840]/20 dark:border-white/20 focus-visible:border-[#001840]/50 dark:focus-visible:border-white/50 focus-visible:ring-[#001840]/10 dark:focus-visible:ring-white/15 placeholder:text-white/50"
              value={form.company_website ?? ""}
              onChange={(e) => handleChange("company_website", e.target.value)}
            />
          </div>

          {/* Error / Success */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-500">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{T.companySaved}</span>
            </div>
          )}

          <Button
            className="w-full btn-gradient rounded-xl h-11 font-semibold cursor-pointer"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? T.companySaving : T.companySaveBtn}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

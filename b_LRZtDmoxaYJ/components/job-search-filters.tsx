"use client"

import { useState, useRef, useEffect, useMemo, type ReactNode } from "react"
import {
  Search,
  MapPin,
  Clock,
  ChevronDown,
  X,
  Briefcase,
  GraduationCap,
  SlidersHorizontal,
} from "lucide-react"

/* ─── Filter option lists ─── */

const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Remote",
  "Hybrid",
] as const

const FIELDS = [
  "Computer Science",
  "Software Engineering",
  "Electrical Engineering",
  "Electronics Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Biomedical Engineering",
  "Aerospace Engineering",
  "Industrial Engineering",
  "Architecture",
  "Business Administration",
  "Accounting & Finance",
  "Marketing",
  "Economics",
  "Data Science & Analytics",
  "Cybersecurity",
  "Information Technology",
  "Graphic Design",
  "UX/UI Design",
  "Pharmacy",
  "Law",
  "Media & Communication",
  "Environmental Science",
  "Agriculture",
] as const

const LOCATIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
] as const

/* ─── Palette ─── */
const C = {
  lav1: "#b5dff5",
  lav2: "#bfcef5",
  lav3: "#a8c4ee",
}

/* ─── Dropdown component ─── */

function FilterDropdown({
  label,
  icon: Icon,
  options,
  value,
  onChange,
}: {
  label: string
  icon: typeof Clock
  options: readonly string[]
  value: string
  onChange: (v: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((p) => !p)}
        className={`
          flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium
          transition-all cursor-pointer border
          ${value
            ? "bg-blue-100 dark:bg-blue-500/15 border-blue-200 dark:border-blue-400/30 text-blue-700 dark:text-blue-300"
            : "bg-white/60 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-white/70 hover:bg-white/80 dark:hover:bg-white/8"
          }
        `}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate max-w-[120px]">{value || label}</span>
        {value ? (
          <X
            className="w-3 h-3 shrink-0 hover:text-red-500 transition-colors"
            onClick={(e) => {
              e.stopPropagation()
              onChange("")
              setOpen(false)
            }}
          />
        ) : (
          <ChevronDown className={`w-3 h-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        )}
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1.5 z-50 min-w-[200px] max-h-[280px] overflow-y-auto
          rounded-xl border shadow-xl
          bg-white dark:bg-[#111b2e] border-gray-200 dark:border-white/10
          animate-in fade-in slide-in-from-top-2 duration-150
        ">
          {/* Clear option */}
          <button
            onClick={() => { onChange(""); setOpen(false) }}
            className="w-full px-3.5 py-2 text-left text-xs text-gray-400 dark:text-white/40 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors border-b border-gray-100 dark:border-white/5"
          >
            All {label}s
          </button>
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => { onChange(opt); setOpen(false) }}
              className={`
                w-full px-3.5 py-2.5 text-left text-xs transition-colors
                ${value === opt
                  ? "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 font-semibold"
                  : "text-gray-700 dark:text-white/80 hover:bg-gray-50 dark:hover:bg-white/5"
                }
              `}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ─── Main export ─── */

export interface JobPosting {
  id: string
  title: string
  company_name: string
  location: string
  type: string
  stipend: string | null
  deadline: string | null
  description: string | null
  requirements: string | null
  created_at: string
}

interface JobSearchFiltersProps {
  jobPostings: JobPosting[]
  children: (filteredJobs: JobPosting[], activeFilters: number) => ReactNode
}

export function JobSearchFilters({ jobPostings, children }: JobSearchFiltersProps) {
  const [query, setQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState("")
  const [fieldFilter, setFieldFilter] = useState("")
  const [locationFilter, setLocationFilter] = useState("")

  const activeFilterCount = [typeFilter, fieldFilter, locationFilter].filter(Boolean).length

  const filtered = useMemo(() => {
    let results = jobPostings

    // Text search — title, company, description
    if (query.trim()) {
      const q = query.toLowerCase()
      results = results.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company_name.toLowerCase().includes(q) ||
          (j.description ?? "").toLowerCase().includes(q) ||
          (j.requirements ?? "").toLowerCase().includes(q),
      )
    }

    // Job type filter
    if (typeFilter) {
      results = results.filter((j) =>
        j.type.toLowerCase().includes(typeFilter.toLowerCase()),
      )
    }

    // Field filter — search in title, description, requirements
    if (fieldFilter) {
      const f = fieldFilter.toLowerCase()
      results = results.filter(
        (j) =>
          j.title.toLowerCase().includes(f) ||
          (j.description ?? "").toLowerCase().includes(f) ||
          (j.requirements ?? "").toLowerCase().includes(f),
      )
    }

    // Location filter — match division name in location string
    if (locationFilter) {
      const loc = locationFilter.toLowerCase()
      results = results.filter((j) =>
        j.location.toLowerCase().includes(loc),
      )
    }

    return results
  }, [jobPostings, query, typeFilter, fieldFilter, locationFilter])

  const clearAll = () => {
    setQuery("")
    setTypeFilter("")
    setFieldFilter("")
    setLocationFilter("")
  }

  return (
    <>
      {/* ── Search + Filters bar ── */}
      <div className="glass-card p-1.5 mb-4">
        {/* Search row */}
        <div className="flex flex-col md:flex-row gap-1.5">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Job title, keywords, or company"
              className="w-full pl-10 pr-4 py-3 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-sm"
            />
          </div>
          <button
            onClick={clearAll}
            className="btn-gradient rounded-xl px-8 py-3 font-bold text-sm cursor-pointer transition-all"
          >
            Search
          </button>
        </div>
      </div>

      {/* Filter chips row */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-500 dark:text-white/50 mr-1">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filters
        </div>

        <FilterDropdown
          label="Job Type"
          icon={Clock}
          options={JOB_TYPES}
          value={typeFilter}
          onChange={setTypeFilter}
        />
        <FilterDropdown
          label="Field"
          icon={GraduationCap}
          options={FIELDS}
          value={fieldFilter}
          onChange={setFieldFilter}
        />
        <FilterDropdown
          label="Location"
          icon={MapPin}
          options={LOCATIONS}
          value={locationFilter}
          onChange={setLocationFilter}
        />

        {/* Active filter count + clear */}
        {activeFilterCount > 0 && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-full
              bg-red-50 dark:bg-red-500/10 text-red-500 dark:text-red-400
              border border-red-200 dark:border-red-500/20
              hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" />
            Clear {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}
          </button>
        )}
      </div>

      {/* Render filtered results via render prop */}
      {children(filtered, activeFilterCount)}
    </>
  )
}

import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { calculateMLATSScore } from "@/lib/ml-scoring"
import type { MLATSResult } from "@/lib/ml-scoring"

// ── Student-facing resume analysis endpoint ────────────────────────────────
// POST /api/resume-analysis  { jobId: string }
//
// Allows authenticated students to preview how their resume scores against
// a specific job's required skills — BEFORE they apply.

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const { jobId } = body as { jobId: string }

    if (!jobId) {
      return NextResponse.json({ error: "jobId is required" }, { status: 400 })
    }

    // ── 1. Get the job's required skills ──
    const { data: job } = await supabase
      .from("job_postings")
      .select("required_skills")
      .eq("id", jobId)
      .eq("status", "active")
      .single()

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    const requiredSkills: string[] = job.required_skills ?? []
    if (requiredSkills.length === 0) {
      return NextResponse.json<MLATSResult>({
        score: 0, matched: [], partial: [], missing: [], reason: "no_skills",
        experienceYears: 0, educationLevel: null, skillSimilarities: [], tips: [],
      })
    }

    // ── 2. Get the student's resume from their profile ──
    const { data: profile } = await supabase
      .from("profiles")
      .select("resume_url")
      .eq("id", user.id)
      .single()

    const resumePath = profile?.resume_url ?? null

    if (!resumePath) {
      return NextResponse.json<MLATSResult>({
        score: 0, matched: [], partial: [], missing: requiredSkills, reason: "no_resume",
        experienceYears: 0, educationLevel: null,
        skillSimilarities: [], tips: ["Upload your resume first to see your match score"],
      })
    }

    // ── 3. Check file type ──
    const ext = resumePath.split(".").pop()?.toLowerCase()
    if (ext !== "pdf") {
      return NextResponse.json<MLATSResult>({
        score: 0, matched: [], partial: [], missing: requiredSkills, reason: "not_pdf",
        experienceYears: 0, educationLevel: null,
        skillSimilarities: [], tips: ["Upload your resume as a PDF for best ATS compatibility"],
      })
    }

    // ── 4. Get signed URL and fetch PDF ──
    const { data: signedData, error: signErr } = await supabase.storage
      .from("resumes")
      .createSignedUrl(resumePath, 120)

    if (signErr || !signedData?.signedUrl) {
      console.error("[Resume Analysis] createSignedUrl failed:", signErr)
      return NextResponse.json<MLATSResult>({
        score: 0, matched: [], partial: [], missing: requiredSkills, reason: "parse_error",
        experienceYears: 0, educationLevel: null, skillSimilarities: [], tips: [],
      })
    }

    const fetchRes = await fetch(signedData.signedUrl)
    if (!fetchRes.ok) {
      console.error("[Resume Analysis] fetch signed URL failed:", fetchRes.status)
      return NextResponse.json<MLATSResult>({
        score: 0, matched: [], partial: [], missing: requiredSkills, reason: "parse_error",
        experienceYears: 0, educationLevel: null, skillSimilarities: [], tips: [],
      })
    }

    const arrayBuf = await fetchRes.arrayBuffer()
    const buffer = Buffer.from(arrayBuf)

    // ── 5. Parse PDF ──
    let resumeText = ""
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const pdfParse = require("pdf-parse/lib/pdf-parse")
      const parsed = await pdfParse(buffer)
      resumeText = parsed.text ?? ""
    } catch (err) {
      console.error("[Resume Analysis] pdf-parse error:", err)
      return NextResponse.json<MLATSResult>({
        score: 0, matched: [], partial: [], missing: requiredSkills, reason: "parse_error",
        experienceYears: 0, educationLevel: null, skillSimilarities: [], tips: [],
      })
    }

    if (!resumeText.trim()) {
      return NextResponse.json<MLATSResult>({
        score: 0, matched: [], partial: [], missing: requiredSkills, reason: "no_text",
        experienceYears: 0, educationLevel: null,
        skillSimilarities: [], tips: ["Your resume appears to be a scanned image — use a text-based PDF for better results"],
      })
    }

    // ── 6. ML scoring ──
    const result = calculateMLATSScore(resumeText, requiredSkills)
    return NextResponse.json<MLATSResult>(result)

  } catch (err) {
    console.error("[Resume Analysis] unexpected error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

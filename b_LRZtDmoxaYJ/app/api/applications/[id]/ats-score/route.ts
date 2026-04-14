import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { calculateMLATSScore } from "@/lib/ml-scoring"
import type { MLATSResult } from "@/lib/ml-scoring"

// Re-export the result type for consumers
export type ATSResult = MLATSResult

// ── Route handler ──────────────────────────────────────────────────────────

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: applicationId } = await params
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    // ── 1. Fetch application ──
    const { data: application } = await supabase
      .from("job_applications")
      .select("id, job_id, student_id, resume_url")
      .eq("id", applicationId)
      .single()

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 })
    }

    // ── 2. Verify employer owns job + get required skills ──
    const { data: job } = await supabase
      .from("job_postings")
      .select("employer_id, required_skills")
      .eq("id", application.job_id)
      .single()

    if (!job || job.employer_id !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const requiredSkills: string[] = job.required_skills ?? []
    if (requiredSkills.length === 0) {
      return NextResponse.json<ATSResult>({
        score: 0, matched: [], partial: [], missing: [], reason: "no_skills",
        experienceYears: 0, educationLevel: null, skillSimilarities: [], tips: [],
      })
    }

    // ── 3. Resolve resume storage path ──
    let resumePath: string | null = application.resume_url ?? null

    // Fallback: check the student's profile resume
    if (!resumePath) {
      const { data: profileRow } = await supabase
        .from("profiles")
        .select("resume_url")
        .eq("id", application.student_id)
        .single()
      resumePath = profileRow?.resume_url ?? null
    }

    if (!resumePath) {
      return NextResponse.json<ATSResult>({
        score: 0, matched: [], partial: [], missing: requiredSkills, reason: "no_resume",
        experienceYears: 0, educationLevel: null, skillSimilarities: [], tips: [],
      })
    }

    // ── 4. Check file type — only PDF is parseable ──
    const ext = resumePath.split(".").pop()?.toLowerCase()
    if (ext !== "pdf") {
      return NextResponse.json<ATSResult>({
        score: 0, matched: [], partial: [], missing: requiredSkills, reason: "not_pdf",
        experienceYears: 0, educationLevel: null, skillSimilarities: [], tips: [],
      })
    }

    // ── 5. Get file via signed URL (mirrors how view-applications.tsx fetches it)
    //       Direct .download() is blocked by storage RLS for the employer's session.
    //       createSignedUrl works because employers are authenticated users.
    const { data: signedData, error: signErr } = await supabase.storage
      .from("resumes")
      .createSignedUrl(resumePath, 120) // 2-minute window is plenty

    if (signErr || !signedData?.signedUrl) {
      console.error("[ATS] createSignedUrl failed:", signErr)
      return NextResponse.json<ATSResult>({
        score: 0, matched: [], partial: [], missing: requiredSkills, reason: "parse_error",
        experienceYears: 0, educationLevel: null, skillSimilarities: [], tips: [],
      })
    }

    // ── 6. Fetch raw PDF bytes via the signed URL ──
    const fetchRes = await fetch(signedData.signedUrl)
    if (!fetchRes.ok) {
      console.error("[ATS] fetch signed URL failed:", fetchRes.status)
      return NextResponse.json<ATSResult>({
        score: 0, matched: [], partial: [], missing: requiredSkills, reason: "parse_error",
        experienceYears: 0, educationLevel: null, skillSimilarities: [], tips: [],
      })
    }

    const arrayBuf = await fetchRes.arrayBuffer()
    const buffer = Buffer.from(arrayBuf)

    // ── 7. Parse PDF text ──
    // Import from lib path to bypass pdf-parse v1's test-file access on require.
    let resumeText = ""
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const pdfParse = require("pdf-parse/lib/pdf-parse")
      const parsed = await pdfParse(buffer)
      resumeText = parsed.text ?? ""
    } catch (err) {
      console.error("[ATS] pdf-parse error:", err)
      return NextResponse.json<ATSResult>({
        score: 0, matched: [], partial: [], missing: requiredSkills, reason: "parse_error",
        experienceYears: 0, educationLevel: null, skillSimilarities: [], tips: [],
      })
    }

    if (!resumeText.trim()) {
      // PDF parsed but no extractable text (e.g. scanned image PDF)
      return NextResponse.json<ATSResult>({
        score: 0, matched: [], partial: [], missing: requiredSkills, reason: "no_text",
        experienceYears: 0, educationLevel: null, skillSimilarities: [], tips: [],
      })
    }

    // ── 8. ML-powered scoring ──
    const result = calculateMLATSScore(resumeText, requiredSkills)
    return NextResponse.json<ATSResult>(result)

  } catch (err) {
    console.error("[ATS] unexpected error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

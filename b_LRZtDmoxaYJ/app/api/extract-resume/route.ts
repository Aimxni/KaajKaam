import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { calculateMLATSScore } from "@/lib/ml-scoring"

// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require("pdf-parse/lib/pdf-parse")

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const { resumePath } = body

    if (!resumePath) {
      return NextResponse.json({ error: "resumePath is required" }, { status: 400 })
    }

    // 1. Get signed URL to download PDF
    const { data: signedData, error: signErr } = await supabase.storage
      .from("resumes")
      .createSignedUrl(resumePath, 120)

    if (signErr || !signedData?.signedUrl) {
      return NextResponse.json({ error: "Could not create signed URL" }, { status: 400 })
    }

    const fetchRes = await fetch(signedData.signedUrl)
    if (!fetchRes.ok) throw new Error("Fetch failed")

    const arrayBuf = await fetchRes.arrayBuffer()
    const buffer = Buffer.from(arrayBuf)

    // 2. Parse PDF
    const parsed = await pdfParse(buffer)
    const text = parsed.text ?? ""

    // 3. Save text back to Supabase Storage as `[userId]/resume_text.txt`
    const textPath = `${user.id}/resume_text.txt`
    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(textPath, text, { upsert: true, contentType: "text/plain" })

    if (uploadError) {
      console.error("[extract-resume] Upload error:", uploadError)
      return NextResponse.json({ error: "Failed to upload text cache" }, { status: 500 })
    }

    // 4. Pre-compute ML scores for all active jobs and cache them
    const { data: activeJobs } = await supabase
      .from("job_postings")
      .select("id, required_skills")
      .eq("status", "active")

    if (activeJobs && activeJobs.length > 0 && text.trim()) {
      const scores: Record<string, number> = {}
      for (const job of activeJobs) {
        const result = calculateMLATSScore(text, job.required_skills ?? [])
        scores[job.id] = result.score
      }
      const scoresJson = JSON.stringify(scores)
      const scoresPath = `${user.id}/job_scores.json`
      await supabase.storage
        .from("resumes")
        .upload(scoresPath, scoresJson, { upsert: true, contentType: "application/json" })
    }

    return NextResponse.json({ success: true, textPath })
  } catch (err: any) {
    console.error("[extract-resume] error:", err)
    return NextResponse.json({ error: "Internal server error", details: err?.message || err?.toString() }, { status: 500 })
  }
}

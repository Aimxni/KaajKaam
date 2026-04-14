import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { calculateMLATSScore } from "@/lib/ml-scoring"

export async function GET() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  // Check if cached scores exist
  const { data: scoresBlob } = await supabase.storage
    .from("resumes")
    .download(`${user.id}/job_scores.json`)

  if (!scoresBlob) {
    return NextResponse.json({ computing: true })
  }

  const cachedScores: Record<string, number> = JSON.parse(await scoresBlob.text())

  // Fetch active jobs
  const { data: jobPostingsRaw } = await supabase
    .from("job_postings")
    .select(
      "id, title, company_name, location, type, stipend, deadline, description, requirements, required_skills, created_at",
    )
    .eq("status", "active")
    .order("created_at", { ascending: false })

  let jobPostings = jobPostingsRaw ?? []

  // For any uncached jobs (posted after resume upload), compute on demand
  const { data: resumeTextBlob } = await supabase.storage
    .from("resumes")
    .download(`${user.id}/resume_text.txt`)
  const resumeText = resumeTextBlob ? await resumeTextBlob.text() : ""

  const scored = jobPostings.map(job => {
    const mlScore = cachedScores[job.id] !== undefined
      ? cachedScores[job.id]
      : (resumeText.trim() ? calculateMLATSScore(resumeText, job.required_skills ?? []).score : 0)
    return { ...job, mlScore }
  })

  return NextResponse.json({ computing: false, jobs: scored })
}

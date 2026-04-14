import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/saved-jobs — list saved jobs for the current student
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data, error } = await supabase
    .from("saved_jobs")
    .select("id, job_id, created_at, job_postings(id, title, company_name, location, type, stipend, deadline, description, created_at)")
    .eq("student_id", user.id)
    .order("created_at", { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ savedJobs: data ?? [] })
}

// POST /api/saved-jobs — save a job
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { jobId } = body
  if (!jobId) return NextResponse.json({ error: "jobId required" }, { status: 400 })

  const { error } = await supabase
    .from("saved_jobs")
    .insert({ student_id: user.id, job_id: jobId })

  if (error) {
    // Duplicate key = already saved, that's fine
    if (error.code === "23505") {
      return NextResponse.json({ saved: true, message: "Already saved" })
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ saved: true })
}

// DELETE /api/saved-jobs — unsave a job
export async function DELETE(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const jobId = searchParams.get("jobId")
  if (!jobId) return NextResponse.json({ error: "jobId required" }, { status: 400 })

  const { error } = await supabase
    .from("saved_jobs")
    .delete()
    .eq("student_id", user.id)
    .eq("job_id", jobId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ unsaved: true })
}

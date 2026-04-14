import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// ── GET — fetch all messages for an application ────────────────────────────
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: applicationId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  // RLS on application_messages enforces that only the student or employer for this application can read
  const { data: messages, error } = await supabase
    .from("application_messages")
    .select("id, sender_id, sender_role, sender_name, content, created_at")
    .eq("application_id", applicationId)
    .order("created_at", { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json(messages ?? [])
}

// ── POST — send a message ──────────────────────────────────────────────────
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: applicationId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const content = (body?.content ?? "").trim()
  if (!content) return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 })

  // Determine sender role from profiles table
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single()

  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 })

  const senderRole = profile.role as "student" | "employer"
  const senderName = profile.full_name ?? user.user_metadata?.full_name ?? user.email ?? "Unknown"

  // RLS handles authorization (student→own application, employer→their job postings)
  const { data: message, error: insertErr } = await supabase
    .from("application_messages")
    .insert({
      application_id: applicationId,
      sender_id: user.id,
      sender_role: senderRole,
      sender_name: senderName,
      content,
    })
    .select("id, sender_id, sender_role, sender_name, content, created_at")
    .single()

  if (insertErr) return NextResponse.json({ error: insertErr.message }, { status: 500 })

  // ── Notify the other party ──
  if (senderRole === "student") {
    // Notify the employer
    const { data: application } = await supabase
      .from("job_applications")
      .select("job_id, student_name")
      .eq("id", applicationId)
      .single()

    if (application) {
      const { data: job } = await supabase
        .from("job_postings")
        .select("employer_id, title")
        .eq("id", application.job_id)
        .single()

      if (job) {
        await supabase.from("notifications").insert({
          user_id: job.employer_id,
          title: "New Reply from Applicant",
          message: `${application.student_name ?? "A student"} replied to your interview invitation for "${job.title}".`,
          type: "info",
          application_id: applicationId,
        })
      }
    }
  } else {
    // Employer sent a follow-up — notify the student
    const { data: application } = await supabase
      .from("job_applications")
      .select("student_id, job_id")
      .eq("id", applicationId)
      .single()

    if (application) {
      const { data: job } = await supabase
        .from("job_postings")
        .select("title, company_name")
        .eq("id", application.job_id)
        .single()

      if (job) {
        await supabase.from("notifications").insert({
          user_id: application.student_id,
          title: "New message from employer",
          message: `${job.company_name} sent you a message about your "${job.title}" application.`,
          type: "info",
          application_id: applicationId,
        })
      }
    }
  }

  return NextResponse.json(message)
}

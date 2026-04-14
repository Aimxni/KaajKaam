import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const VALID_STATUSES = ["pending", "reviewed", "shortlisted", "rejected", "waitlisted"] as const
type AppStatus = (typeof VALID_STATUSES)[number]

function notificationContent(status: AppStatus, jobTitle: string, companyName: string) {
  switch (status) {
    case "shortlisted":
      return {
        title: "🎉 Interview Invitation!",
        message: `${companyName} has invited you to an interview for the "${jobTitle}" position. Open this notification to read their message and reply.`,
        type: "success" as const,
      }
    case "rejected":
      return {
        title: "Application Update",
        message: `Thank you for applying to "${jobTitle}" at ${companyName}. After careful review, your application was not selected at this time. We wish you the best in your search!`,
        type: "info" as const,
      }
    case "waitlisted":
      return {
        title: "Application Waitlisted",
        message: `Your application for "${jobTitle}" at ${companyName} has been added to the waitlist. You'll hear back if a position opens up.`,
        type: "warning" as const,
      }
    default:
      return {
        title: "Application Status Updated",
        message: `Your application for "${jobTitle}" at ${companyName} has been updated to ${status}.`,
        type: "info" as const,
      }
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json()
  const status = body?.status as string

  if (!VALID_STATUSES.includes(status as AppStatus)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  // Fetch application
  const { data: application, error: appErr } = await supabase
    .from("job_applications")
    .select("id, student_id, job_id, student_name")
    .eq("id", id)
    .single()

  if (appErr || !application) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 })
  }

  // Verify employer owns the job
  const { data: job, error: jobErr } = await supabase
    .from("job_postings")
    .select("employer_id, title, company_name")
    .eq("id", application.job_id)
    .single()

  if (jobErr || !job || job.employer_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  // Update application status
  const { error: updateErr } = await supabase
    .from("job_applications")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 })
  }

  // ── If shortlisted: create the initial invitation message in the conversation thread ──
  if (status === "shortlisted") {
    const employerName = user.user_metadata?.full_name ?? job.company_name
    await supabase.from("application_messages").insert({
      application_id: id,
      sender_id: user.id,
      sender_role: "employer",
      sender_name: employerName,
      content: `Hi ${application.student_name ?? "there"}! We're excited to let you know that you have been selected for an interview for the "${job.title}" position at ${job.company_name}. 🎉\n\nWe were impressed with your profile and would love to learn more about you. Please reply to this message with your availability and any questions you may have.\n\nWe look forward to speaking with you!\n\nBest regards,\n${employerName}\n${job.company_name}`,
    })
  }

  // Insert notification for the student (with application_id so they can open the thread)
  const notif = notificationContent(status as AppStatus, job.title, job.company_name)
  await supabase.from("notifications").insert({
    user_id: application.student_id,
    title: notif.title,
    message: notif.message,
    type: notif.type,
    application_id: status === "shortlisted" ? id : null,
  })

  return NextResponse.json({ ok: true })
}

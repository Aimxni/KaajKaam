import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  const supabase = await createClient()

  // Must be authenticated — we need the viewer's ID for deduplication
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ ok: true }) // silently ignore unauthenticated pings

  // Deduplicating RPC: inserts into job_view_log and only increments if it's a new row
  const { error } = await supabase.rpc("increment_job_views_unique", {
    p_job_id: id,
    p_viewer_id: user.id,
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ ok: true })
}

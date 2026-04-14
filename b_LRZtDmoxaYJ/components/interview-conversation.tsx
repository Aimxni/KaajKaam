"use client"

import { useState, useEffect, useRef } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Send, MessageSquare, Building2, GraduationCap } from "lucide-react"

export interface Message {
  id: string
  sender_id: string
  sender_role: "employer" | "student"
  sender_name: string | null
  content: string
  created_at: string
}

interface InterviewConversationProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  applicationId: string
  currentUserId: string
  currentUserRole: "student" | "employer"
  /** Label shown in the header — e.g. "Interview – Software Engineer at EMS-Tech" */
  title?: string
}

export function InterviewConversation({
  open,
  onOpenChange,
  applicationId,
  currentUserId,
  currentUserRole,
  title = "Interview Conversation",
}: InterviewConversationProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [reply, setReply] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Load messages when dialog opens
  useEffect(() => {
    if (!open) return
    setLoading(true)
    fetch(`/api/applications/${applicationId}/messages`)
      .then((r) => r.json())
      .then((data) => {
        setMessages(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [open, applicationId])

  // Scroll to bottom when messages update
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 80)
    }
  }, [messages])

  async function handleSend() {
    const content = reply.trim()
    if (!content) return
    setSending(true)
    setError(null)

    const res = await fetch(`/api/applications/${applicationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    })

    if (res.ok) {
      const newMsg: Message = await res.json()
      setMessages((prev) => [...prev, newMsg])
      setReply("")
    } else {
      const d = await res.json().catch(() => ({}))
      setError(d?.error ?? "Failed to send. Please try again.")
    }
    setSending(false)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg w-full flex flex-col" style={{ maxHeight: "85vh" }}>
        {/* Header */}
        <DialogHeader className="pb-3 border-b border-border shrink-0">
          <DialogTitle className="font-display text-base flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-400" />
            <span className="truncate">{title}</span>
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            {currentUserRole === "student"
              ? "Reply directly to your interviewer below."
              : "Continue the conversation with this applicant."}
          </p>
        </DialogHeader>

        {/* Message thread */}
        <div className="flex-1 overflow-y-auto space-y-3 py-3 min-h-0">
          {loading ? (
            <div className="py-12 flex flex-col items-center gap-2 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">Loading messages…</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No messages yet.</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.sender_id === currentUserId
              const isEmployer = msg.sender_role === "employer"

              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${isMe ? "flex-row-reverse" : "flex-row"}`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                      isEmployer
                        ? "bg-blue-500/15 text-blue-400"
                        : "bg-cyan-500/15 text-cyan-500"
                    }`}
                  >
                    {isEmployer
                      ? <Building2 className="w-4 h-4" />
                      : <GraduationCap className="w-4 h-4" />
                    }
                  </div>

                  {/* Bubble */}
                  <div className={`max-w-[78%] space-y-1 ${isMe ? "items-end" : "items-start"} flex flex-col`}>
                    <div className="flex items-center gap-1.5">
                      {!isMe && (
                        <span className="text-[11px] font-semibold text-muted-foreground">
                          {msg.sender_name ?? (isEmployer ? "Employer" : "Student")}
                        </span>
                      )}
                      <span className="text-[10px] text-muted-foreground/50">
                        {new Date(msg.created_at).toLocaleTimeString("en-GB", {
                          hour: "2-digit",
                          minute: "2-digit",
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </div>
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                        isMe
                          ? "bg-blue-500/15 dark:bg-blue-500/20 text-foreground rounded-tr-sm"
                          : "bg-blue-50 dark:bg-blue-950/25 text-foreground rounded-tl-sm border border-blue-100 dark:border-blue-800/40"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                </div>
              )
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Reply box */}
        <div className="border-t border-border pt-3 shrink-0 space-y-2">
          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}
          <Textarea
            placeholder="Write your reply… (Ctrl+Enter to send)"
            className="min-h-[80px] resize-none rounded-xl text-sm bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/50 focus-visible:ring-blue-400/40"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={sending}
          />
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-muted-foreground/50">Ctrl+Enter to send</p>
            <Button
              onClick={handleSend}
              disabled={!reply.trim() || sending}
              className="btn-gradient rounded-xl h-9 px-5 text-sm font-semibold cursor-pointer"
            >
              {sending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
              ) : (
                <Send className="w-3.5 h-3.5 mr-1.5" />
              )}
              Send
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

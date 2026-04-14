"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Bell,
  CheckCircle2,
  AlertCircle,
  Info,
  Clock,
  BellOff,
  MessageSquare,
} from "lucide-react";
import { InterviewConversation } from "@/components/interview-conversation";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  created_at: string;
  application_id: string | null;
}

interface NotificationsPanelProps {
  notifications: Notification[];
  unreadCount: number;
  currentUserId: string;
}

const TYPE_ICON = {
  success: CheckCircle2,
  warning: Clock,
  error: AlertCircle,
  info: Info,
};

const TYPE_COLOR: Record<string, string> = {
  success: "text-blue-500 bg-blue-500/10",
  warning: "text-amber-500 bg-amber-500/10",
  error: "text-red-500 bg-red-500/10",
  info: "text-blue-400 bg-blue-400/10",
};

export function NotificationsPanel({
  notifications: initial,
  unreadCount: initialUnread,
  currentUserId,
}: NotificationsPanelProps) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(initial);
  const [unreadCount, setUnreadCount] = useState(initialUnread);

  // Conversation state
  const [convoOpen, setConvoOpen] = useState(false);
  const [activeNotif, setActiveNotif] = useState<Notification | null>(null);

  const supabase = createClient();

  async function handleOpen(next: boolean) {
    setOpen(next);
    if (next && unreadCount > 0) {
      const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
      if (unreadIds.length > 0) {
        await supabase
          .from("notifications")
          .update({ read: true })
          .in("id", unreadIds);
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
      }
    }
  }

  function openConversation(notif: Notification) {
    setActiveNotif(notif);
    setOpen(false); // close the notifications panel first
    setConvoOpen(true);
  }

  return (
    <>
      {/* Notifications panel */}
      <Dialog open={open} onOpenChange={handleOpen}>
        <DialogTrigger asChild>
          <button
            className="relative text-muted-foreground hover:text-foreground transition-colors cursor-pointer p-2 rounded-lg hover:bg-foreground/6"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4 text-black dark:text-white" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-400 rounded-full" />
            )}
          </button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader className="pb-4 border-b border-border">
            <DialogTitle className="font-display text-base flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-400" />
              Notifications
              {unreadCount > 0 && (
                <span className="ml-1 text-xs font-semibold bg-blue-400/15 text-blue-400 px-2 py-0.5 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </DialogTitle>
          </DialogHeader>

          {notifications.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 bg-secondary rounded-2xl flex items-center justify-center">
                <BellOff className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-semibold">All caught up!</p>
              <p className="text-xs text-muted-foreground">
                No notifications yet. Apply to internships to get updates.
              </p>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              {notifications.map((notif) => {
                const Icon =
                  TYPE_ICON[notif.type as keyof typeof TYPE_ICON] ?? Info;
                const colorClass = TYPE_COLOR[notif.type] ?? TYPE_COLOR.info;
                const hasConversation = !!notif.application_id;

                return (
                  <div
                    key={notif.id}
                    className={`flex gap-3 p-4 rounded-xl border transition-colors ${
                      notif.read
                        ? "border-border bg-card"
                        : "border-blue-400/20 bg-blue-400/5"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${colorClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold leading-snug">
                          {notif.title}
                        </p>
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        {notif.message}
                      </p>
                      <p className="text-[10px] text-muted-foreground/50 mt-2">
                        {new Date(notif.created_at).toLocaleDateString(
                          "en-GB",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </p>

                      {/* Reply button — shown for interview invitations and message notifications */}
                      {hasConversation && (
                        <button
                          onClick={() => openConversation(notif)}
                          className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-blue-800 hover:text-blue-900 bg-blue-200/60 hover:bg-blue-200 dark:text-cyan-400 dark:hover:text-cyan-300 dark:bg-cyan-400/10 dark:hover:bg-cyan-400/15 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          View &amp; Reply
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Conversation dialog — opens when student clicks "View & Reply" */}
      {activeNotif?.application_id && (
        <InterviewConversation
          open={convoOpen}
          onOpenChange={setConvoOpen}
          applicationId={activeNotif.application_id}
          currentUserId={currentUserId}
          currentUserRole="student"
          title={activeNotif.title.replace("🎉 ", "")}
        />
      )}
    </>
  );
}

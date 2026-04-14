"use client"

import { useRouter } from "next/navigation"
import type { Lang } from "@/lib/translations"

interface LanguageToggleProps {
  current: Lang
  /** "light" = white text (for gradient headers), "dark" = default text, "adaptive" = adapts to theme */
  variant?: "light" | "dark" | "adaptive"
}

export function LanguageToggle({ current, variant = "light" }: LanguageToggleProps) {
  const router = useRouter()

  function toggle(lang: Lang) {
    document.cookie = `lang=${lang}; path=/; max-age=31536000; SameSite=Lax`
    router.refresh()
  }

  const isLight = variant === "light"
  const isAdaptive = variant === "adaptive"

  const wrapClass = isLight
    ? "border-white/25 bg-white/10"
    : isAdaptive
    ? "border-foreground/15 bg-foreground/8"
    : "border-border bg-secondary"

  const activeClass = isLight
    ? "bg-white/25 text-white"
    : isAdaptive
    ? "bg-foreground/15 text-foreground"
    : "bg-primary text-primary-foreground"

  const inactiveClass = isLight
    ? "text-white/60 hover:text-white hover:bg-white/10"
    : isAdaptive
    ? "text-foreground/50 hover:text-foreground hover:bg-foreground/8"
    : "text-muted-foreground hover:text-foreground hover:bg-background"

  const dividerClass = isLight ? "bg-white/25" : isAdaptive ? "bg-foreground/15" : "bg-border"

  return (
    <div
      className={`flex items-center rounded-lg border text-xs font-semibold overflow-hidden ${wrapClass}`}
      title="Switch language / ভাষা পরিবর্তন"
    >
      <button
        onClick={() => toggle("en")}
        className={`px-2.5 py-1.5 transition-colors cursor-pointer ${current === "en" ? activeClass : inactiveClass}`}
      >
        EN
      </button>
      <span className={`w-px h-4 ${dividerClass}`} />
      <button
        onClick={() => toggle("bn")}
        className={`px-2.5 py-1.5 transition-colors cursor-pointer ${current === "bn" ? activeClass : inactiveClass}`}
      >
        বাং
      </button>
    </div>
  )
}

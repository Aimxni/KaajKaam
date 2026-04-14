"use client"

import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { Sun, Moon } from "lucide-react"

interface ThemeToggleProps {
  /** "ghost-light" = white icons for dark/gradient headers, "ghost-dark" = adapts to theme, "adaptive" = adapts to theme */
  variant?: "ghost-light" | "ghost-dark" | "adaptive"
}

export function ThemeToggle({ variant = "ghost-light" }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Avoid hydration mismatch — only render after mount
  useEffect(() => setMounted(true), [])
  if (!mounted) return <div className="w-9 h-9" />

  const isDark = resolvedTheme === "dark"

  const baseClasses =
    "w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer"

  const variantClasses =
    variant === "ghost-light"
      ? "bg-white/10 hover:bg-white/20 border border-white/20 text-white"
      : variant === "adaptive"
      ? "bg-foreground/8 hover:bg-foreground/12 border border-foreground/15 text-foreground"
      : "bg-secondary hover:bg-secondary/80 border border-border text-foreground"

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={`${baseClasses} ${variantClasses}`}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  )
}

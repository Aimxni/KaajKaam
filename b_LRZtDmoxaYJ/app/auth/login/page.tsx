"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Briefcase, GraduationCap, Building2, AlertCircle, Loader2 } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const roleParam = searchParams.get("role")

  const [selectedRole, setSelectedRole] = useState<"student" | "employer" | null>(
    roleParam === "student" || roleParam === "employer" ? roleParam : null
  )
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedRole) {
      setError("Please select whether you are a student or employer")
      return
    }

    setError(null)
    setIsLoading(true)

    const supabase = createClient()

    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setError(authError.message)
      setIsLoading(false)
      return
    }

    if (data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single()

      if (profile && profile.role !== selectedRole) {
        await supabase.auth.signOut()
        setError(`This account is registered as a ${profile.role}. Please select the correct role.`)
        setIsLoading(false)
        return
      }

      router.push(selectedRole === "student" ? "/dashboard/student" : "/dashboard/employer")
    }
  }

  return (
    <div className="page-bg min-h-screen flex flex-col relative overflow-hidden">

      {/* Background accent glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-80px] left-1/2 -translate-x-1/2 w-[600px] h-[500px] rounded-full blur-[130px] opacity-30" style={{ background: "#003a80" }} />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full blur-[110px] opacity-20" style={{ background: "#0090cc" }} />
      </div>

      {/* Top nav */}
      <header className="relative z-10 px-4 pt-4">
        <div className="max-w-6xl mx-auto glass-night rounded-2xl px-5 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 cursor-pointer">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <span className="text-white text-sm font-bold tracking-tight" style={{ fontFamily: "var(--font-inter-tight, sans-serif)" }}>InternHub</span>
          </Link>
          <ThemeToggle variant="ghost-light" />
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center py-12 px-4 relative z-10">
        <div className="w-full max-w-md">

          {/* Glass card */}
          <div className="glass-card-night overflow-hidden">
            {/* Top gradient line */}
            <div className="h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />

            <div className="p-8">
              {/* Header */}
              <div className="text-center mb-8">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-400/20 flex items-center justify-center mx-auto mb-5">
                  <Briefcase className="w-6 h-6 text-blue-300" />
                </div>
                <h1 className="text-white text-2xl font-bold tracking-tight mb-1.5" style={{ fontFamily: "var(--font-inter-tight, sans-serif)" }}>Welcome back</h1>
                <p className="text-white/55 text-sm">Sign in to your InternHub account</p>
              </div>

              {/* Role Selection */}
              <div className="mb-6">
                <Label className="text-xs font-medium text-white/45 uppercase tracking-wider mb-3 block">
                  I am a...
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedRole("student")}
                    className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer text-center ${
                      selectedRole === "student"
                        ? "border-blue-400/50 bg-blue-500/15 shadow-sm shadow-blue-500/15"
                        : "border-white/12 hover:border-white/25 bg-white/4"
                    }`}
                  >
                    <GraduationCap className={`w-6 h-6 mx-auto mb-2 transition-colors ${
                      selectedRole === "student" ? "text-blue-300" : "text-white/45"
                    }`} />
                    <span className={`text-sm font-semibold transition-colors ${
                      selectedRole === "student" ? "text-blue-300" : "text-white/75"
                    }`}>
                      Student
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole("employer")}
                    className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer text-center ${
                      selectedRole === "employer"
                        ? "border-cyan-400/50 bg-cyan-500/15 shadow-sm shadow-cyan-500/15"
                        : "border-white/12 hover:border-white/25 bg-white/4"
                    }`}
                  >
                    <Building2 className={`w-6 h-6 mx-auto mb-2 transition-colors ${
                      selectedRole === "employer" ? "text-cyan-300" : "text-white/45"
                    }`} />
                    <span className={`text-sm font-semibold transition-colors ${
                      selectedRole === "employer" ? "text-cyan-300" : "text-white/75"
                    }`}>
                      Employer
                    </span>
                  </button>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-500/12 border border-red-400/25 rounded-xl text-red-300 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-sm font-medium text-white/75">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="rounded-xl bg-white/6 border-white/14 text-white placeholder:text-white/35 focus-visible:ring-blue-400/40"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-sm font-medium text-white/75">Password</Label>
                    <Link href="/auth/forgot-password" className="text-xs text-white/45 hover:text-white/80 transition-colors font-medium">
                      Forgot password?
                    </Link>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="rounded-xl bg-white/6 border-white/14 text-white placeholder:text-white/35 focus-visible:ring-blue-400/40"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full rounded-xl h-11 font-semibold cursor-pointer mt-2"
                  style={{ background: "linear-gradient(135deg, #004a96 0%, #007ac8 50%, #00a0d8 100%)", color: "#ffffff" }}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center text-sm text-white/50">
                Don&apos;t have an account?{" "}
                <Link
                  href={selectedRole ? `/auth/sign-up?role=${selectedRole}` : "/auth/sign-up"}
                  className="text-white font-semibold hover:underline underline-offset-4"
                >
                  Sign up free
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

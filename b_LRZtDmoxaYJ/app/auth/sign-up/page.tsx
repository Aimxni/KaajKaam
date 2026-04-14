"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Briefcase,
  GraduationCap,
  Building2,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Mail,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function SignUpPage() {
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role");

  const [selectedRole, setSelectedRole] = useState<
    "student" | "employer" | null
  >(roleParam === "student" || roleParam === "employer" ? roleParam : null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedRole) {
      setError("Please select whether you are a student or employer");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (selectedRole === "employer" && !companyName.trim()) {
      setError("Company name is required for employers");
      return;
    }

    setError(null);
    setIsLoading(true);

    const supabase = createClient();

    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
          `${window.location.origin}/auth/callback`,
        data: {
          full_name: fullName,
          role: selectedRole,
          company_name: selectedRole === "employer" ? companyName : null,
        },
      },
    });

    if (authError) {
      setError(authError.message);
      setIsLoading(false);
      return;
    }

    setIsSuccess(true);
    setIsLoading(false);
  };

  const PageShell = ({ children }: { children: React.ReactNode }) => (
    <div className="page-bg min-h-screen flex flex-col relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-80px] left-1/2 -translate-x-1/2 w-[600px] h-[500px] rounded-full blur-[130px] opacity-30" style={{ background: "#003a80" }} />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full blur-[110px] opacity-20" style={{ background: "#0090cc" }} />
      </div>
      <header className="relative z-10 px-4 pt-4">
        <div className="max-w-6xl mx-auto glass-night rounded-2xl px-5 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 cursor-pointer">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <span className="text-white text-sm font-bold tracking-tight" style={{ fontFamily: "var(--font-inter-tight, sans-serif)" }}>
              InternHub
            </span>
          </Link>
          <ThemeToggle variant="ghost-light" />
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center py-12 px-4 relative z-10">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );

  if (isSuccess) {
    return (
      <PageShell>
        <div className="glass-card-night overflow-hidden text-center">
          <div className="h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />
          <div className="p-8">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/15 border border-blue-400/20 flex items-center justify-center mx-auto mb-6">
              <Mail className="w-8 h-8 text-blue-300" />
            </div>
            <h1 className="text-white text-2xl font-bold tracking-tight mb-2" style={{ fontFamily: "var(--font-inter-tight, sans-serif)" }}>
              Check your email
            </h1>
            <p className="text-white/55 text-sm mb-6 leading-relaxed">
              We&apos;ve sent a confirmation link to{" "}
              <span className="text-white font-medium">{email}</span>.
              Click the link to verify your account.
            </p>
            <div className="flex items-center justify-center gap-2 text-cyan-300 text-sm mb-6">
              <CheckCircle2 className="w-4 h-4" />
              Account created successfully
            </div>
            <Link href="/auth/login">
              <Button variant="outline" className="w-full rounded-xl cursor-pointer border-white/20 text-white hover:bg-white/8">
                Back to Sign In
              </Button>
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="glass-card-night overflow-hidden">
        <div className="h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />

        <div className="p-8">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-400/20 flex items-center justify-center mx-auto mb-5">
              <Briefcase className="w-6 h-6 text-blue-300" />
            </div>
            <h1 className="text-white text-2xl font-bold tracking-tight mb-1.5" style={{ fontFamily: "var(--font-inter-tight, sans-serif)" }}>
              Create your account
            </h1>
            <p className="text-white/55 text-sm">
              Start your journey with InternHub — it&apos;s free
            </p>
          </div>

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

          <form onSubmit={handleSignUp} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/12 border border-red-400/25 rounded-xl text-red-300 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="fullName" className="text-sm font-medium text-white/75">
                Full Name
              </Label>
              <Input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Rafiul Islam"
                required
                className="rounded-xl bg-white/6 border-white/14 text-white placeholder:text-white/35 focus-visible:ring-blue-400/40"
              />
            </div>

            {selectedRole === "employer" && (
              <div className="space-y-1.5">
                <Label htmlFor="companyName" className="text-sm font-medium text-white/75">
                  Company Name
                </Label>
                <Input
                  id="companyName"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Acme Technologies Ltd."
                  required
                  className="rounded-xl bg-white/6 border-white/14 text-white placeholder:text-white/35 focus-visible:ring-blue-400/40"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium text-white/75">
                Email
              </Label>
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
              <Label htmlFor="password" className="text-sm font-medium text-white/75">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="rounded-xl bg-white/6 border-white/14 text-white placeholder:text-white/35 focus-visible:ring-blue-400/40"
              />
              <p className="text-xs text-white/40">
                Must be at least 6 characters
              </p>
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
                  Creating account...
                </>
              ) : (
                "Create Free Account"
              )}
            </Button>

            <p className="text-xs text-white/40 text-center leading-relaxed">
              By signing up, you agree to our{" "}
              <Link href="#" className="text-white/70 hover:text-white hover:underline underline-offset-2">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="#" className="text-white/70 hover:text-white hover:underline underline-offset-2">
                Privacy Policy
              </Link>
            </p>
          </form>

          <div className="mt-6 text-center text-sm text-white/50">
            Already have an account?{" "}
            <Link
              href={selectedRole ? `/auth/login?role=${selectedRole}` : "/auth/login"}
              className="text-white font-semibold hover:underline underline-offset-4"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

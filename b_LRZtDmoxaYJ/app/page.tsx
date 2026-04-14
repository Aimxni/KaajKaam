"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  GraduationCap,
  Building2,
  Briefcase,
  ArrowRight,
  CheckCircle,
  Zap,
  Shield,
  Globe,
  Search,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

/* ─── Palette — Evening Night / Visions of Grandeur ─── */
const C = {
  c1: "#b5dff5", // pale cyan      (Evening Night light end)
  c2: "#bfcef5", // periwinkle     (blue midpoint)
  c3: "#a8c4ee", // steel blue     (deeper blue)
  c4: "#cce4f8", // powder blue    (Student card)
  c5: "#b8eaf8", // pale aqua      (Employer card)
  deep: "#001840", // dark navy text
  // aliases
  lav1: "#b5dff5",
  lav2: "#bfcef5",
  lav3: "#a8c4ee",
  lav4: "#cce4f8",
  lav5: "#b8eaf8",
};

const UNIS = [
  "BUET",
  "DU",
  "NSU",
  "BRAC",
  "IUT",
  "AIUB",
  "RUET",
  "CUET",
  "SUST",
  "JU",
  "RU",
  "DIU",
];

export default function HomePage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="dp-page">
      {/* ── Ambient background glow ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-40 left-1/4 w-[900px] h-[600px] rounded-full blur-[180px] opacity-20"
          style={{
            background: "radial-gradient(ellipse, #003080 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute top-[55%] right-[-150px] w-[600px] h-[600px] rounded-full blur-[150px] opacity-18"
          style={{ background: "#0090c8" }}
        />
      </div>

      {/* ════════════════════════════════════
          NAV
      ════════════════════════════════════ */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-10 h-[72px] transition-all duration-300 ${
          scrolled
            ? "backdrop-blur-xl bg-black/25 border-b border-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
            style={{ background: C.lav2 }}
          >
            <Briefcase className="w-4.5 h-4.5 text-black" />
          </div>
          <span
            className="text-white font-bold text-base tracking-tight"
            style={{
              fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)",
            }}
          >
            InternHub
          </span>
        </Link>

        {/* Centre links */}
        <div className="hidden md:flex items-center gap-7">
          {[
            { label: "Find Jobs", href: "#" },
            { label: "For Employers", href: "#" },
            { label: "Career Advice", href: "#" },
          ].map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="text-white/70 hover:text-white text-sm transition-colors duration-200"
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          <ThemeToggle variant="ghost-light" />
          <Link
            href="/auth/login"
            className="text-white/70 hover:text-white text-sm transition-colors px-3 py-2"
          >
            Sign In
          </Link>
          <Link href="/auth/sign-up">
            <button
              className="text-black text-sm font-bold px-5 py-2.5 rounded-full transition-all duration-200 hover:opacity-85 hover:-translate-y-px"
              style={{ background: C.lav1 }}
            >
              Get Started
            </button>
          </Link>
        </div>
      </nav>

      {/* ════════════════════════════════════
          HERO
      ════════════════════════════════════ */}
      <section className="relative pt-44 pb-24 px-6 md:px-10 max-w-[1440px] mx-auto">
        {/* Badge */}
        <div className="dp-fade-up inline-flex items-center gap-2.5 mb-10">
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ background: C.lav2 }}
          />
          <span className="text-white/70 text-xs tracking-[0.18em] uppercase font-medium">
            Bangladesh&apos;s #1 Job Platform
          </span>
        </div>

        {/* Massive headline */}
        <h1
          className="dp-fade-up dp-delay-1 mb-10"
          style={{
            fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)",
            fontWeight: 900,
            fontSize: "clamp(68px, 10.5vw, 156px)",
            lineHeight: 0.91,
            letterSpacing: "-0.04em",
          }}
        >
          Land your
          <br />
          dream
          <br />
          <span style={{ color: C.lav1 }}>job.</span>
        </h1>

        {/* Subtitle + CTAs */}
        <div className="dp-fade-up dp-delay-2 flex flex-col md:flex-row items-start md:items-center gap-8 max-w-2xl">
          <p className="text-white/70 text-[15px] leading-relaxed max-w-[300px]">
            Connect with top companies, gain real-world experience, and
            kickstart your career — built for Bangladeshi students.
          </p>

          {/* Search pill */}
          <div className="flex items-stretch gap-0 border border-white/10 rounded-full overflow-hidden bg-white/4 backdrop-blur-sm shrink-0">
            <div className="flex items-center gap-2 px-4 py-3">
              <Search className="w-4 h-4 text-white/70 shrink-0" />
              <input
                type="text"
                placeholder="Role, company…"
                className="bg-transparent text-white text-sm placeholder:text-white/70 focus:outline-none w-40"
              />
            </div>
            <button
              className="text-black text-sm font-bold px-6 py-3 transition-all hover:opacity-85 shrink-0"
              style={{ background: C.lav2 }}
            >
              Search
            </button>
          </div>
        </div>

        {/* Trust line */}
        <p className="dp-fade-up dp-delay-3 mt-7 text-white/70 text-xs tracking-wide">
          Trusted by students from BUET, DU, NSU, BRAC, IUT &amp; more
        </p>
      </section>

      {/* ════════════════════════════════════
          UNIVERSITIES — static row
      ════════════════════════════════════ */}
      <div className="border-t border-b border-white/[0.07] py-4">
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-2 px-6">
          {UNIS.map((uni) => (
            <span
              key={uni}
              className="text-white/100 text-[11px] tracking-[0.25em] uppercase font-medium"
              style={{ textShadow: "0 0 6px rgba(255,255,255,0.38)" }}
            >
              {uni}
            </span>
          ))}
        </div>
      </div>

      {/* ════════════════════════════════════
          WHY INTERNHUB — lavender project cards
      ════════════════════════════════════ */}
      <section className="py-28 px-6 md:px-10 max-w-[1440px] mx-auto">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14">
          <div>
            <p className="text-white/70 text-[11px] tracking-[0.2em] uppercase font-semibold mb-5">
              Why InternHub
            </p>
            <h2
              style={{
                fontFamily:
                  "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                fontWeight: 900,
                fontSize: "clamp(48px, 7vw, 96px)",
                letterSpacing: "-0.04em",
                lineHeight: 0.92,
              }}
            >
              Everything
              <br />
              you need.
            </h2>
          </div>
          <p className="text-white/100 text-sm max-w-xs leading-relaxed hidden md:block pb-2">
            One platform to find, apply, and land your perfect job in
            Bangladesh.
          </p>
        </div>

        {/* Three cards */}
        <div className="grid md:grid-cols-3 gap-4">
          {[
            {
              icon: Zap,
              bg: C.lav1,
              title: "One-tap Apply",
              desc: "Upload your resume once. Apply to any job instantly — no repetitive forms, no friction.",
              tag: "Fast",
            },
            {
              icon: Shield,
              bg: C.lav2,
              title: "Verified Companies",
              desc: "Every employer is vetted. No spam, no scams — only genuine opportunities from real companies.",
              tag: "Trusted",
            },
            {
              icon: Globe,
              bg: C.lav3,
              title: "Bangladesh-Focused",
              desc: "Built specifically for Bangladeshi universities, students, and companies — not a generic global tool.",
              tag: "Local",
            },
          ].map(({ icon: Icon, bg, title, desc, tag }) => (
            <div
              key={title}
              className="project-card flex flex-col justify-between p-8 min-h-[320px]"
              style={{ background: bg }}
            >
              {/* Top */}
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-2xl bg-black/12 flex items-center justify-center">
                  <Icon className="w-5.5 h-5.5 text-black/65" />
                </div>
                <span className="text-black/40 text-[10px] tracking-[0.18em] uppercase font-semibold border border-black/15 px-2.5 py-1 rounded-full">
                  {tag}
                </span>
              </div>

              {/* Bottom */}
              <div>
                <h3
                  className="text-black font-bold text-2xl mb-2.5"
                  style={{
                    fontFamily:
                      "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                    letterSpacing: "-0.025em",
                  }}
                >
                  {title}
                </h3>
                <p className="text-black/55 text-sm leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════
          CHOOSE YOUR PATH
      ════════════════════════════════════ */}
      <section className="py-28 px-6 md:px-10 max-w-[1440px] mx-auto border-t border-white/[0.07]">
        {/* Section label */}
        <p className="text-white/70 text-[11px] tracking-[0.2em] uppercase font-semibold mb-5">
          Get Started
        </p>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14">
          <h2
            style={{
              fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)",
              fontWeight: 900,
              fontSize: "clamp(56px, 8vw, 116px)",
              letterSpacing: "-0.04em",
              lineHeight: 0.91,
            }}
          >
            Choose
            <br />
            your path.
          </h2>
          <p className="text-white/100 text-sm max-w-xs leading-relaxed hidden md:block pb-2">
            Create a free account and unlock everything in seconds.
          </p>
        </div>

        {/* Two big cards */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Student */}
          <Link href="/auth/sign-up?role=student" className="group block">
            <div
              className="project-card p-10 flex flex-col justify-between min-h-[480px]"
              style={{ background: C.lav4 }}
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-black/10 flex items-center justify-center mb-8">
                  <GraduationCap className="w-7 h-7 text-black/65" />
                </div>
                <h3
                  className="text-black font-bold mb-3"
                  style={{
                    fontFamily:
                      "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                    fontSize: "clamp(28px, 3.5vw, 44px)",
                    letterSpacing: "-0.03em",
                    lineHeight: 1.05,
                  }}
                >
                  I&apos;m a Student
                </h3>
                <p className="text-black/55 text-sm leading-relaxed mb-8 max-w-sm">
                  Find jobs, build your profile, and kickstart your professional
                  journey.
                </p>
                <ul className="space-y-3">
                  {[
                    "Browse hundreds of BD jobs & internships",
                    "Upload and manage your resume",
                    "Apply with one tap",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-sm text-black/65"
                    >
                      <CheckCircle className="w-4 h-4 text-black/40 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="flex items-center gap-2.5 text-black font-bold text-sm mt-10 group-hover:gap-5 transition-all duration-300"
                style={{
                  fontFamily:
                    "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                }}
              >
                Sign up as Student
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </Link>

          {/* Employer */}
          <Link href="/auth/sign-up?role=employer" className="group block">
            <div
              className="project-card p-10 flex flex-col justify-between min-h-[480px]"
              style={{ background: C.lav5 }}
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-black/10 flex items-center justify-center mb-8">
                  <Building2 className="w-7 h-7 text-black/65" />
                </div>
                <h3
                  className="text-black font-bold mb-3"
                  style={{
                    fontFamily:
                      "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                    fontSize: "clamp(28px, 3.5vw, 44px)",
                    letterSpacing: "-0.03em",
                    lineHeight: 1.05,
                  }}
                >
                  I&apos;m an Employer
                </h3>
                <p className="text-black/55 text-sm leading-relaxed mb-8 max-w-sm">
                  Post job opportunities and discover Bangladesh&apos;s
                  brightest students.
                </p>
                <ul className="space-y-3">
                  {[
                    "Post job listings for free",
                    "Browse student profiles & resumes",
                    "Connect with top university talent",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-sm text-black/65"
                    >
                      <CheckCircle className="w-4 h-4 text-black/40 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="flex items-center gap-2.5 text-black font-bold text-sm mt-10 group-hover:gap-5 transition-all duration-300"
                style={{
                  fontFamily:
                    "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                }}
              >
                Sign up as Employer
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </Link>
        </div>

        <p className="text-center mt-8 text-sm text-[#0a3080]/65 dark:text-white/60">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="transition-colors underline underline-offset-4 text-[#0a3080]/65 hover:text-[#0a3080] dark:text-white/60 dark:hover:text-white"
          >
            Sign in here
          </Link>
        </p>
      </section>

      {/* ════════════════════════════════════
          STATS
      ════════════════════════════════════ */}
      <section className="py-28 px-6 md:px-10 max-w-[1440px] mx-auto border-t border-white/[0.07]">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-6">
          {[
            { value: "10K+", label: "Active Internships" },
            { value: "5K+", label: "Companies" },
            { value: "50K+", label: "Students" },
            { value: "95%", label: "Success Rate" },
          ].map(({ value, label }) => (
            <div key={label}>
              <div
                style={{
                  fontFamily:
                    "var(--font-inter-tight, 'Inter Tight', sans-serif)",
                  fontWeight: 900,
                  fontSize: "clamp(52px, 7.5vw, 108px)",
                  letterSpacing: "-0.05em",
                  lineHeight: 0.88,
                  color: C.lav1,
                }}
              >
                {value}
              </div>
              <div className="text-white/100 text-sm mt-4 font-medium">
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════
          CTA BANNER
      ════════════════════════════════════ */}
      <section className="py-28 px-6 md:px-10 max-w-[1440px] mx-auto border-t border-white/[0.07]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
          <h2
            style={{
              fontFamily: "var(--font-inter-tight, 'Inter Tight', sans-serif)",
              fontWeight: 900,
              fontSize: "clamp(56px, 8vw, 116px)",
              letterSpacing: "-0.04em",
              lineHeight: 0.91,
            }}
          >
            Ready to
            <br />
            get started?
          </h2>

          <div className="flex items-center gap-3 shrink-0 pb-2">
            <Link href="/auth/sign-up?role=student">
              <button
                className="text-black font-bold text-sm px-8 py-4 rounded-full transition-all duration-200 hover:opacity-85 hover:-translate-y-px"
                style={{ background: C.lav1 }}
              >
                Find Jobs
              </button>
            </Link>
            <Link href="/auth/sign-up?role=employer">
              <button
                className="text-sm px-8 py-4 rounded-full border transition-all duration-200 text-[#0a3080]/100 hover:text-[#0a3080] border-[#0a3080]/25 hover:border-[#0a3080]/50 dark:text-white dark:hover:text-white dark:border-white/10 dark:hover:border-white/25"
              >
                Post a Job
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          FOOTER
      ════════════════════════════════════ */}
      <footer className="border-t border-white/[0.07] py-10 px-6 md:px-10">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: C.lav2 }}
            >
              <Briefcase className="w-4 h-4 text-black" />
            </div>
            <span
              className="text-white font-bold text-sm"
              style={{
                fontFamily:
                  "var(--font-inter-tight, 'Inter Tight', sans-serif)",
              }}
            >
              InternHub
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-8 text-sm text-[#0a3080]/85 dark:text-white/70">
            {["About", "Contact", "Privacy Policy", "Terms of Service"].map(
              (link) => (
                <Link
                  key={link}
                  href="#"
                  className="transition-colors hover:text-[#0a3080] dark:hover:text-white/100"
                >
                  {link}
                </Link>
              ),
            )}
          </div>

          <div className="text-sm text-[#0a3080]/100 dark:text-white/70">
            © 2026 InternHub
          </div>
        </div>
      </footer>
    </div>
  );
}

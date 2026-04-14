"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { X, Lock } from "lucide-react";
import { translations } from "@/lib/translations";
import type { Lang } from "@/lib/translations";

interface SkillsInputProps {
  value: string[];
  onChange: (skills: string[]) => void;
  lang?: Lang;
}

export function SkillsInput({
  value,
  onChange,
  lang = "en",
}: SkillsInputProps) {
  const T = translations[lang];
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function addSkill(raw: string) {
    const skill = raw.trim();
    if (!skill || value.includes(skill)) {
      setInput("");
      return;
    }
    onChange([...value, skill]);
    setInput("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill(input);
    } else if (e.key === "Backspace" && input === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  function handleBlur() {
    if (input.trim()) addSkill(input);
  }

  function removeSkill(skill: string) {
    onChange(value.filter((s) => s !== skill));
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-[#1a6fb0] dark:text-white/70" />
          <span className="text-sm font-medium text-foreground">
            {T.skillsLabel}
          </span>
          <span className="text-[10px] font-semibold text-[#003a80] dark:text-white/80 bg-[#6aa8e8]/10 border border-[#6aa8e8]/40 dark:border-white/20 px-1.5 py-0.5 rounded-full">
            {T.skillsEmployerBadge}
          </span>
        </div>
        {value.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {value.length} skill{value.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <p className="text-xs text-muted-foreground">{T.skillsHint}</p>

      <div
        className="min-h-[44px] flex flex-wrap gap-1.5 p-2 rounded-xl border border-[#001840]/20 dark:border-white/20 bg-background focus-within:border-[#001840]/50 dark:focus-within:border-white/50 cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        {value.map((skill) => (
          <span
            key={skill}
            className="flex items-center gap-1 bg-[#6aa8e8]/12 dark:bg-white/10 text-[#003a80] dark:text-white text-xs font-medium px-2 py-1 rounded-lg border border-[#6aa8e8]/35 dark:border-white/20"
          >
            {skill}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeSkill(skill);
              }}
              className="text-[#1a6fb0]/70 dark:text-white/50 hover:text-[#1a6fb0] dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value.replace(",", ""))}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder={value.length === 0 ? T.skillsPlaceholder : ""}
          className="flex-1 min-w-[160px] bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none py-0.5 px-1"
        />
      </div>
    </div>
  );
}

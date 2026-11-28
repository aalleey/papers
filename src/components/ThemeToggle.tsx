"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

interface ThemeToggleProps {
  variant?: "pill" | "icon" | "full";
  className?: string;
}

export function ThemeToggle({ variant = "pill", className = "" }: ThemeToggleProps) {
  const { theme, setTheme, toggleTheme } = useTheme();
  const isAmoled = theme === "amoled";

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isAmoled ? "Switch to Light Theme" : "Switch to AMOLED Black Theme"}
        title={isAmoled ? "Switch to Light Theme" : "Switch to AMOLED Black Theme"}
        className={`p-2 rounded-xl border transition-all cursor-pointer shrink-0 ${
          isAmoled
            ? "bg-black border-white/20 text-emerald-400 hover:bg-neutral-900"
            : "bg-white/85 border-white text-slate-700 hover:text-slate-950 shadow-[0_3px_0_0_#cbd5e1,inset_0_1px_0_#ffffff]"
        } ${className}`}
      >
        {isAmoled ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
    );
  }

  if (variant === "full") {
    return (
      <div
        className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border text-xs font-extrabold ${
          isAmoled
            ? "bg-black border-white/15 text-slate-300"
            : "bg-slate-100 border-slate-200 text-slate-600"
        } ${className}`}
        role="group"
        aria-label="Select Theme"
      >
        <button
          type="button"
          onClick={() => setTheme("light")}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${
            !isAmoled
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Sun className="w-3.5 h-3.5 text-amber-500" />
          <span>Light</span>
        </button>
        <button
          type="button"
          onClick={() => setTheme("amoled")}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${
            isAmoled
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Moon className="w-3.5 h-3.5" />
          <span>AMOLED</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isAmoled ? "Switch to Light Theme" : "Switch to AMOLED Black Theme"}
      title={isAmoled ? "Switch to Light Theme" : "Switch to AMOLED Black Theme"}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-extrabold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
        isAmoled
          ? "bg-black border-emerald-500/40 text-emerald-400 hover:bg-neutral-900 shadow-[0_0_15px_-3px_rgba(16,185,129,0.25)]"
          : "bg-white/85 hover:bg-white border-white text-slate-700 hover:text-slate-950 shadow-[0_3px_0_0_#cbd5e1,inset_0_1px_0_#ffffff]"
      } ${className}`}
    >
      {isAmoled ? (
        <>
          <Moon className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline">AMOLED</span>
        </>
      ) : (
        <>
          <Sun className="w-3.5 h-3.5 text-amber-500" />
          <span className="hidden sm:inline">Light</span>
        </>
      )}
    </button>
  );
}

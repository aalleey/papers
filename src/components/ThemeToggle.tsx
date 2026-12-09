"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme, type AppTheme } from "@/components/ThemeProvider";
import { GlassButton, GlassTabs } from "@/components/liquid-glass";

interface ThemeToggleProps {
  variant?: "pill" | "icon" | "full";
  className?: string;
}

export function ThemeToggle({ variant = "pill", className = "" }: ThemeToggleProps) {
  const { theme, setTheme, toggleTheme } = useTheme();
  const isAmoled = theme === "amoled";

  if (variant === "icon") {
    return (
      <GlassButton
        type="button"
        size="sm"
        material="clear"
        onClick={toggleTheme}
        aria-label={isAmoled ? "Switch to Light Theme" : "Switch to AMOLED Black Theme"}
        title={isAmoled ? "Switch to Light Theme" : "Switch to AMOLED Black Theme"}
        className={`!px-0 w-9 h-9 rounded-xl ${
          isAmoled
            ? "text-emerald-400 border-white/20"
            : "text-slate-700 hover:text-slate-950 border-slate-200/80"
        } ${className}`}
      >
        {isAmoled ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </GlassButton>
    );
  }

  if (variant === "full") {
    return (
      <GlassTabs<AppTheme>
        aria-label="Select Theme"
        value={theme}
        onValueChange={setTheme}
        size="sm"
        highlightClassName={isAmoled ? "bg-emerald-600 text-white" : "bg-white text-slate-900 shadow-xs"}
        className={`!grid grid-cols-2 w-full rounded-xl ${className}`}
        options={[
          {
            value: "light",
            label: "Light",
            icon: <Sun className="w-3.5 h-3.5 text-amber-500" />,
          },
          {
            value: "amoled",
            label: "AMOLED",
            icon: <Moon className="w-3.5 h-3.5" />,
          },
        ]}
      />
    );
  }

  return (
    <GlassButton
      type="button"
      size="sm"
      material="clear"
      onClick={toggleTheme}
      aria-label={isAmoled ? "Switch to Light Theme" : "Switch to AMOLED Black Theme"}
      title={isAmoled ? "Switch to Light Theme" : "Switch to AMOLED Black Theme"}
      icon={isAmoled ? <Moon className="w-3.5 h-3.5 text-emerald-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
      iconPosition="start"
      className={`px-2.5 sm:px-3 rounded-xl text-xs font-extrabold ${
        isAmoled
          ? "text-emerald-400 border-emerald-500/40"
          : "text-slate-700 hover:text-slate-950 border-slate-200/80"
      } ${className}`}
    >
      <span className="hidden sm:inline">{isAmoled ? "AMOLED" : "Light"}</span>
    </GlassButton>
  );
}

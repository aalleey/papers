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
        aria-label={isAmoled ? "Switch to Light Theme" : "Switch to Dark Navy Theme"}
        title={isAmoled ? "Switch to Light Theme" : "Switch to Dark Navy Theme"}
        className={`!px-0 w-9 h-9 rounded-xl border ${
          isAmoled
            ? "text-[#a8c0ff] border-[#2a3450]"
            : "text-[#13213f] hover:text-[#2350c8] border-[#dfe4ed]"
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
        highlightClassName={isAmoled ? "bg-[#5179ea] text-white" : "bg-white text-[#13213f] shadow-xs"}
        className={`!grid grid-cols-2 w-full rounded-xl ${className}`}
        options={[
          {
            value: "light",
            label: "Light",
            icon: <Sun className="w-3.5 h-3.5 text-amber-500" />,
          },
          {
            value: "amoled",
            label: "Dark Navy",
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
      aria-label={isAmoled ? "Switch to Light Theme" : "Switch to Dark Navy Theme"}
      title={isAmoled ? "Switch to Light Theme" : "Switch to Dark Navy Theme"}
      icon={isAmoled ? <Moon className="w-3.5 h-3.5 text-[#a8c0ff]" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
      iconPosition="start"
      className={`px-2.5 sm:px-3 rounded-xl border text-xs font-extrabold ${
        isAmoled
          ? "text-[#a8c0ff] border-[#2a3450]"
          : "text-[#13213f] hover:text-[#2350c8] border-[#dfe4ed]"
      } ${className}`}
    >
      <span className="hidden sm:inline">{isAmoled ? "Dark Navy" : "Light"}</span>
    </GlassButton>
  );
}

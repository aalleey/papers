"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type AppTheme = "light" | "amoled";

interface ThemeContextValue {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
});

const STORAGE_KEY = "pw-theme";

function applyThemeToDocument(next: AppTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (next === "amoled") {
    root.setAttribute("data-theme", "amoled");
    root.classList.add("dark", "amoled");
    root.style.colorScheme = "dark";
  } else {
    root.setAttribute("data-theme", "light");
    root.classList.remove("dark", "amoled");
    root.style.colorScheme = "light";
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<AppTheme>("light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as AppTheme | null;
      const initial: AppTheme = saved === "amoled" ? "amoled" : "light";
      setThemeState(initial);
      applyThemeToDocument(initial);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setTheme = (next: AppTheme) => {
    setThemeState(next);
    applyThemeToDocument(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "amoled" ? "light" : "amoled");
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

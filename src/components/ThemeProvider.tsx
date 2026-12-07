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
  const isAmoled = next === "amoled";
  if (isAmoled) {
    root.setAttribute("data-theme", "amoled");
    root.classList.add("dark", "amoled");
    root.style.colorScheme = "dark";
  } else {
    root.setAttribute("data-theme", "light");
    root.classList.remove("dark", "amoled");
    root.style.colorScheme = "light";
  }

  const themeColor = isAmoled ? "#000000" : "#059669";
  const metas = document.querySelectorAll('meta[name="theme-color"]');
  if (metas.length > 0) {
    metas.forEach((meta) => {
      meta.removeAttribute("media");
      meta.setAttribute("content", themeColor);
    });
  } else {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = themeColor;
    document.head.appendChild(meta);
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

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const next: AppTheme = event.newValue === "amoled" ? "amoled" : "light";
      setThemeState(next);
      applyThemeToDocument(next);
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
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

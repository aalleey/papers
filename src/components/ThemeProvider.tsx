"use client";

import React, { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";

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
const THEME_CHANGE_EVENT = "pw-theme-change";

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

  const themeColor = isAmoled ? "#0e1527" : "#2350c8";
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

function subscribeTheme(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

function getThemeSnapshot(): AppTheme {
  try {
    return localStorage.getItem(STORAGE_KEY) === "amoled" ? "amoled" : "light";
  } catch {
    return "light";
  }
}

function getThemeServerSnapshot(): AppTheme {
  return "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const setTheme = useCallback((next: AppTheme) => {
    applyThemeToDocument(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "amoled" ? "light" : "amoled");
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

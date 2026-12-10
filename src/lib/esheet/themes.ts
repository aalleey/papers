import type { ESheetTheme, ESheetThemeId } from "./types";

export const ESHEET_THEMES: readonly ESheetTheme[] = [
  { id: "navy", label: "Navy & Red", primary: "#1b2a6b", accent: "#c62828" },
  { id: "maroon", label: "Maroon & Navy", primary: "#7a1f2b", accent: "#1b2a6b" },
  { id: "green", label: "Green & Red", primary: "#0b5d3b", accent: "#b71c1c" },
  { id: "teal", label: "Teal & Orange", primary: "#0f4c5c", accent: "#e36414" },
  { id: "blue", label: "Royal Blue & Sky", primary: "#0d47a1", accent: "#0288d1" },
  { id: "purple", label: "Purple & Pink", primary: "#4a148c", accent: "#ad1457" },
  { id: "charcoal", label: "Charcoal & Red", primary: "#222831", accent: "#d32f2f" },
  { id: "midnight", label: "Midnight & Teal", primary: "#102a43", accent: "#00838f" },
  { id: "bw", label: "Black & White", primary: "#000000", accent: "#4d4d4d" },
] as const;

export const DEFAULT_THEME_ID: ESheetThemeId = "navy";

const THEME_MAP: Record<ESheetThemeId, ESheetTheme> = ESHEET_THEMES.reduce(
  (acc, theme) => {
    acc[theme.id] = theme;
    return acc;
  },
  {} as Record<ESheetThemeId, ESheetTheme>
);

export function getThemeById(id: ESheetThemeId | string | undefined): ESheetTheme {
  if (id && id in THEME_MAP) {
    return THEME_MAP[id as ESheetThemeId];
  }
  return THEME_MAP[DEFAULT_THEME_ID];
}

const URDU_SCRIPT_REGEX = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function hasUrduScript(text: string): boolean {
  return URDU_SCRIPT_REGEX.test(text);
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace(/^#/, "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) {
    return [0, 0, 0];
  }
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

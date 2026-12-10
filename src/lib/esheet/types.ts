export type ESheetThemeId =
  | "navy"
  | "maroon"
  | "green"
  | "teal"
  | "blue"
  | "purple"
  | "charcoal"
  | "midnight"
  | "bw";

export interface ESheetTheme {
  id: ESheetThemeId;
  label: string;
  primary: string;
  accent: string;
}

export type ESheetMode = "practice" | "institute";

export interface InstituteConfig {
  mode: ESheetMode;
  instituteName: string;
  address: string;
  phone1: string;
  phone2: string;
  logoDataUrl: string | null;
  logoWidth: number;
  logoHeight: number;
  themeId: ESheetThemeId;
}

export interface ProcessedLogo {
  dataUrl: string;
  width: number;
  height: number;
}

export interface PdfProgressUpdate {
  stage: "preparing" | "drawing" | "finishing";
  percent: number;
  label: string;
  page?: number;
}

export interface GeneratedESheetPdf {
  blob: Blob;
  url: string;
  filename: string;
  sizeBytes: number;
  pageCount: 34;
}

export const DEFAULT_INSTITUTE_CONFIG: InstituteConfig = {
  mode: "institute",
  instituteName: "",
  address: "",
  phone1: "",
  phone2: "",
  logoDataUrl: null,
  logoWidth: 0,
  logoHeight: 0,
  themeId: "navy",
};

export const PRACTICE_ESHEET_CONFIG: InstituteConfig = {
  mode: "practice",
  instituteName: "STUDENTS' PRACTICE E-SHEET",
  address: "",
  phone1: "",
  phone2: "",
  logoDataUrl: null,
  logoWidth: 0,
  logoHeight: 0,
  themeId: "maroon",
};

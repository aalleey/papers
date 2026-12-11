"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  Eye,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Printer,
  Trash2,
  Upload,
} from "lucide-react";
import { ESHEET_THEMES, getThemeById } from "@/lib/esheet/themes";
import { combinePhones, formatPakistaniPhone } from "@/lib/esheet/phone-format";
import { processLogoFile } from "@/lib/esheet/logo-processor";
import { generateESheetPdf } from "@/lib/esheet/pdf-generator";
import type {
  ESheetThemeId,
  GeneratedESheetPdf,
  InstituteConfig,
  PdfProgressUpdate,
  ProcessedLogo,
} from "@/lib/esheet/types";
import { ESheetHeaderPreview } from "./ESheetHeaderPreview";
import {
  ESheetPageViewer,
  type ESheetViewerBranding,
} from "./ESheetPageViewer";

export const MAKER_FAQS = [
  {
    q: "Is the Institute E-Sheet Maker really free with no daily limit?",
    a: "Yes! Everything runs 100% inside your browser using client-side PDF generation — there are no server queues, no watermarks blocking your logo, and no hidden fees. Generate and print as many copies as your school or academy needs.",
  },
  {
    q: "Can I type my institute's name and address in Urdu?",
    a: "Yes. Both the Institute Name and Address fields support English and Urdu script (with automatic RTL direction and Noto Nastaliq Urdu styling in both the live preview and generated PDF).",
  },
  {
    q: "How does automatic logo background removal work?",
    a: "When you upload a PNG, JPG, or WEBP logo (up to 6 MB), PaperWala automatically detects plain white or light backgrounds around the edges and turns them transparent before placing your logo in the header and center watermark.",
  },
  {
    q: "Which colour theme is best for photocopying?",
    a: "If you plan to photocopy in black and white, choose the Black & White theme for maximum contrast and crisp lines. For colour printing or digital distribution, Navy & Red, Maroon & Navy, or Green & Red look great.",
  },
  {
    q: "Are my institute details or logo uploaded to any server?",
    a: "No. Your logo, name, address, and phone numbers stay strictly on your device. The 34-page A4 PDF is drawn locally in your browser.",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    num: "1",
    title: "Write your details.",
    desc: "Enter your institute's name, optional address, and one or two Pakistani phone numbers in English or Urdu.",
  },
  {
    num: "2",
    title: "Upload your logo.",
    desc: "PNG, JPG, or WEBP up to 6 MB. A plain white background behind your logo is removed automatically.",
  },
  {
    num: "3",
    title: "Make the PDF.",
    desc: "Download the 34-page print-ready A4 E-Sheet and print as many copies as you need for your students.",
  },
];

const WHAT_IS_ON_ESHEET = [
  "Your logo, institute name, address, and phone number at the top of every page.",
  "Your logo (or institute name) as a light diagonal watermark in the middle of every page.",
  "Your institute's name and page number (Page 1 of 34 to Page 34 of 34) at the bottom of every page.",
  "Eight two-tone colour themes plus a high-contrast Black & White theme to choose from.",
  "A clean, subtle credit line for paperwala.world on alternating footers.",
  "The exact same 34 pages as the Punjab Board E-Sheet: Title & Roll No. OMR, 24-MCQ & Award Sheet, 27 Short Question spaces, 5 Long Questions (3 pages each), and Rough Work.",
];

const PROGRESS_STAGES: {
  id: PdfProgressUpdate["stage"];
  label: string;
}[] = [
  { id: "preparing", label: "Preparing" },
  { id: "drawing", label: "Drawing 34 pages" },
  { id: "finishing", label: "Finishing" },
];

function formatMegabytes(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${Math.max(0.1, mb).toFixed(1)} MB`;
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function InstituteESheetMakerClient() {
  // Form fields
  const [instituteName, setInstituteName] = useState("");
  const [address, setAddress] = useState("");
  const [phone1, setPhone1] = useState("");
  const [showSecondPhone, setShowSecondPhone] = useState(false);
  const [phone2, setPhone2] = useState("");
  const [themeId, setThemeId] = useState<ESheetThemeId>("navy");

  // Logo state
  const [logo, setLogo] = useState<ProcessedLogo | null>(null);
  const [logoFileName, setLogoFileName] = useState<string>("");
  const [isProcessingLogo, setIsProcessingLogo] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const formTopRef = useRef<HTMLDivElement | null>(null);

  // Validation & generation state
  const [nameError, setNameError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<PdfProgressUpdate | null>(null);
  const [genError, setGenError] = useState<string | null>(null);
  const [generatedPdf, setGeneratedPdf] = useState<GeneratedESheetPdf | null>(
    null
  );
  const generatedPdfRef = useRef<GeneratedESheetPdf | null>(null);

  // Viewer & FAQ state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Clean up blob URL on unmount
  useEffect(() => {
    return () => {
      if (generatedPdfRef.current?.url) {
        URL.revokeObjectURL(generatedPdfRef.current.url);
      }
    };
  }, []);

  const clearGeneratedPdf = useCallback(() => {
    if (generatedPdfRef.current?.url) {
      URL.revokeObjectURL(generatedPdfRef.current.url);
      generatedPdfRef.current = null;
    }
    setGeneratedPdf(null);
  }, []);

  const activeTheme = getThemeById(themeId);
  const combinedPhone = combinePhones(phone1, showSecondPhone ? phone2 : "");

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLogoError(null);
    setIsProcessingLogo(true);
    try {
      const processed = await processLogoFile(file);
      setLogo(processed);
      setLogoFileName(file.name);
      clearGeneratedPdf();
    } catch (err) {
      setLogoError(
        err instanceof Error ? err.message : "Could not process logo image."
      );
    } finally {
      setIsProcessingLogo(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveLogo = () => {
    setLogo(null);
    setLogoFileName("");
    setLogoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    clearGeneratedPdf();
  };

  const handleMakePdf = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenError(null);

    const trimmedName = instituteName.trim();
    if (trimmedName.length < 3) {
      setNameError("Please enter your institute name (at least 3 characters).");
      return;
    }
    setNameError(null);

    // Format phones before generating
    const formattedP1 = formatPakistaniPhone(phone1);
    const formattedP2 = showSecondPhone ? formatPakistaniPhone(phone2) : "";
    if (formattedP1 !== phone1) setPhone1(formattedP1);
    if (showSecondPhone && formattedP2 !== phone2) setPhone2(formattedP2);

    clearGeneratedPdf();
    setIsGenerating(true);
    setProgress({
      stage: "preparing",
      percent: 4,
      label: "Preparing fonts & institute header...",
    });

    const config: InstituteConfig = {
      mode: "institute",
      instituteName: trimmedName,
      address: address.trim(),
      phone1: formattedP1,
      phone2: formattedP2,
      logoDataUrl: logo?.dataUrl ?? null,
      logoWidth: logo?.width ?? 0,
      logoHeight: logo?.height ?? 0,
      themeId,
    };

    try {
      const result = await generateESheetPdf(config, (update) => {
        setProgress(update);
      });
      generatedPdfRef.current = result;
      setGeneratedPdf(result);
    } catch (err) {
      setGenError(
        err instanceof Error
          ? err.message
          : "Something went wrong while building your PDF. Please try again."
      );
    } finally {
      setIsGenerating(false);
      setProgress(null);
    }
  };

  const handlePrintPdf = useCallback(() => {
    if (!generatedPdf) return;
    const win = window.open(generatedPdf.url, "_blank", "noopener,noreferrer");
    if (win) {
      win.focus();
    }
  }, [generatedPdf]);

  const handleDownloadReadyPdf = useCallback(() => {
    if (!generatedPdf) return;
    triggerDownload(generatedPdf.url, generatedPdf.filename);
  }, [generatedPdf]);

  const handleEditAgain = () => {
    clearGeneratedPdf();
    formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const viewerBranding: ESheetViewerBranding = {
    mode: "institute",
    instituteName: instituteName.trim() || "YOUR INSTITUTE NAME",
    address: address.trim(),
    phone: combinedPhone,
    logoDataUrl: logo?.dataUrl ?? null,
    primaryHex: activeTheme.primary,
    accentHex: activeTheme.accent,
  };

  const currentStageIndex = progress
    ? PROGRESS_STAGES.findIndex((s) => s.id === progress.stage)
    : -1;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Top Back Pill & Title */}
      <div className="space-y-4">
        <Link
          href="/e-sheet"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450] text-xs font-bold text-[#3a4766] dark:text-[#e8ecf5] hover:bg-[#f4f6fb] dark:hover:bg-[#1a2852] shadow-2xs transition-colors"
        >
          <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
            <ArrowLeft className="w-3 h-3" />
          </span>
          <span>E-Sheet</span>
        </Link>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.12em] text-[#66708a] dark:text-[#949db3]">
            <span className="w-2 h-2 rounded-xs bg-amber-400" />
            <span>E-SHEET 2027 · FOR INSTITUTES</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[#13213f] dark:text-white leading-tight">
            E-Sheet with Your Institute&apos;s Name
          </h1>
          <p className="text-sm sm:text-base text-[#66708a] dark:text-[#949db3] leading-relaxed max-w-2xl">
            Make our 34-page practice E-Sheet with your institute&apos;s name,
            address, phone number and logo on every page. Free PDF, ready to
            print for your students.
          </p>
        </div>
      </div>

      {/* Main Maker Form Card */}
      <div
        ref={formTopRef}
        className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] p-5 sm:p-8 shadow-xs space-y-6"
      >
        <form onSubmit={handleMakePdf} className="space-y-5" noValidate>
          {/* 1. Institute Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="esheet-institute-name"
              className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#13213f] dark:text-white"
            >
              <span>Institute name</span>
              <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                {instituteName.length}/90
              </span>
            </label>
            <input
              id="esheet-institute-name"
              type="text"
              required
              maxLength={90}
              dir="auto"
              value={instituteName}
              onChange={(e) => {
                setInstituteName(e.target.value);
                if (nameError && e.target.value.trim().length >= 3) {
                  setNameError(null);
                }
                if (generatedPdf) clearGeneratedPdf();
              }}
              placeholder="e.g. City Science Academy"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm bg-white dark:bg-[#0e1527] text-[#13213f] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                nameError
                  ? "border-rose-500 focus:ring-rose-500/20"
                  : "border-[#dfe4ed] dark:border-[#2a3450] focus:border-slate-900 dark:focus:border-amber-400 focus:ring-slate-900/10"
              }`}
            />
            {nameError && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                {nameError}
              </p>
            )}
          </div>

          {/* 2. Address (optional) */}
          <div className="space-y-1.5">
            <label
              htmlFor="esheet-address"
              className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#13213f] dark:text-white"
            >
              <span>
                Address{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </span>
              <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                {address.length}/160
              </span>
            </label>
            <textarea
              id="esheet-address"
              rows={2}
              maxLength={160}
              dir="auto"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (generatedPdf) clearGeneratedPdf();
              }}
              placeholder="e.g. Main Road, Faisalabad"
              className="w-full rounded-xl border border-[#dfe4ed] dark:border-[#2a3450] px-3.5 py-2.5 text-sm bg-white dark:bg-[#0e1527] text-[#13213f] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-amber-400 focus:ring-2 focus:ring-slate-900/10 transition-colors resize-y"
            />
          </div>

          {/* 3. Phone number + Second number toggle */}
          <div className="space-y-2.5">
            <div className="space-y-1.5">
              <label
                htmlFor="esheet-phone1"
                className="block text-xs sm:text-sm font-bold text-[#13213f] dark:text-white"
              >
                Phone number{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="esheet-phone1"
                type="tel"
                maxLength={30}
                value={phone1}
                onChange={(e) => {
                  setPhone1(e.target.value);
                  if (generatedPdf) clearGeneratedPdf();
                }}
                onBlur={() => setPhone1((prev) => formatPakistaniPhone(prev))}
                placeholder="e.g. 0300-1234567"
                className="w-full rounded-xl border border-[#dfe4ed] dark:border-[#2a3450] px-3.5 py-2.5 text-sm bg-white dark:bg-[#0e1527] text-[#13213f] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-amber-400 focus:ring-2 focus:ring-slate-900/10 transition-colors"
              />
            </div>

            {!showSecondPhone ? (
              <button
                type="button"
                onClick={() => setShowSecondPhone(true)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#3a4766] dark:text-amber-400 underline underline-offset-4 hover:text-[#66708a] dark:hover:text-amber-300"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add a second number</span>
              </button>
            ) : (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="esheet-phone2"
                    className="text-xs sm:text-sm font-bold text-[#13213f] dark:text-white"
                  >
                    Second number{" "}
                    <span className="font-normal text-slate-400">
                      (optional)
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSecondPhone(false);
                      setPhone2("");
                      if (generatedPdf) clearGeneratedPdf();
                    }}
                    className="text-xs font-semibold text-[#66708a] hover:text-rose-600 dark:text-[#949db3] dark:hover:text-rose-400"
                  >
                    Remove
                  </button>
                </div>
                <input
                  id="esheet-phone2"
                  type="tel"
                  maxLength={30}
                  value={phone2}
                  onChange={(e) => {
                    setPhone2(e.target.value);
                    if (generatedPdf) clearGeneratedPdf();
                  }}
                  onBlur={() => setPhone2((prev) => formatPakistaniPhone(prev))}
                  placeholder="e.g. 041-1234567"
                  className="w-full rounded-xl border border-[#dfe4ed] dark:border-[#2a3450] px-3.5 py-2.5 text-sm bg-white dark:bg-[#0e1527] text-[#13213f] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-amber-400 focus:ring-2 focus:ring-slate-900/10 transition-colors"
                />
              </div>
            )}
          </div>

          {/* 4. Logo upload */}
          <div className="space-y-1.5">
            <span className="block text-xs sm:text-sm font-bold text-[#13213f] dark:text-white">
              Logo{" "}
              <span className="font-normal text-slate-400">(optional)</span>
            </span>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleLogoChange}
              className="sr-only"
              id="esheet-logo-input"
            />

            {!logo ? (
              <label
                htmlFor="esheet-logo-input"
                className="flex items-center gap-3.5 rounded-2xl border border-dashed border-slate-300 dark:border-[#2a3450] hover:border-slate-400 dark:hover:border-[#3d4a72] bg-[#f4f6fb] dark:bg-[#0e1527]/50 p-3.5 cursor-pointer transition-colors"
              >
                <div className="w-12 h-12 rounded-xl border border-dashed border-slate-300 dark:border-[#2a3450] bg-white dark:bg-[#151e35] flex items-center justify-center shrink-0 text-[#66708a] dark:text-[#949db3]">
                  {isProcessingLogo ? (
                    <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#13213f] dark:text-white">
                    {isProcessingLogo
                      ? "Removing white background..."
                      : "Upload your logo"}
                  </div>
                  <div className="text-xs text-[#66708a] dark:text-[#949db3]">
                    PNG, JPG or WEBP · max 6 MB · background removed
                    automatically
                  </div>
                </div>
              </label>
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] bg-[#f4f6fb] dark:bg-[#0e1527]/50 p-3">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Checkered transparency preview thumbnail */}
                  <div
                    className="w-14 h-14 rounded-xl border border-[#dfe4ed] dark:border-[#2a3450] flex items-center justify-center p-1.5 shrink-0 overflow-hidden"
                    style={{
                      backgroundImage:
                        "linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)",
                      backgroundSize: "10px 10px",
                      backgroundPosition: "0 0, 0 5px, 5px -5px, -5px 0px",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logo.dataUrl}
                      alt="Uploaded institute logo preview"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-[#13213f] dark:text-white truncate">
                      {logoFileName || "Institute logo"}
                    </div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                      Ready · Transparent background applied
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <label
                    htmlFor="esheet-logo-input"
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1a2852] border border-[#dfe4ed] dark:border-[#2a3450] text-xs font-bold text-[#3a4766] dark:text-[#e8ecf5] hover:bg-slate-100 dark:hover:bg-[#23366d] cursor-pointer transition-colors"
                  >
                    Change
                  </label>
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            )}

            {logoError && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                {logoError}
              </p>
            )}
          </div>

          {/* 5. Colours (9 exact two-tone conic swatch pills) */}
          <div className="space-y-2">
            <span className="block text-xs sm:text-sm font-bold text-[#13213f] dark:text-white">
              Colours
            </span>
            <div className="flex flex-wrap gap-2">
              {ESHEET_THEMES.map((theme) => {
                const selected = theme.id === themeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setThemeId(theme.id);
                      if (generatedPdf) clearGeneratedPdf();
                    }}
                    aria-pressed={selected}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                      selected
                        ? "border-slate-900 dark:border-amber-400 bg-slate-900/5 dark:bg-amber-400/10 text-slate-950 dark:text-white ring-2 ring-slate-900/15 dark:ring-amber-400/25"
                        : "border-[#dfe4ed] dark:border-[#2a3450] bg-white dark:bg-[#0e1527] text-[#3a4766] dark:text-[#c3cadb] hover:border-slate-300 dark:hover:border-[#3d4a72]"
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                      style={{
                        background: `conic-gradient(${theme.primary} 0deg 180deg, ${theme.accent} 180deg 360deg)`,
                      }}
                    />
                    <span>{theme.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. Live Header Preview Card */}
          <div className="pt-1">
            <ESheetHeaderPreview
              instituteName={instituteName}
              address={address}
              phone={combinedPhone}
              logoDataUrl={logo?.dataUrl ?? null}
              primaryHex={activeTheme.primary}
              accentHex={activeTheme.accent}
            />
          </div>

          {/* 7. Make PDF Primary CTA & Progress */}
          <div className="space-y-3 pt-1">
            <button
              type="submit"
              disabled={isGenerating || isProcessingLogo}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 text-sm sm:text-base font-black shadow-md shadow-amber-500/20 transition-all cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{progress?.label || "Generating 34-Page PDF..."}</span>
                </>
              ) : (
                <>
                  <FileText className="w-5 h-5" />
                  <span>Make PDF</span>
                </>
              )}
            </button>

            {/* Animated 3-step Progress Bar */}
            {isGenerating && progress && (
              <div className="rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#3a4766] dark:text-[#e8ecf5]">
                  <span>{progress.label}</span>
                  <span className="tabular-nums">{progress.percent}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#dfe4ed] dark:bg-[#1a2852] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-600 hover:bg-emerald-700 dark:bg-[#5179ea] dark:hover:bg-[#3d66db] transition-all duration-200"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px] font-bold">
                  {PROGRESS_STAGES.map((st, idx) => {
                    const isDone = idx < currentStageIndex;
                    const isCurrent = idx === currentStageIndex;
                    return (
                      <div
                        key={st.id}
                        className={`flex items-center gap-1.5 ${
                          isDone
                            ? "text-emerald-600 dark:text-emerald-400"
                            : isCurrent
                              ? "text-[#13213f] dark:text-white"
                              : "text-slate-400 dark:text-[#949db3]"
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] shrink-0 ${
                            isDone
                              ? "bg-emerald-600 text-white"
                              : isCurrent
                                ? "bg-amber-400 text-slate-950"
                                : "bg-[#dfe4ed] dark:bg-[#1a2852] text-[#66708a] dark:text-[#949db3]"
                          }`}
                        >
                          {isDone ? <Check className="w-2.5 h-2.5" /> : idx + 1}
                        </span>
                        <span className="truncate">{st.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {genError && (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
                {genError}
              </div>
            )}
          </div>
        </form>

        {/* 8. Result Card when PDF is Ready */}
        {generatedPdf && (
          <div className="rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h2 className="text-base sm:text-lg font-black text-emerald-950 dark:text-emerald-100">
                  Your E-Sheet is ready: {generatedPdf.pageCount} pages,{" "}
                  {formatMegabytes(generatedPdf.sizeBytes)}
                </h2>
                <p className="text-xs text-emerald-800 dark:text-emerald-300">
                  Branded for{" "}
                  <strong>{instituteName.trim()}</strong> ({activeTheme.label}{" "}
                  theme). Print double-sided on A4 paper.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadReadyPdf}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-black shadow-sm transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setViewerOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white dark:bg-[#0e1527] hover:bg-[#f4f6fb] dark:hover:bg-[#1a2852] border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm font-bold transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>View Online / Print</span>
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white dark:bg-[#0e1527] hover:bg-[#f4f6fb] dark:hover:bg-[#1a2852] border border-[#dfe4ed] dark:border-[#2a3450] text-[#3a4766] dark:text-[#e8ecf5] text-sm font-bold transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Open PDF</span>
              </button>
              <button
                type="button"
                onClick={handleEditAgain}
                className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-xl text-xs font-bold text-[#66708a] dark:text-[#949db3] hover:text-[#13213f] dark:hover:text-white transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Make Another / Edit</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Additional Info Cards */}
      {/* How it works */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#13213f] dark:text-white">
          How it works
        </h2>
        <div className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] p-5 sm:p-6 space-y-4 shadow-xs">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <div key={step.num} className="flex items-start gap-3.5">
              <span className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                {step.num}
              </span>
              <p className="text-sm text-[#66708a] dark:text-[#c3cadb] leading-relaxed">
                <strong className="text-[#13213f] dark:text-white">
                  {step.title}
                </strong>{" "}
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* What is on your E-Sheet */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#13213f] dark:text-white">
          What is on your E-Sheet
        </h2>
        <div className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] p-5 sm:p-6 space-y-3.5 shadow-xs">
          {WHAT_IS_ON_ESHEET.map((item, idx) => (
            <div key={item} className="flex items-start gap-3.5">
              <span className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <p className="text-sm text-[#3a4766] dark:text-[#c3cadb] leading-relaxed pt-0.5">
                {item}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Maker FAQs (5 Q&As) */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#13213f] dark:text-white">
          Frequently Asked Questions
        </h2>
        <div className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] overflow-hidden divide-y divide-[#dfe4ed] dark:divide-[#2a3450] shadow-xs">
          {MAKER_FAQS.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#f4f6fb] dark:hover:bg-[#0e1527]/60 transition-colors"
                >
                  <span className="text-sm font-bold text-[#13213f] dark:text-white">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#66708a] dark:text-[#949db3] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-[#66708a] dark:text-[#949db3] leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Online 34-Page Preview Modal with Custom Institute Branding */}
      <ESheetPageViewer
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        initialPage={1}
        branding={viewerBranding}
        onDownloadPdf={generatedPdf ? handleDownloadReadyPdf : undefined}
        onPrintPdf={generatedPdf ? handlePrintPdf : undefined}
      />
    </div>
  );
}

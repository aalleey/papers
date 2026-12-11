"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Info,
  Loader2,
  Printer,
  ShieldAlert,
  Sparkles,
  Building2,
} from "lucide-react";
import { ESHEET_THEMES, getThemeById } from "@/lib/esheet/themes";
import {
  PRACTICE_ESHEET_CONFIG,
  type ESheetThemeId,
  type GeneratedESheetPdf,
  type PdfProgressUpdate,
} from "@/lib/esheet/types";
import { generateESheetPdf } from "@/lib/esheet/pdf-generator";
import {
  ESheetPageViewer,
  type ESheetViewerBranding,
} from "./ESheetPageViewer";

export interface ESheetFaqItem {
  q: string;
  a: string;
}

export const ESHEET_HUB_FAQS: ESheetFaqItem[] = [
  {
    q: "What is the Punjab Board E-Sheet 2027?",
    a: "The E-Sheet is a standardized 34-page OMR-enabled answer booklet introduced by Punjab Boards (PBCC) for On-Screen Marking (OSM). Every short question and long question has its own pre-numbered lined space so scanned answer clips can be marked digitally.",
  },
  {
    q: "Which classes and boards will use the E-Sheet pattern?",
    a: "All 9 Punjab Boards (BISE Lahore, Gujranwala, Rawalpindi, Faisalabad, Multan, Sargodha, Bahawalpur, DG Khan, and Sahiwal) are rolling out the E-Sheet & On-Screen Marking system for Matric (9th & 10th) and Intermediate (11th & 12th) examinations, starting with science subjects in Annual 2027.",
  },
  {
    q: "How many pages and question spaces are in the 34-page E-Sheet?",
    a: "It contains 34 A4 pages: Page 1 (Title & Roll No./Paper Code OMR), Page 2 (blank back), Page 3 (24-MCQ Bubble Sheet & Sub-Examiner Award Sheet), Page 4 (blank back), Pages 5–18 (27 Short Question blocks: Q.2–Q.4 parts i–ix, 10 lines each), Pages 19–33 (5 Long Questions: Q.5–Q.9, 3 full pages each), and Page 34 (Rough Work).",
  },
  {
    q: "Can schools and academies put their own name and logo on the E-Sheet?",
    a: "Yes! Use PaperWala's free Institute E-Sheet Maker (/e-sheet/institute) to add your school or academy name (English or Urdu), address, phone numbers, transparent logo, and choose from 8 colour themes plus Black & White — 100% free and generated right in your browser.",
  },
  {
    q: "Are extra continuation sheets allowed with the E-Sheet?",
    a: "No. Under the On-Screen Marking (OSM) system, extra sheets are not provided. Students must plan and fit each short answer inside its 10-line block and each long answer inside its allotted 3-page section.",
  },
  {
    q: "Which pen should students use on the E-Sheet and OMR bubbles?",
    a: "Students must use only a BLUE or BLACK ballpoint pen or marker. Fill each OMR bubble completely without ink spilling outside, and never use whitener or correction fluid anywhere on the sheet.",
  },
];

const BOARD_SPECIMENS = [
  {
    code: "LHR",
    name: "BISE Lahore",
    region: "Lahore, Kasur, Sheikhupura & Nankana Sahib",
    badge: "34 Pages · Standard OSM",
    details: [
      "34-Page E-Sheet Answer Booklet (Matric & Inter)",
      "6-digit Roll No., 4-digit Paper Code & 24-MCQ OMR",
    ],
    officialUrl: "https://www.biselahore.com",
    officialLabel: "biselahore.com",
    accentClass: "from-emerald-600 to-teal-600",
  },
  {
    code: "MTN",
    name: "BISE Multan",
    region: "Multan, Khanewal, Vehari & Lodhran",
    badge: "34 Pages · Standard OSM",
    details: [
      "34-Page E-Sheet Answer Booklet (Matric & Inter)",
      "Section I (27 Short Qs) & Section II (5 Long Qs × 3p)",
    ],
    officialUrl: "https://web.bisemultan.edu.pk",
    officialLabel: "bisemultan.edu.pk",
    accentClass: "from-indigo-600 to-blue-600",
  },
  {
    code: "DGK",
    name: "BISE Dera Ghazi Khan",
    region: "DG Khan, Muzaffargarh, Layyah & Rajanpur",
    badge: "34p + 2p Rules + 1p Urdu Guide",
    details: [
      "34-Page E-Sheet + 2-Page Candidate Instructions",
      "1-Page Urdu On-Screen Marking (OSM) Guide included",
    ],
    officialUrl: "https://www.bisedgkhan.edu.pk",
    officialLabel: "bisedgkhan.edu.pk",
    accentClass: "from-rose-600 to-amber-600",
  },
];

const OSM_STEPS = [
  {
    num: "1",
    title: "You write on paper",
    desc: "You solve your exam with a blue or black pen inside the pre-numbered answer blocks on the 34-page E-Sheet — just like a regular paper.",
  },
  {
    num: "2",
    title: "The board scans it",
    desc: "After the exam, high-speed scanners digitize every page. Barcodes and OMR bubbles keep your Roll Number anonymous from examiners.",
  },
  {
    num: "3",
    title: "Marked on screen",
    desc: "Examiners mark each question clip digitally on a computer screen. Marks are totalled automatically, removing human totalling mistakes.",
  },
];

const CANDIDATE_RULES = [
  {
    title: "Roll Number only on Title Page",
    desc: "Write your Name, Father's Name, and Roll Number strictly on Page 1. Never write your roll number or any identifying mark on inner answer pages.",
  },
  {
    title: "Never cover barcodes or QR marks",
    desc: "Do not fold, staple, cut, crease, or scribble over the corner timing marks, barcodes, or borders — scanners rely on them to crop your answers.",
  },
  {
    title: "Stay inside margins — no extra sheet",
    desc: "Write strictly inside the allotted lined block for each question. No extra continuation sheets are issued under the E-Sheet system.",
  },
  {
    title: "Blue/Black pen & full MCQ bubbles",
    desc: "Use blue or black ballpoint pen or marker only. Fill one MCQ circle completely; partial, ticked, or multiple filled bubbles are marked wrong.",
  },
  {
    title: "No whitener — single line to cancel",
    desc: "Never use correction fluid, whitener, or ink remover. To cancel a wrong word or line, draw a neat single horizontal line through it.",
  },
  {
    title: "Rough work only in Rough Work space",
    desc: "Keep all calculations, diagrams, and scratch notes strictly inside the bordered Rough Work box on Page 34.",
  },
];

const PRACTICE_STEPS = [
  {
    num: "1",
    title: "Print the 34-page answer book",
    desc: "Download the free Practice E-Sheet PDF (or generate one with your institute's header) and print it double-sided on standard A4 paper.",
  },
  {
    num: "2",
    title: "Solve a full timed board paper",
    desc: "Practice filling the Roll No., Paper Code, and 24-MCQ OMR bubbles on Pages 1 & 3, then attempt Section I and Section II under exam timing.",
  },
  {
    num: "3",
    title: "Check your answer spaces",
    desc: "Verify that your short answers fit comfortably within 10 lines and long questions fit within 3 pages without spilling past the margins.",
  },
];

function triggerBlobDownload(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function HeroMiniPagePreview({
  primaryHex,
  accentHex,
}: {
  primaryHex: string;
  accentHex: string;
}) {
  return (
    <div className="relative w-full max-w-[330px] h-[255px] sm:h-[275px] mx-auto select-none">
      {/* Back Card: Page 3 MCQ & Award Sheet */}
      <div className="paper-sheet absolute right-0 top-5 w-[185px] sm:w-[200px] h-[240px] rounded-xl bg-white border border-[#dfe4ed] dark:border-[#2a3450] shadow-2xl p-2.5 rotate-[4deg] transition-transform duration-300 hover:rotate-[2deg]">
        <div
          className="text-[7px] font-serif font-bold uppercase text-center truncate"
          style={{ color: primaryHex }}
        >
          CITY SCIENCE ACADEMY
        </div>
        <div
          className="h-[2px] w-full mt-0.5"
          style={{ backgroundColor: accentHex }}
        />
        <div
          className="h-[1px] w-full mt-[1px]"
          style={{ backgroundColor: primaryHex }}
        />
        <div className="mt-2 text-[6px] font-extrabold text-center text-[#13213f] dark:text-[#e8ecf5]">
          MCQs RESPONSE PART
        </div>
        <div className="mt-1 border border-slate-700 p-1 grid grid-cols-2 gap-1">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="flex items-center justify-between text-[5px]">
              <span className="font-bold text-[#3a4766] dark:text-[#c3cadb]">{n}.</span>
              <div className="flex gap-0.5">
                {["A", "B", "C", "D"].map((o) => (
                  <span
                    key={o}
                    className="w-2 h-2 rounded-full border border-slate-500 flex items-center justify-center text-[4px] text-[#66708a] dark:text-[#949db3]"
                  >
                    {o}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 text-[6px] font-extrabold text-center text-[#13213f] dark:text-[#e8ecf5]">
          AWARD SHEET
        </div>
        <div className="mt-1 border border-slate-700 p-1 grid grid-cols-5 gap-0.5">
          {["MCQ", "Q2", "Q3", "Q4", "Tot"].map((col) => (
            <div key={col} className="border border-slate-400 p-0.5 text-center">
              <div className="text-[4.5px] font-bold text-[#3a4766] dark:text-[#c3cadb]">{col}</div>
              <div className="mt-0.5 space-y-[1.5px]">
                {[0, 1, 2, 3, 4].map((d) => (
                  <div key={d} className="flex justify-center gap-[1px]">
                    <span className="w-1.5 h-1.5 rounded-full border border-slate-400" />
                    <span className="w-1.5 h-1.5 rounded-full border border-slate-400" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 text-[5px] text-center text-[#66708a] dark:text-[#949db3]">
          Page 3 of 34 · MCQ &amp; Award Sheet
        </div>
      </div>

      {/* Front Card: Page 1 Title Page */}
      <div className="paper-sheet absolute left-0 top-0 w-[195px] sm:w-[210px] h-[252px] rounded-xl bg-white border border-[#dfe4ed] dark:border-[#2a3450] shadow-2xl p-3 -rotate-[3deg] transition-transform duration-300 hover:rotate-0">
        <div
          className="text-[8.5px] font-serif font-bold uppercase text-center tracking-wide truncate"
          style={{ color: primaryHex }}
        >
          YOUR INSTITUTE NAME
        </div>
        <div className="flex items-center justify-center gap-1 mt-0.5">
          <span
            className="w-6 h-[1px]"
            style={{ backgroundColor: accentHex }}
          />
          <span className="text-[5px] text-[#66708a] dark:text-[#949db3]">
            Main Road • 0300-1234567
          </span>
          <span
            className="w-6 h-[1px]"
            style={{ backgroundColor: accentHex }}
          />
        </div>
        <div
          className="h-[2.5px] w-full mt-1"
          style={{ backgroundColor: accentHex }}
        />
        <div
          className="h-[1px] w-full mt-[1.5px]"
          style={{ backgroundColor: primaryHex }}
        />
        <div
          className="mt-1.5 text-[8px] font-serif font-bold text-center tracking-widest"
          style={{ color: primaryHex }}
        >
          PRACTICE E-SHEET
        </div>
        <div
          className="text-[5px] text-center font-semibold"
          style={{ color: accentHex }}
        >
          Matric &amp; Inter • All Punjab Boards
        </div>

        {/* Mini OMR Roll No + Paper Code */}
        <div className="mt-2 grid grid-cols-[1fr_0.7fr] gap-1.5">
          <div className="border border-slate-700 p-1">
            <div className="text-[5px] font-bold text-center border-b border-slate-500 pb-0.5 mb-0.5 text-[#3a4766] dark:text-[#c3cadb]">
              Roll No.
            </div>
            <div className="space-y-[2px]">
              {[0, 1, 2, 3, 4, 5].map((r) => (
                <div key={r} className="grid grid-cols-6 place-items-center">
                  {[0, 1, 2, 3, 4, 5].map((c) => (
                    <span
                      key={c}
                      className={`w-2 h-2 rounded-full border border-slate-500 ${
                        (r === 1 && c === 0) ||
                        (r === 3 && c === 2) ||
                        (r === 2 && c === 4)
                          ? "bg-slate-800"
                          : ""
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="border border-slate-700 p-1">
            <div className="text-[5px] font-bold text-center border-b border-slate-500 pb-0.5 mb-0.5 text-[#3a4766] dark:text-[#c3cadb]">
              Paper Code
            </div>
            <div className="space-y-[2px]">
              {[0, 1, 2, 3, 4, 5].map((r) => (
                <div key={r} className="grid grid-cols-4 place-items-center">
                  {[0, 1, 2, 3].map((c) => (
                    <span
                      key={c}
                      className={`w-2 h-2 rounded-full border border-slate-500 ${
                        r === 2 && c === 1 ? "bg-slate-800" : ""
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mini Candidate Info Box */}
        <div className="mt-2 border border-slate-700 divide-y divide-slate-400 text-[5px] text-[#3a4766] dark:text-[#c3cadb]">
          <div className="px-1 py-0.5">Name: ________________________</div>
          <div className="px-1 py-0.5">Father&apos;s Name: _______________</div>
          <div className="px-1 py-0.5">Signature of Candidate: ________</div>
        </div>
        <div className="mt-1.5 text-[5px] text-center text-[#66708a] dark:text-[#949db3]">
          Page 1 of 34 · Title &amp; OMR
        </div>
      </div>
    </div>
  );
}

export function ESheetHubClient() {
  const [heroThemeId, setHeroThemeId] = useState<ESheetThemeId>("navy");
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerInitialPage, setViewerInitialPage] = useState(1);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Practice PDF generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<PdfProgressUpdate | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const cachedPdfRef = useRef<GeneratedESheetPdf | null>(null);

  useEffect(() => {
    return () => {
      if (cachedPdfRef.current?.url) {
        URL.revokeObjectURL(cachedPdfRef.current.url);
      }
    };
  }, []);

  const activeHeroTheme = getThemeById(heroThemeId);

  const practiceBranding: ESheetViewerBranding = {
    mode: "practice",
    primaryHex: "#6e1c24",
    accentHex: "#6e1c24",
  };

  const handleDownloadPracticePdf = useCallback(async () => {
    if (isGenerating) return;
    setDownloadError(null);

    // If already generated in this session, trigger instant download
    if (cachedPdfRef.current) {
      triggerBlobDownload(
        cachedPdfRef.current.url,
        cachedPdfRef.current.filename
      );
      return;
    }

    setIsGenerating(true);
    setProgress({
      stage: "preparing",
      percent: 5,
      label: "Preparing 34-page Practice E-Sheet...",
    });

    try {
      const generated = await generateESheetPdf(
        PRACTICE_ESHEET_CONFIG,
        (update) => {
          setProgress(update);
        }
      );
      cachedPdfRef.current = generated;
      triggerBlobDownload(generated.url, generated.filename);
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : "Could not generate PDF. Please try again."
      );
    } finally {
      setIsGenerating(false);
      setProgress(null);
    }
  }, [isGenerating]);

  const openViewerAtPage = (page: number) => {
    setViewerInitialPage(page);
    setViewerOpen(true);
  };

  return (
    <div className="space-y-10">
      {/* 1. Hero CTA Card: Your Institute's Own E-Sheet */}
      <section className="relative overflow-hidden rounded-[18px] bg-[#12224a] dark:bg-[#1b2950] bg-[radial-gradient(circle_at_88%_20%,rgba(81,121,234,0.28)_0%,transparent_45%),radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[length:100%_100%,22px_22px] text-white border border-white/10 p-6 sm:p-10">
        {/* Subtle decorative radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: activeHeroTheme.accent }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[11px] font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>E-Sheet 2027 · Free For Schools &amp; Academies</span>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-[1.15] text-white">
                Your institute&apos;s own E-Sheet
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Create a free, print-ready 34-page Punjab Board 2027 Practice
                E-Sheet branded with your school, college, or academy&apos;s
                header and logo — generated instantly in your browser.
              </p>
            </div>

            <ul className="space-y-2 text-sm text-slate-200">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>Name, logo, address and phone on every page</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>8 colour themes + Black &amp; White</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>
                  34 pages, same layout as the board&apos;s E-Sheet
                </span>
              </li>
            </ul>

            {/* 9 Interactive Theme Colour Dots */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                Themes:
              </span>
              {ESHEET_THEMES.map((theme) => {
                const selected = theme.id === heroThemeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setHeroThemeId(theme.id)}
                    title={theme.label}
                    aria-label={`Preview ${theme.label} theme`}
                    className={`w-6 h-6 rounded-full transition-transform ${
                      selected
                        ? "ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-900 scale-110"
                        : "opacity-80 hover:opacity-100 hover:scale-105"
                    }`}
                    style={{
                      background: `conic-gradient(${theme.primary} 0deg 180deg, ${theme.accent} 180deg 360deg)`,
                    }}
                  />
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/e-sheet/institute"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-black shadow-lg shadow-amber-500/20 transition-all"
              >
                <Building2 className="w-4 h-4" />
                <span>Make Your Institute&apos;s E-Sheet</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => openViewerAtPage(1)}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-bold transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>Preview 34 Pages</span>
              </button>
            </div>
          </div>

          {/* Right: Overlapping Page 1 + Page 3 Mini-Previews */}
          <div className="flex flex-col items-center">
            <HeroMiniPagePreview
              primaryHex={activeHeroTheme.primary}
              accentHex={activeHeroTheme.accent}
            />
            <span className="mt-3 text-[11px] text-slate-400 font-medium">
              Live theme preview:{" "}
              <strong className="text-slate-200">
                {activeHeroTheme.label}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* 2. Students' Practice E-Sheet Card */}
      <section className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <FileText className="w-3.5 h-3.5" />
                <span>Free PDF · 34 Pages A4</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#e3e8f0] dark:bg-[#0e1527] text-[#3a4766] dark:text-[#c3cadb] border border-[#dfe4ed] dark:border-[#2a3450]">
                Matric &amp; Inter · All Punjab Boards
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#13213f] dark:text-white">
              Students&apos; Practice E-Sheet (2027 Pattern)
            </h2>
            <p className="text-sm text-[#66708a] dark:text-[#949db3] leading-relaxed">
              Complete 34-page practice answer booklet with Page 1 Title &amp;
              Roll No. OMR grid, Page 3 24-MCQ Response &amp; Sub-Examiner Award
              Sheet, 27 numbered Short Question spaces (Q.2–Q.4), 5 Long Question
              sections (3 pages each), and Page 34 Rough Work.
            </p>

            {/* Inline Progress Bar when generating */}
            {isGenerating && progress && (
              <div className="pt-2 space-y-1.5 max-w-md">
                <div className="flex items-center justify-between text-xs font-bold text-[#3a4766] dark:text-[#c3cadb]">
                  <span className="inline-flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                    <span>{progress.label}</span>
                  </span>
                  <span className="tabular-nums">{progress.percent}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#dfe4ed] dark:bg-[#1a2852] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-200"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>
            )}

            {downloadError && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 pt-1">
                {downloadError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPracticePdf}
              disabled={isGenerating}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-black shadow-md shadow-emerald-600/20 transition-all"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{isGenerating ? "Building PDF..." : "Download PDF"}</span>
            </button>
            <button
              type="button"
              onClick={() => openViewerAtPage(1)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#e3e8f0] hover:bg-[#d5dbe8] dark:bg-[#0e1527] dark:hover:bg-[#1a2852] border border-[#dfe4ed] dark:border-[#2a3450] text-[#13213f] dark:text-[#e8ecf5] text-sm font-bold transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span>View Online</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. Official E-Sheets by Board */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#13213f] dark:text-white">
              Official E-Sheets by Board
            </h2>
            <p className="text-sm text-[#66708a] dark:text-[#949db3] mt-0.5">
              Boards that have published specimen E-Sheets for 2027 On-Screen
              Marking. All 9 Punjab Boards follow the same 34-page PBCC pattern.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BOARD_SPECIMENS.map((board) => (
            <div
              key={board.code}
              className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-gradient-to-r ${board.accentClass} text-white text-xs font-black tracking-wider`}
                  >
                    {board.code}
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#e3e8f0] dark:bg-[#0e1527] text-[#3a4766] dark:text-[#c3cadb] border border-[#dfe4ed] dark:border-[#2a3450]">
                    {board.badge}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black text-[#13213f] dark:text-white">
                    {board.name}
                  </h3>
                  <p className="text-xs text-[#66708a] dark:text-[#949db3] mt-0.5">
                    {board.region}
                  </p>
                </div>

                <ul className="space-y-1.5 text-xs text-[#66708a] dark:text-[#c3cadb]">
                  {board.details.map((line) => (
                    <li key={line} className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-[#2a3450] flex flex-wrap items-center justify-between gap-2">
                <a
                  href={board.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  <span>{board.officialLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openViewerAtPage(1)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#e3e8f0] hover:bg-[#d5dbe8] dark:bg-[#0e1527] dark:hover:bg-[#1a2852] text-[#3a4766] dark:text-[#e8ecf5] text-xs font-bold transition-colors"
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPracticePdf}
                    disabled={isGenerating}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    PDF
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Educational Guide */}
      <section className="space-y-6">
        {/* What is the E-Sheet? */}
        <div className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
            <Info className="w-4 h-4" />
            <span>Complete Student &amp; Teacher Guide</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#13213f] dark:text-white">
            What is the E-Sheet?
          </h2>
          <p className="text-sm sm:text-base text-[#66708a] dark:text-[#c3cadb] leading-relaxed">
            The <strong>E-Sheet</strong> is Punjab Boards&apos; new 34-page
            OMR-enabled answer booklet designed for{" "}
            <strong>On-Screen Marking (OSM)</strong>. Instead of blank lined
            notebooks, every question — from 24 MCQs on Page 3 to 27 Short
            Questions and 5 Long Questions — has a dedicated, pre-numbered
            answer block. Starting with <strong>Annual Examination 2027</strong>
            , all 9 Punjab Boards are adopting the E-Sheet pattern across
            science papers (Physics, Chemistry, Biology, Computer Science,
            Mathematics) for Matric and Intermediate exams.
          </p>
          <p
            dir="rtl"
            className="font-urdu text-base sm:text-lg leading-loose text-emerald-950 dark:text-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900 rounded-2xl px-4 py-3"
          >
            ای شیٹ (E-Sheet) پنجاب کے تمام تعلیمی بورڈز کی 34 صفحات پر مشتمل نئی
            جوابی کاپی ہے جسے آن اسکرین مارکنگ (OSM) کے لیے تیار کیا گیا ہے۔ ہر
            مختصر اور تفصیلی سوال کے لیے مخصوص جگہ مقرر ہے اور اضافی شیٹ نہیں
            دی جاتی۔
          </p>
        </div>

        {/* How On-Screen Marking (OSM) works */}
        <div className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] p-6 sm:p-8 space-y-5 shadow-xs">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#13213f] dark:text-white">
            How On-Screen Marking (OSM) works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {OSM_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527]/70 border border-[#dfe4ed] dark:border-[#2a3450] p-5 space-y-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 font-black text-sm flex items-center justify-center">
                  {step.num}
                </div>
                <h3 className="text-base font-black text-[#13213f] dark:text-white">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#66708a] dark:text-[#949db3] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Rules for candidates (6 numbered rules) */}
        <div className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#13213f] dark:text-white">
              Rules for candidates
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CANDIDATE_RULES.map((rule, idx) => (
              <div
                key={rule.title}
                className="flex items-start gap-3.5 rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527]/70 border border-[#dfe4ed] dark:border-[#2a3450] p-4"
              >
                <span className="w-7 h-7 rounded-lg bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <div className="space-y-1">
                  <h3 className="text-sm font-black text-[#13213f] dark:text-white">
                    {rule.title}
                  </h3>
                  <p className="text-xs text-[#66708a] dark:text-[#949db3] leading-relaxed">
                    {rule.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* How to practise (3 numbered steps) */}
        <div className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Printer className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#13213f] dark:text-white">
              How to practise
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PRACTICE_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527]/70 border border-[#dfe4ed] dark:border-[#2a3450] p-5 space-y-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center">
                  {step.num}
                </div>
                <h3 className="text-base font-black text-[#13213f] dark:text-white">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#66708a] dark:text-[#949db3] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive 6-Question FAQ Accordion */}
        <div className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] p-6 sm:p-8 space-y-4 shadow-xs">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#13213f] dark:text-white">
            Frequently Asked Questions — Punjab Board E-Sheet 2027
          </h2>
          <div className="divide-y divide-[#dfe4ed] dark:divide-[#2a3450] border border-[#dfe4ed] dark:border-[#2a3450] rounded-2xl overflow-hidden">
            {ESHEET_HUB_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.q}
                  className="bg-white dark:bg-[#151e35] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#f4f6fb] dark:hover:bg-[#0e1527]/60 transition-colors"
                  >
                    <span className="text-sm sm:text-[15px] font-bold text-[#13213f] dark:text-white">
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
        </div>
      </section>

      {/* Interactive 34-Page Online Viewer Modal */}
      <ESheetPageViewer
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        initialPage={viewerInitialPage}
        branding={practiceBranding}
        onDownloadPdf={handleDownloadPracticePdf}
        isDownloading={isGenerating}
      />
    </div>
  );
}

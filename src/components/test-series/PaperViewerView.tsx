"use client";

import React, { useMemo, useState } from "react";
import {
  CheckSquare,
  ChevronLeft,
  FileText,
  KeyRound,
  Lock,
  MapPin,
  Maximize2,
  Printer,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { MathRenderer } from "@/components/MathRenderer";
import type { ClientUser } from "@/lib/types";
import type { ResolvedTestSeriesAccess } from "@/lib/test-series/permissions";
import type {
  TestSeriesMedium,
  TestSeriesPaperData,
} from "@/lib/test-series/types";

export interface PaperViewerViewProps {
  paper: TestSeriesPaperData | null;
  client?: ClientUser | null;
  access?: ResolvedTestSeriesAccess;
  onBack: () => void;
  onOpenPlans: () => void;
  onNavigate?: (hash: string) => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];
const ROMAN_NUMERALS = [
  "i",
  "ii",
  "iii",
  "iv",
  "v",
  "vi",
  "vii",
  "viii",
  "ix",
  "x",
  "xi",
  "xii",
  "xiii",
  "xiv",
  "xv",
  "xvi",
  "xvii",
  "xviii",
  "xix",
  "xx",
];
const URDU_ALPHA = ["الف", "ب", "ج", "د", "ہ", "و"];

function toRoman(index: number): string {
  return ROMAN_NUMERALS[index] || String(index + 1);
}

function InstituteHeader({
  totalMarks,
  showMarksBox = true,
  instituteName,
  instituteSubtitle,
}: {
  totalMarks: number;
  showMarksBox?: boolean;
  instituteName?: string | null;
  instituteSubtitle?: string | null;
}) {
  return (
    <div className="relative z-[1] grid grid-cols-[74px_1fr_112px] items-center gap-3 pb-2.5">
      {/* Left: Dashed Logo Box */}
      <div
        className="flex items-center justify-center text-center leading-tight px-1"
        style={{
          width: "74px",
          height: "58px",
          border: "1.5px dashed #94a3b8",
          borderRadius: "10px",
          backgroundColor: "#f8fafc",
          color: "#64748b",
          fontSize: "9px",
          fontWeight: 700,
        }}
      >
        Your institute&apos;s logo here
      </div>

      {/* Center: Navy Pill + Address/Phone */}
      <div className="flex flex-col items-center text-center min-w-0">
        <div
          className="px-6 py-1.5 rounded-xl font-black text-sm sm:text-[15px] tracking-tight truncate max-w-full"
          style={{
            border: "2px solid #16284c",
            color: "#16284c",
            backgroundColor: "#ffffff",
          }}
        >
          {instituteName?.trim() || "Your institute's name here"}
        </div>
        <div
          className="mt-1 flex items-center justify-center gap-1 text-[10px] italic"
          style={{ color: "#64748b" }}
        >
          <MapPin className="w-3 h-3 shrink-0" style={{ color: "#c89d34" }} />
          <span>
            {instituteSubtitle?.trim() || "Your institute's address and phone number here"}
          </span>
        </div>
      </div>

      {/* Right: OBTAINED MARKS Box */}
      {showMarksBox ? (
        <div
          className="rounded-md overflow-hidden text-center"
          style={{
            width: "112px",
            border: "1.5px solid #16284c",
            backgroundColor: "#ffffff",
          }}
        >
          <div
            className="py-0.5 px-1 text-[8.5px] font-black uppercase tracking-wider"
            style={{ backgroundColor: "#16284c", color: "#ffffff" }}
          >
            OBTAINED MARKS
          </div>
          <div style={{ height: "24px", backgroundColor: "#ffffff" }} />
          <div
            className="py-0.5 px-1 text-[9.5px] font-bold"
            style={{
              backgroundColor: "#eef1f6",
              color: "#16284c",
              borderTop: "1px solid #cbd5e1",
            }}
          >
            out of {totalMarks}
          </div>
        </div>
      ) : (
        <div style={{ width: "112px" }} />
      )}
    </div>
  );
}

export function PaperViewerView({
  paper,
  client,
  access,
  onBack,
  onOpenPlans,
}: PaperViewerViewProps) {
  const isPro = Boolean(access?.isPro);
  const canExportWord = Boolean(access?.canExportWord);
  const canCustomBranding = Boolean(access?.canCustomBranding);
  const instituteName = canCustomBranding ? client?.academyName : undefined;
  const instituteSubtitle = canCustomBranding ? client?.phone : undefined;
  const footerLabel = isPro
    ? client?.academyName?.trim() || "PaperWala Test Series 2027"
    : "Free demo · PaperWala Test Series 2027 · paperwala.world";

  const [medium, setMedium] = useState<TestSeriesMedium>("dual");
  const [showAnswerKey, setShowAnswerKey] = useState(true);
  const [showBubbleSheet, setShowBubbleSheet] = useState(true);
  const [zoom, setZoom] = useState(100);

  const pageCount = useMemo(() => {
    if (!paper) return 0;
    let pages = 1;
    if (showAnswerKey && paper.mcqs.length > 0) pages += 1;
    return pages;
  }, [paper, showAnswerKey]);

  if (!paper) {
    return (
      <div className="ts-card text-center py-12 space-y-3">
        <FileText className="w-10 h-10 mx-auto" style={{ color: "var(--ts-muted)" }} />
        <h2 className="text-lg font-extrabold" style={{ color: "var(--ts-ink)" }}>
          No Test Paper Selected Yet
        </h2>
        <p className="text-xs sm:text-sm max-w-md mx-auto" style={{ color: "var(--ts-muted)" }}>
          Choose a class and subject to open a ready test series paper or create your own custom test.
        </p>
        <button type="button" onClick={onBack} className="ts-btn ts-btn-primary">
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
      </div>
    );
  }

  const showEn = medium === "dual" || medium === "en";
  const showUr = medium === "dual" || medium === "ur";

  const testLabel = paper.modeLabel || "Chapter test";
  const mcqMarks = paper.mcqs.reduce((s, q) => s + q.marks, 0) || paper.mcqs.length;
  const shortMarks =
    paper.shorts.reduce((s, q) => s + q.marks, 0) || paper.shorts.length * 2;
  const longMarks =
    paper.longs.reduce((s, q) => s + q.marks, 0) || paper.longs.length * 5;

  return (
    <div className="space-y-4">
      {/* Top Paper Viewer Controls */}
      <div className="ts-no-print ts-card p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={onBack} className="ts-btn ts-btn-outline py-1.5 px-3 text-xs">
            <ChevronLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          {/* Medium Switcher */}
          <div className="ts-tabs" role="tablist" aria-label="Paper Language Medium">
            {(
              [
                { id: "dual", label: "Dual" },
                { id: "en", label: "English" },
                { id: "ur", label: "اردو" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={medium === m.id}
                onClick={() => setMedium(m.id)}
                className="ts-tab py-1.5 px-3 text-xs"
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAnswerKey((v) => !v)}
            className="ts-btn py-1.5 px-3 text-xs"
            style={{
              background: showAnswerKey ? "var(--ts-accent)" : "var(--ts-card)",
              color: showAnswerKey ? "#ffffff" : "var(--ts-ink)",
              borderColor: showAnswerKey ? "var(--ts-accent)" : "var(--ts-line)",
            }}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Answer key</span>
          </button>

          {paper.mcqs.length > 0 && (
            <button
              type="button"
              onClick={() => setShowBubbleSheet((v) => !v)}
              className="ts-btn py-1.5 px-3 text-xs"
              style={{
                background: showBubbleSheet ? "var(--ts-accent)" : "var(--ts-card)",
                color: showBubbleSheet ? "#ffffff" : "var(--ts-ink)",
                borderColor: showBubbleSheet ? "var(--ts-accent)" : "var(--ts-line)",
              }}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Bubble sheet</span>
            </button>
          )}

          <span className="ts-badge ts-badge-accent">
            {pageCount} {pageCount === 1 ? "Page" : "Pages"}
          </span>

          <div className="flex items-center gap-1 ml-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(60, z - 10))}
              className="ts-btn ts-btn-outline py-1.5 px-2"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold tabular-nums px-1.5">{zoom}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(130, z + 10))}
              className="ts-btn ts-btn-outline py-1.5 px-2"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Live A4 Desk */}
      <div className="ts-paper-desk space-y-6">
        {/* ==================== PAGE 1: EXAM PAPER SHEET ==================== */}
        <div
          className="ts-a4-sheet"
          style={{
            transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
            transformOrigin: "top center",
          }}
        >
          {/* Subtle Center Watermark */}
          {!isPro && (
            <div className="ts-sheet-watermark" aria-hidden="true">
              <span>PAPERWALA TEST SERIES</span>
            </div>
          )}

          <div className="relative z-[1] flex-1 flex flex-col">
            {/* 1. 3-Column Top Institute Header */}
            <InstituteHeader
              totalMarks={paper.totalMarks}
              showMarksBox
              instituteName={instituteName}
              instituteSubtitle={instituteSubtitle}
            />

            {/* 2. 3-Part Subject / Chapter Ribbon Bar */}
            <div
              className="flex items-stretch text-[11px] font-black tracking-wide rounded-sm overflow-hidden"
              style={{ border: "1px solid #16284c" }}
            >
              <div
                className="px-3 py-1.5 uppercase whitespace-nowrap flex items-center"
                style={{ backgroundColor: "#c89d34", color: "#16284c" }}
              >
                {paper.subjectName} · {paper.classLabel}
              </div>
              <div
                className="flex-1 px-3 py-1.5 uppercase text-center flex items-center justify-center truncate"
                style={{ backgroundColor: "#16284c", color: "#ffffff" }}
              >
                {paper.title}
              </div>
              <div
                className="px-3 py-1.5 whitespace-nowrap flex items-center font-bold"
                style={{ backgroundColor: "#2a3b5c", color: "#ffffff" }}
              >
                {testLabel}
              </div>
            </div>

            {/* 3. Student Metadata Row */}
            <div
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 text-[11px] font-semibold"
              style={{
                borderBottom: "1.5px solid #16284c",
                color: "#111827",
              }}
            >
              <span>Name: _______________________</span>
              <span>Roll No: ____________</span>
              <span>
                Paper Code:{" "}
                <strong className="font-mono">{paper.paperCode}</strong>
              </span>
              <span>
                Marks: <strong>{paper.totalMarks}</strong>
              </span>
              <span>
                Time: <strong>{paper.durationMinutes} min</strong>
              </span>
            </div>

            {/* 4. Compact Inline MCQ Bubble Strip */}
            {showBubbleSheet && paper.mcqs.length > 0 && (
              <div
                className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 py-2"
                style={{ borderBottom: "1px solid #cbd5e1" }}
              >
                {paper.mcqs.map((_, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-1 text-[10px] font-bold"
                    style={{ color: "#16284c" }}
                  >
                    <span className="tabular-nums">{idx + 1}</span>
                    <div className="inline-flex items-center gap-0.5">
                      {OPTION_LETTERS.map((letter) => (
                        <span
                          key={letter}
                          className="inline-flex items-center justify-center rounded-full font-bold"
                          style={{
                            width: "15px",
                            height: "15px",
                            fontSize: "8.5px",
                            border: "1px solid #16284c",
                            color: "#16284c",
                          }}
                        >
                          {letter}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Questions Body */}
            <div className="space-y-3 pt-2.5 flex-1">
              {/* 5. Q.1 MCQs */}
              {paper.mcqs.length > 0 && (
                <section className="space-y-1.5">
                  <div
                    className="px-2.5 py-1.5 flex items-center justify-between gap-3 text-[11.5px]"
                    style={{
                      backgroundColor: "#e6ebf4",
                      borderLeft: "4px solid #16284c",
                      color: "#111827",
                    }}
                  >
                    <div className="font-bold">
                      Q.1 &nbsp;Encircle the correct option.
                    </div>
                    <div className="font-extrabold tabular-nums whitespace-nowrap">
                      {paper.mcqs.length} &times; 1 = {mcqMarks}
                    </div>
                    {showUr && (
                      <div className="ts-urdu text-xs font-bold" dir="rtl">
                        درست جواب کے گرد دائرہ لگائیں۔
                      </div>
                    )}
                  </div>

                  <div>
                    {paper.mcqs.map((q, idx) => (
                      <div
                        key={q.id}
                        className="py-1.5 space-y-1 text-[11.5px]"
                        style={{ borderBottom: "1px solid #edf0f5" }}
                      >
                        <div className="flex items-start justify-between gap-4">
                          {showEn && (
                            <div className="flex-1 font-semibold leading-snug">
                              <span className="font-bold mr-1.5 tabular-nums">
                                {idx + 1}.
                              </span>
                              <MathRenderer content={q.textEn} />
                            </div>
                          )}
                          {showUr && q.textUr && (
                            <div
                              className="flex-1 text-right ts-urdu text-xs font-semibold leading-relaxed"
                              dir="rtl"
                            >
                              <MathRenderer content={q.textUr} />
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pl-4 text-[11px]">
                          {(q.optionsEn || []).map((optEn, optIdx) => {
                            const optUr = q.optionsUr?.[optIdx];
                            return (
                              <div key={optIdx} className="flex items-center gap-1 min-w-0">
                                <span className="font-bold shrink-0">
                                  ({OPTION_LETTERS[optIdx]})
                                </span>
                                {showEn && (
                                  <span className="truncate">
                                    <MathRenderer content={optEn} />
                                  </span>
                                )}
                                {showUr && optUr && (
                                  <span
                                    className="ts-urdu text-[11px] shrink-0"
                                    style={{ color: "#334155" }}
                                    dir="rtl"
                                  >
                                    <MathRenderer content={optUr} />
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 6. Q.2 Short Questions */}
              {paper.shorts.length > 0 && (
                <section className="space-y-1.5">
                  <div
                    className="px-2.5 py-1.5 flex items-center justify-between gap-3 text-[11.5px]"
                    style={{
                      backgroundColor: "#e6ebf4",
                      borderLeft: "4px solid #16284c",
                      color: "#111827",
                    }}
                  >
                    <div className="font-bold">
                      Q.2 &nbsp;Write short answers to the following questions.
                    </div>
                    <div className="font-extrabold tabular-nums whitespace-nowrap">
                      {paper.shorts.length} &times; 2 = {shortMarks}
                    </div>
                    {showUr && (
                      <div className="ts-urdu text-xs font-bold" dir="rtl">
                        مندرجہ ذیل سوالات کے مختصر جوابات لکھیں۔
                      </div>
                    )}
                  </div>

                  <div>
                    {paper.shorts.map((q, idx) => (
                      <div
                        key={q.id}
                        className="py-1.5 flex items-start justify-between gap-4 text-[11.5px]"
                        style={{ borderBottom: "1px solid #edf0f5" }}
                      >
                        {showEn && (
                          <div className="flex-1 leading-snug">
                            <span className="font-bold mr-1.5">
                              ({toRoman(idx)})
                            </span>
                            <MathRenderer content={q.textEn} />
                          </div>
                        )}
                        {showUr && q.textUr && (
                          <div
                            className="flex-1 text-right ts-urdu text-xs leading-relaxed"
                            dir="rtl"
                          >
                            <span className="font-sans font-bold ml-1.5">
                              ({toRoman(idx)})
                            </span>
                            <MathRenderer content={q.textUr} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 7. Q.3 Long Questions */}
              {paper.longs.length > 0 && (
                <section className="space-y-1.5">
                  <div
                    className="px-2.5 py-1.5 flex items-center justify-between gap-3 text-[11.5px]"
                    style={{
                      backgroundColor: "#e6ebf4",
                      borderLeft: "4px solid #16284c",
                      color: "#111827",
                    }}
                  >
                    <div className="font-bold">
                      Q.3 &nbsp;Answer the following question in detail.
                    </div>
                    <div className="font-extrabold tabular-nums whitespace-nowrap">
                      {paper.longs.length} &times; 5 = {longMarks}
                    </div>
                    {showUr && (
                      <div className="ts-urdu text-xs font-bold" dir="rtl">
                        مندرجہ ذیل سوال کا تفصیلی جواب لکھیں۔
                      </div>
                    )}
                  </div>

                  <div>
                    {paper.longs.map((q, idx) => (
                      <div
                        key={q.id}
                        className="py-1.5 flex items-start justify-between gap-4 text-[11.5px]"
                        style={{ borderBottom: "1px solid #edf0f5" }}
                      >
                        {showEn && (
                          <div className="flex-1 font-medium leading-snug">
                            <span className="font-bold mr-1.5">
                              ({String.fromCharCode(97 + idx)})
                            </span>
                            <MathRenderer content={q.textEn} />
                          </div>
                        )}
                        {showUr && q.textUr && (
                          <div
                            className="flex-1 text-right ts-urdu text-xs leading-relaxed"
                            dir="rtl"
                          >
                            <span className="font-bold ml-1.5">
                              ({URDU_ALPHA[idx] || String(idx + 1)})
                            </span>
                            <MathRenderer content={q.textUr} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Footer */}
            <div
              className="mt-4 pt-2 flex items-center justify-between text-[9.5px] font-medium pr-20"
              style={{
                borderTop: "1px solid #cbd5e1",
                color: "#64748b",
              }}
            >
              <span>{footerLabel}</span>
              <span>
                {testLabel} · Paper code {paper.paperCode}
              </span>
            </div>
          </div>

          {/* Bottom-Right Diagonal Amber Corner Ribbon */}
          {!isPro && <div className="ts-corner-ribbon">FREE SAMPLE</div>}
        </div>

        {/* ==================== PAGE 2: ANSWER KEY · MCQS ==================== */}
        {showAnswerKey && paper.mcqs.length > 0 && (
          <div
            className="ts-a4-sheet"
            style={{
              transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
              transformOrigin: "top center",
            }}
          >
            {/* Subtle Center Watermark */}
            {!isPro && (
              <div className="ts-sheet-watermark" aria-hidden="true">
                <span>PAPERWALA TEST SERIES</span>
              </div>
            )}

            <div className="relative z-[1] flex-1 flex flex-col">
              {/* 3-Column Top Institute Header */}
              <InstituteHeader
                totalMarks={paper.totalMarks}
                showMarksBox={false}
                instituteName={instituteName}
                instituteSubtitle={instituteSubtitle}
              />

              {/* 3-Part Ribbon Bar */}
              <div
                className="flex items-stretch text-[11px] font-black tracking-wide rounded-sm overflow-hidden mb-5"
                style={{ border: "1px solid #16284c" }}
              >
                <div
                  className="px-3 py-1.5 uppercase whitespace-nowrap flex items-center"
                  style={{ backgroundColor: "#c89d34", color: "#16284c" }}
                >
                  {paper.subjectName} · {paper.classLabel}
                </div>
                <div
                  className="flex-1 px-3 py-1.5 uppercase text-center flex items-center justify-center"
                  style={{ backgroundColor: "#16284c", color: "#ffffff" }}
                >
                  ANSWER KEY · MCQS
                </div>
                <div
                  className="px-3 py-1.5 whitespace-nowrap flex items-center font-bold"
                  style={{ backgroundColor: "#2a3b5c", color: "#ffffff" }}
                >
                  For teachers
                </div>
              </div>

              {/* Horizontal Answer Key Table */}
              <div className="overflow-x-auto">
                <table
                  className="w-full border-collapse text-xs text-center"
                  style={{ border: "1.5px solid #16284c" }}
                >
                  <thead>
                    <tr style={{ backgroundColor: "#16284c", color: "#ffffff" }}>
                      <th
                        className="py-2 px-3 text-left font-black uppercase tracking-wider whitespace-nowrap"
                        style={{ borderRight: "1px solid rgba(255,255,255,0.2)" }}
                      >
                        Test
                      </th>
                      {paper.mcqs.map((_, idx) => (
                        <th
                          key={idx}
                          className="py-2 px-2 font-black tabular-nums"
                          style={{ borderRight: "1px solid rgba(255,255,255,0.2)" }}
                        >
                          {idx + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ backgroundColor: "#ffffff", color: "#111827" }}>
                      <td
                        className="py-2.5 px-3 text-left font-bold whitespace-nowrap"
                        style={{ borderRight: "1px solid #cbd5e1" }}
                      >
                        {testLabel}
                      </td>
                      {paper.mcqs.map((q, idx) => {
                        const ansLetter =
                          OPTION_LETTERS[q.correctOptionIndex ?? 0] || "A";
                        return (
                          <td
                            key={q.id || idx}
                            className="py-2.5 px-2 font-black"
                            style={{
                              borderRight: "1px solid #cbd5e1",
                              color: "#16284c",
                            }}
                          >
                            {ansLetter}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex-1" />

              {/* Footer */}
              <div
                className="mt-6 pt-2 flex items-center justify-between text-[9.5px] font-medium"
                style={{
                  borderTop: "1px solid #cbd5e1",
                  color: "#64748b",
                }}
              >
                <span>{footerLabel}</span>
                <span>Answer key · Paper code {paper.paperCode}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom Toolbar */}
      <div className="ts-no-print ts-bottom-bar">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom(100)}
            className="ts-btn ts-btn-outline py-1.5 px-3 text-xs"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Fitted</span>
          </button>
          <span className="text-xs font-semibold hidden sm:inline" style={{ color: "var(--ts-muted)" }}>
            {paper.title} · {paper.totalMarks} Marks
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={() => window.print()} className="ts-btn ts-btn-pdf py-2 px-4 text-xs">
            <Printer className="w-4 h-4" />
            <span>PDF</span>
          </button>
          {canExportWord ? (
            <button type="button" onClick={() => window.print()} className="ts-btn ts-btn-word py-2 px-4 text-xs">
              <FileText className="w-3.5 h-3.5" />
              <span>Word</span>
            </button>
          ) : (
            <button type="button" onClick={onOpenPlans} className="ts-btn ts-btn-word py-2 px-4 text-xs">
              <Lock className="w-3.5 h-3.5" />
              <span>Word (Pro)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

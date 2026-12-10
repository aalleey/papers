"use client";

import React, { useMemo, useState } from "react";
import {
  CheckSquare,
  ChevronLeft,
  FileText,
  KeyRound,
  Lock,
  Maximize2,
  Printer,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { MathRenderer } from "@/components/MathRenderer";
import type {
  TestSeriesMedium,
  TestSeriesPaperData,
} from "@/lib/test-series/types";

export interface PaperViewerViewProps {
  paper: TestSeriesPaperData | null;
  onBack: () => void;
  onOpenPlans: () => void;
  onNavigate?: (hash: string) => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

export function PaperViewerView({
  paper,
  onBack,
  onOpenPlans,
}: PaperViewerViewProps) {
  const [medium, setMedium] = useState<TestSeriesMedium>("dual");
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [showBubbleSheet, setShowBubbleSheet] = useState(false);
  const [zoom, setZoom] = useState(100);

  const pageCount = useMemo(() => {
    if (!paper) return 0;
    let pages = 1;
    if (showAnswerKey) pages += 1;
    if (showBubbleSheet && paper.mcqs.length > 0) pages += 1;
    return pages;
  }, [paper, showAnswerKey, showBubbleSheet]);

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
        {/* Page 1: Main Question Paper */}
        <div
          className="ts-a4-sheet space-y-4"
          style={{
            transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
            transformOrigin: "top center",
          }}
        >
          {/* Free Sample Institute Header */}
          <div className="border-2 border-slate-900 p-3 rounded-sm">
            <div className="flex items-center justify-between gap-3 border-b border-slate-300 pb-2.5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded border-2 border-dashed border-slate-400 flex items-center justify-center text-[9px] font-black text-slate-500 text-center leading-tight shrink-0">
                  INSTITUTE
                  <br />
                  LOGO
                </div>
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-700">
                    FREE SAMPLE · PAPERWALA TEST SERIES 2027
                  </div>
                  <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                    Your Institute / Academy Name
                  </h2>
                  <p className="text-[11px] text-slate-600">
                    Campus Address, City &bull; Contact: 03XX-XXXXXXX
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-xs font-black text-slate-900">
                  {paper.classLabel} · {paper.subjectName}
                </div>
                {paper.subjectUrduName && (
                  <div className="ts-urdu text-sm font-bold text-slate-800">
                    {paper.subjectUrduName}
                  </div>
                )}
                <div className="text-[10px] font-mono font-bold text-slate-700">
                  Code: {paper.paperCode}
                </div>
              </div>
            </div>

            {/* Student Metadata & Obtained Marks Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px] font-semibold text-slate-800">
              <div>Name: ______________________</div>
              <div>Roll No: ____________</div>
              <div>Time: {paper.durationMinutes} min</div>
              <div className="text-right font-black">
                Obtained marks out of {paper.totalMarks}
              </div>
            </div>
          </div>

          {/* Inline MCQ Bubble Strip */}
          {paper.mcqs.length > 0 && (
            <div className="border border-slate-400 rounded-sm p-2 bg-slate-50">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-700 mb-1.5">
                Objective Bubble Strip (Shade the correct circle)
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                {paper.mcqs.map((_, idx) => (
                  <div key={idx} className="inline-flex items-center gap-1 text-[10px] font-bold">
                    <span className="w-4 text-right tabular-nums">{idx + 1}.</span>
                    {OPTION_LETTERS.map((letter) => (
                      <span
                        key={letter}
                        className="w-4 h-4 rounded-full border border-slate-700 inline-flex items-center justify-center text-[8px] font-bold"
                      >
                        {letter}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section I: MCQs */}
          {paper.mcqs.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                <h3 className="text-xs font-black uppercase tracking-wider">
                  Q.1 Choose the correct option. ({paper.mcqs.length} &times; 1 = {paper.mcqs.length})
                </h3>
                {showUr && (
                  <span className="ts-urdu text-xs font-bold">
                    سوال نمبر 1: درست جواب کا انتخاب کریں۔
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {paper.mcqs.map((q, idx) => (
                  <div key={q.id} className="border-b border-slate-200 pb-1.5 text-xs space-y-1">
                    <div className="flex items-start justify-between gap-4">
                      {showEn && (
                        <div className="flex-1 font-semibold">
                          <span className="font-black mr-1.5">{idx + 1}.</span>
                          <MathRenderer content={q.textEn} />
                        </div>
                      )}
                      {showUr && q.textUr && (
                        <div className="flex-1 text-right ts-urdu text-xs font-semibold">
                          <MathRenderer content={q.textUr} />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pl-4 text-[11px]">
                      {(q.optionsEn || []).map((optEn, optIdx) => {
                        const optUr = q.optionsUr?.[optIdx];
                        return (
                          <div key={optIdx} className="flex items-center gap-1.5">
                            <span className="font-black">({OPTION_LETTERS[optIdx]})</span>
                            {showEn && <MathRenderer content={optEn} />}
                            {showUr && optUr && (
                              <span className="ts-urdu text-[11px] text-slate-700">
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

          {/* Section II: Short Questions */}
          {paper.shorts.length > 0 && (
            <section className="space-y-2 pt-1">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                <h3 className="text-xs font-black uppercase tracking-wider">
                  Q.2 Write short answers. ({paper.shorts.length} &times; 2 = {paper.shorts.length * 2})
                </h3>
                {showUr && (
                  <span className="ts-urdu text-xs font-bold">
                    سوال نمبر 2: مختصر سوالات کے جوابات تحریر کریں۔
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                {paper.shorts.map((q, idx) => (
                  <div key={q.id} className="flex items-start justify-between gap-4 text-xs border-b border-slate-100 pb-1">
                    {showEn && (
                      <div className="flex-1">
                        <span className="font-black mr-1.5">({idx + 1})</span>
                        <MathRenderer content={q.textEn} />
                      </div>
                    )}
                    {showUr && q.textUr && (
                      <div className="flex-1 text-right ts-urdu text-xs">
                        <MathRenderer content={q.textUr} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Section III: Long Questions */}
          {paper.longs.length > 0 && (
            <section className="space-y-2 pt-1">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                <h3 className="text-xs font-black uppercase tracking-wider">
                  Q.3 Attempt the following detailed questions. ({paper.longs.length} &times; 5 = {paper.longs.length * 5})
                </h3>
                {showUr && (
                  <span className="ts-urdu text-xs font-bold">
                    سوال نمبر 3: تفصیلی سوالات کے جوابات لکھیں۔
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {paper.longs.map((q, idx) => (
                  <div key={q.id} className="flex items-start justify-between gap-4 text-xs border-b border-slate-100 pb-1.5">
                    {showEn && (
                      <div className="flex-1 font-medium">
                        <span className="font-black mr-1.5">({idx + 1})</span>
                        <MathRenderer content={q.textEn} />
                      </div>
                    )}
                    {showUr && q.textUr && (
                      <div className="flex-1 text-right ts-urdu text-xs">
                        <MathRenderer content={q.textUr} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Optional Page 2: Answer Key */}
        {showAnswerKey && (
          <div
            className="ts-a4-sheet space-y-4"
            style={{
              transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
              transformOrigin: "top center",
            }}
          >
            <div className="border-b-2 border-slate-900 pb-2 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-700">
                  TEACHER ANSWER KEY · {paper.paperCode}
                </div>
                <h2 className="text-base font-black text-slate-900">
                  {paper.classLabel} {paper.subjectName} — Answer Key
                </h2>
              </div>
              <span className="text-xs font-bold text-slate-600">{paper.modeLabel}</span>
            </div>

            {paper.mcqs.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-black uppercase">MCQ Answer Key</h3>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-xs">
                  {paper.mcqs.map((q, idx) => {
                    const ansLetter = OPTION_LETTERS[q.correctOptionIndex ?? 0] || "A";
                    return (
                      <div key={q.id} className="border border-slate-300 rounded px-2 py-1 flex items-center justify-between font-bold">
                        <span>Q{idx + 1}</span>
                        <span className="text-emerald-700">{ansLetter}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {paper.shorts.length > 0 && (
              <div className="space-y-2 pt-2">
                <h3 className="text-xs font-black uppercase">Short Questions Key Points</h3>
                <div className="space-y-1.5 text-xs">
                  {paper.shorts.map((q, idx) => (
                    <div key={q.id} className="border-b border-slate-200 pb-1">
                      <span className="font-black mr-1.5">({idx + 1})</span>
                      <MathRenderer content={q.answerEn || "Standard textbook definition & formula."} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Optional Page 3: Standalone OMR Bubble Sheet */}
        {showBubbleSheet && paper.mcqs.length > 0 && (
          <div
            className="ts-a4-sheet space-y-4"
            style={{
              transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
              transformOrigin: "top center",
            }}
          >
            <div className="border-2 border-slate-900 p-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-black text-slate-900">OMR Bubble Sheet</h2>
                <p className="text-xs text-slate-600">
                  {paper.classLabel} {paper.subjectName} · Code: {paper.paperCode}
                </p>
              </div>
              <div className="text-xs font-bold text-slate-700">
                Roll No: _____________
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {paper.mcqs.map((_, idx) => (
                <div
                  key={idx}
                  className="border border-slate-300 rounded px-3 py-2 flex items-center justify-between text-xs font-bold"
                >
                  <span className="tabular-nums">Q.{String(idx + 1).padStart(2, "0")}</span>
                  <div className="flex items-center gap-1.5">
                    {OPTION_LETTERS.map((letter) => (
                      <span
                        key={letter}
                        className="w-5 h-5 rounded-full border border-slate-800 inline-flex items-center justify-center text-[10px] font-black"
                      >
                        {letter}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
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
          <button type="button" onClick={onOpenPlans} className="ts-btn ts-btn-word py-2 px-4 text-xs">
            <Lock className="w-3.5 h-3.5" />
            <span>Word (Pro)</span>
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import {
  Check,
  CheckSquare,
  ChevronLeft,
  Crown,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";
import { getDemoQuestions } from "@/lib/test-series/catalog-data";
import type { ResolvedTestSeriesAccess } from "@/lib/test-series/permissions";
import type {
  QuestionsApiResponse,
  TestSeriesClassInfo,
  TestSeriesPaperData,
  TestSeriesSubject,
} from "@/lib/test-series/types";

export interface McqBankViewProps {
  classInfo: TestSeriesClassInfo;
  subject: TestSeriesSubject;
  access?: ResolvedTestSeriesAccess;
  onOpenPaper: (paper: TestSeriesPaperData) => void;
  onOpenPlans: () => void;
  onNavigate?: (hash: string) => void;
  onBack?: () => void;
}

type McqMode = "chapter" | "multi";

export function McqBankView({
  classInfo,
  subject,
  access,
  onOpenPaper,
  onOpenPlans,
  onNavigate,
  onBack,
}: McqBankViewProps) {
  const handleBack = () => {
    if (onBack) onBack();
    else onNavigate?.(`#${subject.key}`);
  };
  const [mcqMode, setMcqMode] = useState<McqMode>("chapter");
  const [selectedChapters, setSelectedChapters] = useState<number[]>([1]);
  const [mcqCount, setMcqCount] = useState<number>(15);
  const [paperCodePrefix, setPaperCodePrefix] = useState("MCQ");
  const [generating, setGenerating] = useState(false);

  const hasProChapter = access
    ? selectedChapters.some((ch) => !access.canAccessChapter(classInfo.id, subject.key, ch, "mcq_bank"))
    : selectedChapters.some((ch) => ch > 2);

  const handleModeSwitch = (next: McqMode) => {
    setMcqMode(next);
    if (next === "chapter") {
      setSelectedChapters([selectedChapters[0] || 1]);
      setMcqCount(15);
    } else {
      setSelectedChapters([1, 2]);
      setMcqCount(30);
    }
  };

  const toggleChapter = (num: number) => {
    if (mcqMode === "chapter") {
      setSelectedChapters([num]);
      return;
    }
    setSelectedChapters((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const handleGenerateMcqPaper = async () => {
    if (hasProChapter) {
      onOpenPlans();
      return;
    }
    if (selectedChapters.length === 0) return;

    setGenerating(true);
    try {
      const targetCount = mcqMode === "chapter" ? Math.min(mcqCount, 15) : Math.min(mcqCount, 30);
      const params = new URLSearchParams({
        subjectKey: subject.key,
        chapters: selectedChapters.join(","),
        mcq: String(targetCount),
        short: "0",
        long: "0",
      });

      let payload: QuestionsApiResponse | null = null;
      try {
        const res = await fetch(`/api/test-series/questions?${params.toString()}`);
        if (res.ok) {
          payload = (await res.json()) as QuestionsApiResponse;
        }
      } catch {
        // fallback to demo questions
      }

      const fallback = getDemoQuestions(subject.key, selectedChapters, {
        mcq: targetCount,
        short: 0,
        long: 0,
      });

      const mcqs = payload?.mcqs?.length ? payload.mcqs : fallback.mcqs;
      const totalMarks = mcqs.reduce((s, q) => s + q.marks, 0) || targetCount;

      const paper: TestSeriesPaperData = {
        id: `${subject.key}-mcq-${Date.now()}`,
        title: `${subject.name} — MCQ Bank Test`,
        urduTitle: subject.urduName,
        classId: classInfo.id,
        classLabel: classInfo.shortLabel,
        subjectKey: subject.key,
        subjectName: subject.name,
        subjectUrduName: subject.urduName,
        modeLabel:
          mcqMode === "chapter"
            ? `Chapter ${selectedChapters[0]} MCQs`
            : `Multi-Chapter (${selectedChapters.join(", ")}) MCQs`,
        paperCode: `${subject.code}-${paperCodePrefix}-${selectedChapters.join("")}`,
        totalMarks,
        durationMinutes: Math.max(15, mcqs.length * 1),
        createdAt: new Date().toISOString(),
        isDemo: true,
        chaptersIncluded: selectedChapters,
        mcqs,
        shorts: [],
        longs: [],
      };

      onOpenPaper(paper);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button type="button" onClick={handleBack} className="ts-btn ts-btn-ghost mb-2 px-2 py-1 text-xs">
            <ChevronLeft className="w-4 h-4" />
            <span>Back to {subject.name}</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2" style={{ color: "var(--ts-ink)" }}>
            <CheckSquare className="w-6 h-6" style={{ color: "var(--ts-accent)" }} />
            <span>{subject.name} MCQ Bank &amp; Bubble Sheet</span>
          </h1>
          <p className="text-xs sm:text-sm" style={{ color: "var(--ts-muted)" }}>
            Generate 15-MCQ chapter-wise or 30-MCQ multi-chapter objective papers with paper codes, answer keys &amp; OMR bubble sheets.
          </p>
        </div>
        <span className="ts-badge ts-badge-accent">Objective + Answer Key + OMR</span>
      </div>

      {/* Mode Switch */}
      <div className="ts-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="ts-tabs" role="tablist" aria-label="MCQ Bank Mode">
            <button
              type="button"
              role="tab"
              aria-selected={mcqMode === "chapter"}
              onClick={() => handleModeSwitch("chapter")}
              className="ts-tab"
            >
              Chapter-wise (15 MCQs)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mcqMode === "multi"}
              onClick={() => handleModeSwitch("multi")}
              className="ts-tab"
            >
              Multi-chapter (up to 30 MCQs)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-bold" style={{ color: "var(--ts-ink-2)" }}>
              Paper Code:
            </label>
            <input
              type="text"
              value={paperCodePrefix}
              onChange={(e) => setPaperCodePrefix(e.target.value.toUpperCase().slice(0, 8))}
              className="w-24 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold"
              style={{
                background: "var(--ts-bg)",
                color: "var(--ts-ink)",
                border: "1px solid var(--ts-line)",
              }}
            />
          </div>
        </div>

        {/* Chapters */}
        <div className="ts-grid-2">
          {subject.chapters.map((ch) => {
            const checked = selectedChapters.includes(ch.number);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => toggleChapter(ch.number)}
                className="ts-card ts-card-interactive p-3 text-left flex items-center justify-between gap-3"
                style={{
                  borderColor: checked ? "var(--ts-accent)" : "var(--ts-line)",
                  background: checked ? "var(--ts-accent-soft)" : "var(--ts-card)",
                }}
              >
                <div className="min-w-0">
                  <div className="text-xs font-extrabold" style={{ color: "var(--ts-ink)" }}>
                    Ch {ch.number}: {ch.title}
                  </div>
                  <div className="ts-urdu text-xs mt-0.5" style={{ color: "var(--ts-muted)" }}>
                    {ch.urduTitle}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {ch.isFree ? (
                    <span className="ts-badge ts-badge-free">Free</span>
                  ) : (
                    <span className="ts-badge ts-badge-pro">
                      <Lock className="w-3 h-3" />
                      <span>Pro</span>
                    </span>
                  )}
                  <span
                    className="w-5 h-5 rounded-md flex items-center justify-center border"
                    style={{
                      background: checked ? "var(--ts-accent)" : "transparent",
                      borderColor: checked ? "var(--ts-accent)" : "var(--ts-line)",
                      color: "#ffffff",
                    }}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2" style={{ borderTop: "1px solid var(--ts-line)" }}>
          <div className="flex items-center gap-3">
            <label className="text-xs font-bold" style={{ color: "var(--ts-ink-2)" }}>
              MCQs Count:
            </label>
            <input
              type="number"
              min={5}
              max={mcqMode === "chapter" ? 15 : 30}
              value={mcqCount}
              onChange={(e) =>
                setMcqCount(
                  Math.max(5, Math.min(mcqMode === "chapter" ? 15 : 30, Number(e.target.value) || 15))
                )
              }
              className="w-20 px-2.5 py-1.5 rounded-lg text-xs font-bold"
              style={{
                background: "var(--ts-bg)",
                color: "var(--ts-ink)",
                border: "1px solid var(--ts-line)",
              }}
            />
            {hasProChapter && (
              <span className="text-xs font-bold flex items-center gap-1" style={{ color: "var(--ts-gold)" }}>
                <Crown className="w-3.5 h-3.5" />
                <span>Pro required for Ch 3+</span>
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={generating || selectedChapters.length === 0}
            onClick={handleGenerateMcqPaper}
            className="ts-btn ts-btn-primary"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Building MCQ Paper...</span>
              </>
            ) : hasProChapter ? (
              <>
                <Lock className="w-4 h-4" />
                <span>Unlock Pro</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Open MCQ Paper &amp; Bubble Sheet</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

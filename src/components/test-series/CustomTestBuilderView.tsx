"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  Crown,
  Layers,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";
import { getDemoQuestions } from "@/lib/test-series/catalog-data";
import type { ClientUser, TestSeriesTypeId } from "@/lib/types";
import type { ResolvedTestSeriesAccess } from "@/lib/test-series/permissions";
import type {
  QuestionsApiResponse,
  TestSeriesClassInfo,
  TestSeriesPaperData,
  TestSeriesSubject,
} from "@/lib/test-series/types";

export interface CustomTestBuilderViewProps {
  classInfo: TestSeriesClassInfo;
  subject: TestSeriesSubject;
  access?: ResolvedTestSeriesAccess;
  onOpenPaper: (paper: TestSeriesPaperData) => void;
  onOpenPlans: () => void;
  onNavigate?: (hash: string) => void;
  onBack?: () => void;
}

type BuilderMode = "single" | "multiple" | "half" | "full" | "series";

const MODE_OPTIONS: Array<{
  id: BuilderMode;
  label: string;
  desc: string;
  isPro: boolean;
}> = [
  { id: "single", label: "Single Chapter", desc: "Ch 1–2 free in demo", isPro: false },
  { id: "multiple", label: "Multiple Chapters", desc: "Combine chapters", isPro: false },
  { id: "half", label: "Half Book", desc: "First or second half", isPro: true },
  { id: "full", label: "Full Book", desc: "Complete board pattern", isPro: true },
  { id: "series", label: "Complete Series", desc: "Full chapter bundle", isPro: true },
];

export function CustomTestBuilderView({
  classInfo,
  subject,
  access,
  onOpenPaper,
  onOpenPlans,
  onNavigate,
  onBack,
}: CustomTestBuilderViewProps) {
  const handleBack = () => {
    if (onBack) onBack();
    else onNavigate?.(`#${subject.key}`);
  };
  const [mode, setMode] = useState<BuilderMode>("single");
  const [selectedChapters, setSelectedChapters] = useState<number[]>([1]);
  const [mcqCount, setMcqCount] = useState(10);
  const [shortCount, setShortCount] = useState(6);
  const [longCount, setLongCount] = useState(2);
  const [generating, setGenerating] = useState(false);

  const modeToSeriesType = (m: BuilderMode): TestSeriesTypeId =>
    m === "half" ? "half_book" : m === "full" || m === "series" ? "full_book" : "custom_builder";

  const selectedModeMeta = MODE_OPTIONS.find((m) => m.id === mode) || MODE_OPTIONS[0];
  const activeSeriesType = modeToSeriesType(mode);
  const modeLocked = access
    ? !access.canAccessSeriesType(classInfo.id, subject.key, activeSeriesType)
    : selectedModeMeta.isPro;
  const hasProChapter = access
    ? selectedChapters.some((ch) => !access.canAccessChapter(classInfo.id, subject.key, ch, activeSeriesType))
    : selectedChapters.some((ch) => ch > 2);
  const requiresPro = modeLocked || hasProChapter;

  const handleModeChange = (nextMode: BuilderMode) => {
    setMode(nextMode);
    if (nextMode === "single") {
      setSelectedChapters([selectedChapters[0] || 1]);
    } else if (nextMode === "multiple") {
      setSelectedChapters([1, 2]);
    } else if (nextMode === "half") {
      const half = Math.ceil(subject.chapters.length / 2);
      setSelectedChapters(subject.chapters.slice(0, half).map((c) => c.number));
    } else {
      setSelectedChapters(subject.chapters.map((c) => c.number));
    }
  };

  const toggleChapter = (num: number) => {
    if (mode === "single") {
      setSelectedChapters([num]);
      return;
    }
    setSelectedChapters((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const totalMarks = useMemo(
    () => mcqCount * 1 + shortCount * 2 + longCount * 5,
    [mcqCount, shortCount, longCount]
  );

  const handleGenerate = async () => {
    if (requiresPro) {
      onOpenPlans();
      return;
    }
    if (selectedChapters.length === 0) return;

    setGenerating(true);
    try {
      const params = new URLSearchParams({
        subjectKey: subject.key,
        chapters: selectedChapters.join(","),
        mcq: String(mcqCount),
        short: String(shortCount),
        long: String(longCount),
      });

      let payload: QuestionsApiResponse | null = null;
      try {
        const res = await fetch(`/api/test-series/questions?${params.toString()}`);
        if (res.ok) {
          payload = (await res.json()) as QuestionsApiResponse;
        }
      } catch {
        // fall back to local demo questions
      }

      const fallback = getDemoQuestions(subject.key, selectedChapters, {
        mcq: mcqCount,
        short: shortCount,
        long: longCount,
      });

      const mcqs = payload?.mcqs?.length ? payload.mcqs : fallback.mcqs;
      const shorts = payload?.shorts?.length ? payload.shorts : fallback.shorts;
      const longs = payload?.longs?.length ? payload.longs : fallback.longs;

      const computedMarks =
        mcqs.reduce((s, q) => s + q.marks, 0) +
        shorts.reduce((s, q) => s + q.marks, 0) +
        longs.reduce((s, q) => s + q.marks, 0);

      const paper: TestSeriesPaperData = {
        id: `${subject.key}-${Date.now()}`,
        title: `${subject.name} — ${selectedModeMeta.label}`,
        urduTitle: subject.urduName,
        classId: classInfo.id,
        classLabel: classInfo.shortLabel,
        subjectKey: subject.key,
        subjectName: subject.name,
        subjectUrduName: subject.urduName,
        modeLabel: `Ch ${selectedChapters.join(", ")}`,
        paperCode: `${subject.code}-${selectedChapters.join("")}`,
        totalMarks: computedMarks || totalMarks,
        durationMinutes: Math.max(30, Math.round((computedMarks || totalMarks) * 1.5)),
        createdAt: new Date().toISOString(),
        isDemo: true,
        chaptersIncluded: selectedChapters,
        mcqs,
        shorts,
        longs,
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
            <span>{subject.icon}</span>
            <span>Create Your Own {subject.name} Test</span>
          </h1>
          <p className="text-xs sm:text-sm" style={{ color: "var(--ts-muted)" }}>
            {classInfo.label} · Bilingual English + Urdu test paper builder (Chapters 1–2 free in demo)
          </p>
        </div>
        <span className="ts-badge ts-badge-free">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ch 1–2 Free Demo</span>
        </span>
      </div>

      {/* Mode Selector */}
      <div className="ts-card space-y-3">
        <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: "var(--ts-accent)" }}>
          1. Select Test Scope
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {MODE_OPTIONS.map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleModeChange(opt.id)}
                className="ts-card ts-card-interactive p-3 text-left space-y-1.5"
                style={{
                  borderColor: active ? "var(--ts-accent)" : "var(--ts-line)",
                  background: active ? "var(--ts-accent-soft)" : "var(--ts-card)",
                }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold" style={{ color: "var(--ts-ink)" }}>
                    {opt.label}
                  </span>
                  {opt.isPro ? (
                    <span className="ts-badge ts-badge-pro text-[10px] py-0.5 px-1.5">Pro</span>
                  ) : (
                    <span className="ts-badge ts-badge-free text-[10px] py-0.5 px-1.5">Free</span>
                  )}
                </div>
                <div className="text-[11px]" style={{ color: "var(--ts-muted)" }}>
                  {opt.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chapter Selection */}
      <div className="ts-card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5" style={{ color: "var(--ts-accent)" }}>
            <Layers className="w-3.5 h-3.5" />
            <span>2. Choose Chapters ({selectedChapters.length} selected)</span>
          </div>
          <span className="text-xs" style={{ color: "var(--ts-muted)" }}>
            Chapters 1–2 unlocked in Free Demo · 3+ require Pro
          </span>
        </div>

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
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold" style={{ color: "var(--ts-ink)" }}>
                      Ch {ch.number}: {ch.title}
                    </span>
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
      </div>

      {/* Question Counts & Generate */}
      <div className="ts-card space-y-4">
        <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: "var(--ts-accent)" }}>
          3. Question Distribution ({totalMarks} Marks)
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1" style={{ color: "var(--ts-ink-2)" }}>
              MCQs (1 mark each)
            </label>
            <input
              type="number"
              min={0}
              max={30}
              value={mcqCount}
              onChange={(e) => setMcqCount(Math.max(0, Math.min(30, Number(e.target.value) || 0)))}
              className="w-full px-3 py-2 rounded-lg text-sm font-bold"
              style={{
                background: "var(--ts-bg)",
                color: "var(--ts-ink)",
                border: "1px solid var(--ts-line)",
              }}
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1" style={{ color: "var(--ts-ink-2)" }}>
              Short Questions (2 marks each)
            </label>
            <input
              type="number"
              min={0}
              max={20}
              value={shortCount}
              onChange={(e) => setShortCount(Math.max(0, Math.min(20, Number(e.target.value) || 0)))}
              className="w-full px-3 py-2 rounded-lg text-sm font-bold"
              style={{
                background: "var(--ts-bg)",
                color: "var(--ts-ink)",
                border: "1px solid var(--ts-line)",
              }}
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1" style={{ color: "var(--ts-ink-2)" }}>
              Long Questions (5 marks each)
            </label>
            <input
              type="number"
              min={0}
              max={6}
              value={longCount}
              onChange={(e) => setLongCount(Math.max(0, Math.min(6, Number(e.target.value) || 0)))}
              className="w-full px-3 py-2 rounded-lg text-sm font-bold"
              style={{
                background: "var(--ts-bg)",
                color: "var(--ts-ink)",
                border: "1px solid var(--ts-line)",
              }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {requiresPro ? (
            <div className="text-xs font-bold flex items-center gap-1.5" style={{ color: "var(--ts-gold)" }}>
              <Crown className="w-4 h-4" />
              <span>Selected scope includes Pro chapters/mode. Unlock Pro for Rs. 1,000/class.</span>
            </div>
          ) : (
            <span className="text-xs font-semibold" style={{ color: "var(--ts-ok)" }}>
              Ready to generate live bilingual A4 paper ({totalMarks} marks)
            </span>
          )}

          <button
            type="button"
            disabled={generating || selectedChapters.length === 0}
            onClick={handleGenerate}
            className="ts-btn ts-btn-primary"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Paper...</span>
              </>
            ) : requiresPro ? (
              <>
                <Lock className="w-4 h-4" />
                <span>Unlock Pro to Generate</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate A4 Test Paper</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

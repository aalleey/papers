"use client";

import React, { useMemo, useState } from "react";
import { MotionModalBackdrop, MotionModalPanel } from "@/components/motion/MotionPrimitives";
import {
  Award,
  BookOpen,
  CheckCircle2,
  FileText,
  Layers,
  Loader2,
  Sliders,
  Sparkles,
  X,
  AlertTriangle,
} from "lucide-react";
import type { Chapter, Question, Subject } from "@/lib/types";
import {
  BoardStyle,
  BlueprintDifficultyMix,
  BlueprintSourcePref,
  PaperBlueprintSnapshot,
  resolveBoardBlueprint,
} from "@/lib/board-blueprints";

export interface BlueprintMetaPayload {
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  subjectNameUr: string;
  subjectLabel: string;
  chapterId: string;
  syllabusText: string;
  timeDuration: string;
  totalMarks: number;
  headerStyle: "style1" | "style2";
}

interface BoardBlueprintModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: Subject | null;
  className: string;
  chapters: Chapter[];
  activeChapterId?: string;
  languageMode: "Bilingual" | "English" | "Urdu";
  onGeneratedDirect: (payload: {
    questions: Question[];
    meta: BlueprintMetaPayload;
    blueprint: PaperBlueprintSnapshot;
  }) => void;
  onSelectInBank: (payload: {
    questions: Question[];
    blueprint: PaperBlueprintSnapshot;
  }) => void;
}

export function BoardBlueprintModal({
  isOpen,
  onClose,
  subject,
  className,
  chapters,
  activeChapterId,
  languageMode,
  onGeneratedDirect,
  onSelectInBank,
}: BoardBlueprintModalProps) {
  const [boardStyle, setBoardStyle] = useState<BoardStyle>("punjab");
  const [scopeMode, setScopeMode] = useState<"full" | "custom">("full");
  const [selectedChapterIds, setSelectedChapterIds] = useState<string[] | null>(null);
  const [difficultyMix, setDifficultyMix] = useState<BlueprintDifficultyMix>("balanced");
  const [sourcePref, setSourcePref] = useState<BlueprintSourcePref>("mixed");
  const [loadingMode, setLoadingMode] = useState<"direct" | "bank" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sortedChapters = useMemo(
    () => [...chapters].sort((a, b) => a.number - b.number),
    [chapters]
  );

  const effectiveChapterIds = useMemo(() => {
    if (selectedChapterIds !== null) return selectedChapterIds;
    if (activeChapterId) return [activeChapterId];
    return sortedChapters.map((c) => c.id);
  }, [selectedChapterIds, activeChapterId, sortedChapters]);

  const previewBlueprint = useMemo(
    () => resolveBoardBlueprint(subject?.name || "", boardStyle),
    [subject?.name, boardStyle]
  );

  if (!isOpen) return null;

  const handleClose = () => {
    setError(null);
    setLoadingMode(null);
    onClose();
  };

  const toggleChapter = (id: string) => {
    setSelectedChapterIds((prev) => {
      const base = prev !== null ? prev : effectiveChapterIds;
      return base.includes(id) ? base.filter((item) => item !== id) : [...base, id];
    });
  };

  const runGeneration = async (mode: "direct" | "bank") => {
    if (!subject) {
      setError("Please select a subject first.");
      return;
    }
    if (scopeMode === "custom" && effectiveChapterIds.length === 0) {
      setError("Please select at least one chapter for custom scope.");
      return;
    }

    setError(null);
    setLoadingMode(mode);

    try {
      const res = await fetch("/api/paper/blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectId: subject.id,
          boardStyle,
          chapterIds: scopeMode === "custom" ? effectiveChapterIds : undefined,
          sourcePref,
          difficultyMix,
          seed: Date.now(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to generate board blueprint paper.");
        setLoadingMode(null);
        return;
      }

      if (mode === "direct") {
        onGeneratedDirect({
          questions: data.questions || [],
          meta: data.meta,
          blueprint: data.blueprint,
        });
      } else {
        onSelectInBank({
          questions: data.questions || [],
          blueprint: data.blueprint,
        });
      }
    } catch {
      setError("Network error while generating board blueprint. Please try again.");
    } finally {
      setLoadingMode(null);
    }
  };

  return (
    <MotionModalBackdrop className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4">
      <MotionModalPanel className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold truncate">
                1-Click Official Board Blueprint Generator
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                {className ? `${className} • ` : ""}
                {subject?.name || "Select Subject"} • {languageMode}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm">
          {/* Board Pattern Toggle */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              1. Board Examination Pattern
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setBoardStyle("punjab")}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  boardStyle === "punjab"
                    ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-xs sm:text-sm">
                    BISE Punjab
                  </span>
                  {boardStyle === "punjab" && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Style 1 • Q.1 MCQs, Q.2/Q.3/Q.4 Short Groups, Q.5+ Longs
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBoardStyle("fbise")}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  boardStyle === "fbise"
                    ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-xs sm:text-sm">
                    Federal Board (FBISE)
                  </span>
                  {boardStyle === "fbise" && (
                    <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                  )}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Style 2 • Section A/B/C SLO Pattern with Marks &amp; Choice
                </p>
              </button>
            </div>
          </div>

          {/* Live Blueprint Preview Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs sm:text-sm">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>{previewBlueprint.name}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-bold">
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {previewBlueprint.totalMarks} Marks
                </span>
                <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                  {previewBlueprint.timeDuration}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-700">
              <div className="bg-white rounded-lg border border-slate-200/80 px-2.5 py-2">
                <span className="font-bold text-slate-900">Q.1 (Objective): </span>
                {previewBlueprint.mcq.count} MCQs × {previewBlueprint.mcq.marksPerQuestion} ={" "}
                <strong>
                  {previewBlueprint.mcq.count * previewBlueprint.mcq.marksPerQuestion} Marks
                </strong>
              </div>

              {previewBlueprint.shortGroups.map((g) => (
                <div
                  key={g.questionNumber}
                  className="bg-white rounded-lg border border-slate-200/80 px-2.5 py-2"
                >
                  <span className="font-bold text-slate-900">Q.{g.questionNumber} (Short): </span>
                  Attempt {g.attemptCount} of {g.totalQuestions} × {g.marksPerQuestion} ={" "}
                  <strong>{g.attemptCount * g.marksPerQuestion} Marks</strong>
                </div>
              ))}

              <div className="bg-white rounded-lg border border-slate-200/80 px-2.5 py-2 sm:col-span-2">
                <span className="font-bold text-slate-900">
                  Q.{previewBlueprint.longSection.startQuestionNumber}–Q.
                  {previewBlueprint.longSection.startQuestionNumber +
                    previewBlueprint.longSection.totalQuestions -
                    1}{" "}
                  (Long):{" "}
                </span>
                Attempt {previewBlueprint.longSection.attemptCount} of{" "}
                {previewBlueprint.longSection.totalQuestions} ×{" "}
                {previewBlueprint.longSection.marksPerQuestion} ={" "}
                <strong>
                  {previewBlueprint.longSection.attemptCount *
                    previewBlueprint.longSection.marksPerQuestion}{" "}
                  Marks
                </strong>
              </div>
            </div>
          </div>

          {/* Syllabus Scope */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" />
                2. Syllabus Scope ({sortedChapters.length} Chapters)
              </label>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setScopeMode("full")}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    scopeMode === "full"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Full Syllabus
                </button>
                <button
                  type="button"
                  onClick={() => setScopeMode("custom")}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    scopeMode === "custom"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Custom Chapters
                </button>
              </div>
            </div>

            {scopeMode === "custom" && (
              <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-slate-50/50">
                {sortedChapters.map((ch) => {
                  const checked = effectiveChapterIds.includes(ch.id);
                  return (
                    <label
                      key={ch.id}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] cursor-pointer transition-colors ${
                        checked
                          ? "bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleChapter(ch.id)}
                        className="rounded text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5"
                      />
                      <span className="truncate">
                        Unit {ch.number}: {ch.title}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Difficulty & Source */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5" />
                3. Difficulty Balance
              </label>
              <select
                value={difficultyMix}
                onChange={(e) => setDifficultyMix(e.target.value as BlueprintDifficultyMix)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              >
                <option value="balanced">Board Balanced (30% Easy / 50% Med / 20% Hard)</option>
                <option value="easy">Easy Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="hard">Hard / Conceptual Priority</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" />
                4. Source Priority
              </label>
              <select
                value={sourcePref}
                onChange={(e) => setSourcePref(e.target.value as BlueprintSourcePref)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              >
                <option value="mixed">Mixed (All Sources)</option>
                <option value="past_paper">Past Papers Priority</option>
                <option value="exercise">Textbook Exercise Priority</option>
                <option value="extra">Additional / SLO Priority</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => runGeneration("bank")}
            disabled={loadingMode !== null || !subject}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold transition-colors inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            {loadingMode === "bank" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sliders className="w-3.5 h-3.5 text-slate-600" />
            )}
            <span>Pick in Question Bank</span>
          </button>

          <button
            type="button"
            onClick={() => runGeneration("direct")}
            disabled={loadingMode !== null || !subject}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-extrabold shadow-sm transition-all inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            {loadingMode === "direct" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>Generate Board Paper (1-Click)</span>
          </button>
        </div>
      </MotionModalPanel>
    </MotionModalBackdrop>
  );
}

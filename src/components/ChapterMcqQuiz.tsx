"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  HelpCircle,
  Languages,
  Loader2,
  RotateCcw,
  Share2,
  Shuffle,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { MathRenderer } from "@/components/MathRenderer";
import type { NotesChapterSummary } from "@/lib/notes";
import type { ClientUser, Question } from "@/lib/types";

type LanguageMode = "Bilingual" | "English" | "Urdu";
type QuizLengthOption = 10 | 20 | "all";

export interface ChapterMcqQuizProps {
  chapter: NotesChapterSummary;
  questions: Question[];
  backToNotesUrl: string;
  generatorUrl?: string;
  quizUrl?: string;
  client?: ClientUser | null;
  isAdmin?: boolean;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getShortClassLabel(className: string): string {
  const trimmed = className.trim();
  const match = trimmed.match(/^(\d+(?:st|nd|rd|th))/i);
  if (match) return match[1];
  return trimmed.replace(/\s*\(.*\)$/, "").trim() || trimmed;
}

function getGradeBadge(percentage: number): {
  grade: string;
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
} {
  if (percentage >= 90) {
    return {
      grade: "A+",
      label: "Outstanding",
      bgClass: "bg-emerald-100",
      textClass: "text-emerald-900",
      borderClass: "border-emerald-300",
    };
  }
  if (percentage >= 80) {
    return {
      grade: "A",
      label: "Excellent",
      bgClass: "bg-teal-100",
      textClass: "text-teal-900",
      borderClass: "border-teal-300",
    };
  }
  if (percentage >= 70) {
    return {
      grade: "B",
      label: "Good Job",
      bgClass: "bg-sky-100",
      textClass: "text-sky-900",
      borderClass: "border-sky-300",
    };
  }
  if (percentage >= 60) {
    return {
      grade: "C",
      label: "Fair Effort",
      bgClass: "bg-amber-100",
      textClass: "text-amber-900",
      borderClass: "border-amber-300",
    };
  }
  return {
    grade: "Practice",
    label: "Keep Practicing",
    bgClass: "bg-rose-100",
    textClass: "text-rose-900",
    borderClass: "border-rose-300",
  };
}

function getQuestionTranslations(question: Question) {
  const en = question.translations?.find((t) => t.language === "en");
  const ur = question.translations?.find((t) => t.language === "ur");
  return { en, ur };
}

export function ChapterMcqQuiz({
  chapter,
  questions,
  backToNotesUrl,
  generatorUrl = "/select-questions",
  quizUrl,
  client = null,
  isAdmin = false,
}: ChapterMcqQuizProps) {
  const validMcqs = useMemo(
    () => questions.filter((q) => q.type === "mcq"),
    [questions]
  );

  const defaultLength: QuizLengthOption = useMemo(() => {
    if (validMcqs.length > 20) return 20;
    if (validMcqs.length > 10) return 10;
    return "all";
  }, [validMcqs.length]);

  const [languageMode, setLanguageMode] = useState<LanguageMode>("Bilingual");
  const [quizLength, setQuizLength] = useState<QuizLengthOption>(defaultLength);
  const [shuffleEnabled, setShuffleEnabled] = useState<boolean>(false);
  const [attemptSeed, setAttemptSeed] = useState<number>(0);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [showReview, setShowReview] = useState<boolean>(false);

  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [downloadingPng, setDownloadingPng] = useState<boolean>(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const resultCardRef = useRef<HTMLDivElement | null>(null);

  const activeQuestions = useMemo(() => {
    const pool = shuffleEnabled ? shuffleArray(validMcqs) : validMcqs;
    if (quizLength === "all") return pool;
    return pool.slice(0, Math.min(quizLength, pool.length));
    // attemptSeed intentionally re-triggers shuffle on retry
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [validMcqs, shuffleEnabled, quizLength, attemptSeed]);

  // Live count-up timer while quiz is active
  useEffect(() => {
    if (validMcqs.length === 0 || isCompleted) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [validMcqs.length, isCompleted]);

  const resetQuiz = useCallback(
    (nextLength?: QuizLengthOption, nextShuffle?: boolean) => {
      if (nextLength !== undefined) setQuizLength(nextLength);
      if (nextShuffle !== undefined) setShuffleEnabled(nextShuffle);
      setCurrentIndex(0);
      setSelectedAnswers({});
      setIsCompleted(false);
      setElapsedSeconds(0);
      setShowReview(false);
      setCopiedShare(false);
      setDownloadError(null);
      setAttemptSeed((s) => s + 1);
    },
    []
  );

  const totalCount = activeQuestions.length;
  const currentQuestion = activeQuestions[currentIndex] || null;

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    let wrong = 0;

    for (const q of activeQuestions) {
      const chosen = selectedAnswers[q.id];
      if (chosen !== undefined) {
        answered++;
        if (q.correct_option && chosen === q.correct_option) {
          correct++;
        } else if (q.correct_option) {
          wrong++;
        }
      }
    }

    const percentage = totalCount > 0 ? Math.round((correct / totalCount) * 100) : 0;
    return { answered, correct, wrong, percentage };
  }, [activeQuestions, selectedAnswers, totalCount]);

  const handleSelectOption = (questionId: string, optionNumber: number) => {
    if (isCompleted) return;
    if (selectedAnswers[questionId] !== undefined) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionNumber,
    }));
  };

  const handleFinishQuiz = () => {
    setIsCompleted(true);
  };

  const shortClass = getShortClassLabel(chapter.className);
  const shareHeadline = `I scored ${stats.correct}/${totalCount} (${stats.percentage}%) in ${shortClass} ${chapter.subjectName} Ch ${chapter.number} on PaperWala.world`;
  const shareUrl =
    quizUrl ||
    `https://www.paperwala.world/notes/${chapter.classSlug}/${chapter.subjectSlug}/${chapter.slug}/quiz`;
  const fullShareText = `${shareHeadline} in ${formatDuration(elapsedSeconds)}! Practice Unit ${chapter.number} (${chapter.title}) MCQs here: ${shareUrl}`;

  const handleCopyShareText = async () => {
    try {
      await navigator.clipboard.writeText(fullShareText);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      setCopiedShare(false);
    }
  };

  const handleWhatsAppShare = () => {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(fullShareText)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handleDownloadPng = async () => {
    if (!resultCardRef.current || downloadingPng) return;
    setDownloadingPng(true);
    setDownloadError(null);
    try {
      const dataUrl = await toPng(resultCardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.download = `paperwala-${chapter.classSlug}-${chapter.subjectSlug}-ch${chapter.number}-score.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setDownloadError("Could not generate PNG image. Please try Copy Share Text instead.");
    } finally {
      setDownloadingPng(false);
    }
  };

  if (validMcqs.length === 0) {
    return (
      <div className="space-y-6">
        <section className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-10 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto">
            <HelpCircle className="w-7 h-7 text-amber-600" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            No MCQs Available Yet for Unit {chapter.number}
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            We are currently adding interactive multiple-choice questions for{" "}
            <strong>
              {chapter.className} {chapter.subjectName} — Unit {chapter.number}: {chapter.title}
            </strong>
            . You can still study the solved short &amp; long questions or generate a printable test.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={backToNotesUrl}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-xs transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Chapter Notes</span>
            </Link>
            <Link
              href={generatorUrl}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-sm transition-colors"
            >
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>Open Paper Maker</span>
            </Link>
          </div>
        </section>

        <AdSlot slotKey="banner" client={client} isAdmin={isAdmin} />
      </div>
    );
  }

  const gradeBadge = getGradeBadge(stats.percentage);
  const progressPercent =
    totalCount > 0 ? Math.round((stats.answered / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Top Controls Bar */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Language Toggle */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <Languages className="w-3.5 h-3.5 text-emerald-600" />
              <span>Language</span>
            </span>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/80">
              {(["Bilingual", "English", "Urdu"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLanguageMode(mode)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    languageMode === mode
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Quiz Length + Shuffle + Retry */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200/80">
              {([10, 20, "all"] as const).map((len) => {
                if (len !== "all" && validMcqs.length <= len) return null;
                const label = len === "all" ? `All (${validMcqs.length})` : `${len} MCQs`;
                return (
                  <button
                    key={String(len)}
                    type="button"
                    onClick={() => resetQuiz(len, undefined)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      quizLength === len
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => resetQuiz(undefined, !shuffleEnabled)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                shuffleEnabled
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
              title="Toggle question shuffle"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>{shuffleEnabled ? "Shuffled" : "Shuffle"}</span>
            </button>

            <button
              type="button"
              onClick={() => resetQuiz()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        </div>

        {/* Live Stats + Progress Bar */}
        <div className="pt-2 border-t border-slate-100 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                <span>{formatDuration(elapsedSeconds)}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  Score: {stats.correct}/{stats.answered}
                </span>
              </span>
              {stats.wrong > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200/80">
                  <XCircle className="w-3.5 h-3.5 text-rose-600" />
                  <span>Wrong: {stats.wrong}</span>
                </span>
              )}
            </div>
            <span className="text-slate-500">
              Answered {stats.answered} of {totalCount} ({progressPercent}%)
            </span>
          </div>

          <div
            className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main Quiz View OR Completion Result Card */}
      {!isCompleted && currentQuestion ? (
        <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-6">
          {/* Question Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-emerald-600 text-white">
                Question {currentIndex + 1} / {totalCount}
              </span>
              {currentQuestion.source_ref && (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                  {currentQuestion.source_ref}
                </span>
              )}
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 capitalize">
                {currentQuestion.source === "past_paper"
                  ? "Past Paper"
                  : currentQuestion.source}
              </span>
            </div>

            {stats.answered > 0 && (
              <button
                type="button"
                onClick={handleFinishQuiz}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold transition-colors cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>Finish &amp; See Result</span>
              </button>
            )}
          </div>

          {/* Question Prompt */}
          {(() => {
            const { en, ur } = getQuestionTranslations(currentQuestion);
            const showEn = languageMode === "Bilingual" || languageMode === "English";
            const showUr =
              (languageMode === "Bilingual" || languageMode === "Urdu") && Boolean(ur?.text);

            const enOptions = Array.isArray(en?.options) ? en.options : [];
            const urOptions = Array.isArray(ur?.options) ? ur.options : [];
            const optionCount = Math.max(enOptions.length, urOptions.length, 4);

            const chosenOption = selectedAnswers[currentQuestion.id];
            const isAnswered = chosenOption !== undefined;
            const correctOption = currentQuestion.correct_option;
            const isUserCorrect =
              isAnswered && correctOption !== null && chosenOption === correctOption;

            return (
              <>
                <div className="space-y-3">
                  {showEn && en?.text && (
                    <div className="text-base sm:text-lg font-extrabold text-slate-900 leading-relaxed">
                      <MathRenderer content={en.text} />
                    </div>
                  )}

                  {showUr && ur?.text && (
                    <div
                      dir="rtl"
                      lang="ur"
                      className="font-urdu text-right text-lg sm:text-xl font-bold text-slate-800 leading-loose bg-slate-50/80 border border-slate-200/70 rounded-2xl px-4 py-2.5"
                      style={{
                        fontFamily: "var(--font-urdu), 'Noto Nastaliq Urdu', serif",
                      }}
                    >
                      <MathRenderer content={ur.text} />
                    </div>
                  )}

                  {!showEn && !showUr && en?.text && (
                    <div className="text-base sm:text-lg font-extrabold text-slate-900 leading-relaxed">
                      <MathRenderer content={en.text} />
                    </div>
                  )}
                </div>

                {/* Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Array.from({ length: optionCount }).map((_, idx) => {
                    const optNum = idx + 1;
                    const letter = OPTION_LETTERS[idx] || String.fromCharCode(65 + idx);
                    const optEn = enOptions[idx] || "";
                    const optUr = urOptions[idx] || "";
                    if (!optEn && !optUr) return null;

                    const isSelected = chosenOption === optNum;
                    const isCorrectChoice = correctOption === optNum;

                    let cardStyle =
                      "bg-white border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-slate-900";
                    let badgeStyle = "bg-slate-100 text-slate-700 border-slate-200";

                    if (isAnswered) {
                      if (isCorrectChoice) {
                        cardStyle =
                          "bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-200";
                        badgeStyle = "bg-emerald-600 text-white border-emerald-600";
                      } else if (isSelected && !isCorrectChoice) {
                        cardStyle =
                          "bg-rose-50 border-rose-400 text-rose-950 ring-2 ring-rose-200";
                        badgeStyle = "bg-rose-600 text-white border-rose-600";
                      } else {
                        cardStyle = "bg-slate-50/60 border-slate-200/80 text-slate-500 opacity-75";
                        badgeStyle = "bg-slate-100 text-slate-500 border-slate-200";
                      }
                    }

                    return (
                      <button
                        key={optNum}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(currentQuestion.id, optNum)}
                        className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3 ${cardStyle} ${
                          isAnswered ? "cursor-default" : "cursor-pointer"
                        }`}
                      >
                        <span
                          className={`shrink-0 w-8 h-8 rounded-xl border font-black text-xs flex items-center justify-center mt-0.5 ${badgeStyle}`}
                        >
                          {letter}
                        </span>
                        <div className="flex-1 min-w-0 space-y-1">
                          {(showEn || (!optUr && optEn)) && optEn && (
                            <div className="text-sm sm:text-base font-bold leading-snug break-words">
                              <MathRenderer content={optEn} />
                            </div>
                          )}
                          {showUr && optUr && (
                            <div
                              dir="rtl"
                              lang="ur"
                              className="font-urdu text-right text-base sm:text-lg leading-loose"
                              style={{
                                fontFamily: "var(--font-urdu), 'Noto Nastaliq Urdu', serif",
                              }}
                            >
                              <MathRenderer content={optUr} />
                            </div>
                          )}
                        </div>
                        {isAnswered && isCorrectChoice && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-1" />
                        )}
                        {isAnswered && isSelected && !isCorrectChoice && (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-1" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Instant Answer Feedback */}
                {isAnswered && (
                  <div
                    className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                      isUserCorrect
                        ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                        : "bg-rose-50 border-rose-200 text-rose-900"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 text-sm font-bold">
                      {isUserCorrect ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                          <span>Correct! Great job.</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                          <span>
                            Incorrect.{" "}
                            {correctOption
                              ? `Correct answer is (${
                                  OPTION_LETTERS[correctOption - 1] || correctOption
                                })${
                                  enOptions[correctOption - 1]
                                    ? `: ${enOptions[correctOption - 1]}`
                                    : ""
                                }.`
                              : "Answer recorded."}
                          </span>
                        </>
                      )}
                    </div>

                    {currentIndex < totalCount - 1 ? (
                      <button
                        type="button"
                        onClick={() => setCurrentIndex((idx) => Math.min(totalCount - 1, idx + 1))}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold transition-colors cursor-pointer"
                      >
                        <span>Next Question</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleFinishQuiz}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition-colors cursor-pointer"
                      >
                        <Trophy className="w-3.5 h-3.5" />
                        <span>View Result Card</span>
                      </button>
                    )}
                  </div>
                )}
              </>
            );
          })()}

          {/* Previous / Next Navigation */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((idx) => Math.max(0, idx - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {currentIndex < totalCount - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((idx) => Math.min(totalCount - 1, idx + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishQuiz}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs sm:text-sm font-extrabold shadow-xs transition-all cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                <span>Finish Quiz</span>
              </button>
            )}
          </div>

          {/* Question Navigator Grid */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Jump to Question
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeQuestions.map((q, idx) => {
                const ans = selectedAnswers[q.id];
                const isCurrent = idx === currentIndex;
                const isRight = ans !== undefined && q.correct_option === ans;
                const isWrong = ans !== undefined && q.correct_option !== ans;

                let pillClass = "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200";
                if (isRight) {
                  pillClass = "bg-emerald-100 text-emerald-800 border-emerald-300";
                } else if (isWrong) {
                  pillClass = "bg-rose-100 text-rose-800 border-rose-300";
                }
                if (isCurrent) {
                  pillClass += " ring-2 ring-slate-900 font-black";
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`w-8 h-8 rounded-lg border text-xs font-bold transition-all cursor-pointer ${pillClass}`}
                    aria-label={`Go to question ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        /* Completion Screen with Shareable Result Card */
        <section className="space-y-6">
          {/* Capture-ready Shareable Result Card */}
          <div
            ref={resultCardRef}
            className="bg-white rounded-3xl border-2 border-emerald-200 p-6 sm:p-10 shadow-sm space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>PaperWala.world &bull; MCQ Quiz Result</span>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border text-xs font-black ${gradeBadge.bgClass} ${gradeBadge.textClass} ${gradeBadge.borderClass}`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>
                  Grade {gradeBadge.grade} &bull; {gradeBadge.label}
                </span>
              </span>
            </div>

            <div className="text-center space-y-3 py-2">
              <div className="w-16 h-16 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-sm">
                <Trophy className="w-8 h-8" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {shareHeadline}
              </h2>
              <p className="text-sm font-semibold text-slate-600">
                Unit {chapter.number}: {chapter.title} ({chapter.className} {chapter.subjectName})
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center">
                <div className="text-xs font-bold text-emerald-700 uppercase">Score</div>
                <div className="text-2xl font-black text-emerald-900 mt-1">
                  {stats.correct}/{totalCount}
                </div>
              </div>
              <div className="rounded-2xl bg-teal-50 border border-teal-200 p-4 text-center">
                <div className="text-xs font-bold text-teal-700 uppercase">Accuracy</div>
                <div className="text-2xl font-black text-teal-900 mt-1">{stats.percentage}%</div>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center">
                <div className="text-xs font-bold text-slate-600 uppercase">Time Taken</div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {formatDuration(elapsedSeconds)}
                </div>
              </div>
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-center">
                <div className="text-xs font-bold text-rose-700 uppercase">Mistakes</div>
                <div className="text-2xl font-black text-rose-900 mt-1">{stats.wrong}</div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Free Punjab &amp; Federal Board MCQ Practice</span>
              <span className="font-black text-emerald-700">www.paperwala.world</span>
            </div>
          </div>

          {/* Share & Action Buttons */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold shadow-xs transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share on WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleCopyShareText}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
              >
                {copiedShare ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Share Text</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={downloadingPng}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-60 text-slate-800 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
              >
                {downloadingPng ? (
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                ) : (
                  <Download className="w-4 h-4 text-emerald-600" />
                )}
                <span>Download Result Card PNG</span>
              </button>

              <button
                type="button"
                onClick={() => resetQuiz()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-300 hover:bg-amber-100 text-amber-900 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry Quiz</span>
              </button>
            </div>

            {downloadError && (
              <p className="text-xs font-semibold text-rose-600">{downloadError}</p>
            )}

            {/* Navigation CTAs */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={backToNotesUrl}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-extrabold transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-emerald-600" />
                  <span>Back to Chapter Notes</span>
                </Link>
                <Link
                  href={generatorUrl}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs sm:text-sm font-extrabold shadow-xs transition-all"
                >
                  <FileText className="w-4 h-4" />
                  <span>Create Printable Test</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setShowReview((prev) => !prev)}
                className="text-xs sm:text-sm font-extrabold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
              >
                {showReview ? "Hide Answer Review" : "Review All Answers"}
              </button>
            </div>
          </div>

          {/* Optional Answer Review List */}
          {showReview && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
              <h3 className="text-base sm:text-lg font-black text-slate-900">
                Answer Review ({stats.correct}/{totalCount} Correct)
              </h3>
              <div className="space-y-3">
                {activeQuestions.map((q, idx) => {
                  const { en, ur } = getQuestionTranslations(q);
                  const chosen = selectedAnswers[q.id];
                  const correct = q.correct_option;
                  const enOptions = Array.isArray(en?.options) ? en.options : [];
                  const isCorrect = chosen !== undefined && correct === chosen;
                  const isSkipped = chosen === undefined;

                  return (
                    <div
                      key={q.id}
                      className={`rounded-2xl border p-4 space-y-2 ${
                        isCorrect
                          ? "bg-emerald-50/50 border-emerald-200"
                          : isSkipped
                          ? "bg-slate-50 border-slate-200"
                          : "bg-rose-50/50 border-rose-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-extrabold text-slate-900">
                          <span className="text-slate-500 mr-1.5">Q{idx + 1}.</span>
                          {en?.text ? <MathRenderer content={en.text} /> : null}
                        </div>
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-black ${
                            isCorrect
                              ? "bg-emerald-100 text-emerald-800"
                              : isSkipped
                              ? "bg-slate-200 text-slate-700"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {isCorrect ? "Correct" : isSkipped ? "Skipped" : "Wrong"}
                        </span>
                      </div>

                      {ur?.text && languageMode !== "English" && (
                        <div
                          dir="rtl"
                          lang="ur"
                          className="font-urdu text-right text-base text-slate-700 leading-loose"
                          style={{
                            fontFamily: "var(--font-urdu), 'Noto Nastaliq Urdu', serif",
                          }}
                        >
                          <MathRenderer content={ur.text} />
                        </div>
                      )}

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold pt-1">
                        {chosen !== undefined && (
                          <span className={isCorrect ? "text-emerald-700" : "text-rose-700"}>
                            Your Answer: ({OPTION_LETTERS[chosen - 1] || chosen}){" "}
                            {enOptions[chosen - 1] ? (
                              <MathRenderer content={enOptions[chosen - 1]} />
                            ) : null}
                          </span>
                        )}
                        {correct && (
                          <span className="text-emerald-800">
                            Correct Answer: ({OPTION_LETTERS[correct - 1] || correct}){" "}
                            {enOptions[correct - 1] ? (
                              <MathRenderer content={enOptions[correct - 1]} />
                            ) : null}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Monetization Banner below the quiz */}
      <AdSlot slotKey="banner" client={client} isAdmin={isAdmin} />
    </div>
  );
}

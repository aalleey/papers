"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileCheck2,
  GraduationCap,
  Loader2,
  Lock,
  Send,
  Timer,
  UserCheck,
  XCircle,
} from "lucide-react";
import { MathRenderer } from "@/components/MathRenderer";
import type {
  GradedQuestionReview,
  OnlineTestAttemptRecord,
  PublicOnlineTestMcq,
  PublicOnlineTestRecord,
} from "@/lib/online-tests";

type Stage = "loading" | "error" | "closed" | "lobby" | "exam" | "result";

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function StudentOnlineTestPage() {
  const params = useParams<{ code: string }>();
  const shareCode = (params?.code || "").toString().trim();

  const [stage, setStage] = useState<Stage>("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [closedMeta, setClosedMeta] = useState<{ title?: string; institution?: string }>({});
  const [test, setTest] = useState<PublicOnlineTestRecord | null>(null);

  // Lobby form
  const [studentName, setStudentName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [section, setSection] = useState("");
  const [lobbyError, setLobbyError] = useState<string | null>(null);

  // Exam state
  const [examQuestions, setExamQuestions] = useState<PublicOnlineTestMcq[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);

  // Result state
  const [attempt, setAttempt] = useState<OnlineTestAttemptRecord | null>(null);
  const [review, setReview] = useState<GradedQuestionReview[] | null>(null);
  const [showInstantResult, setShowInstantResult] = useState(true);

  const submittedRef = useRef(false);

  useEffect(() => {
    if (!shareCode) return;
    let cancelled = false;

    fetch(`/api/online-tests/${encodeURIComponent(shareCode)}`)
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (res.status === 403 && data.closed) {
          setClosedMeta({ title: data.title, institution: data.institution });
          setStage("closed");
          return;
        }
        if (!res.ok || !data.test) {
          setErrorMsg(data.error || "Online test not found.");
          setStage("error");
          return;
        }
        setTest(data.test);
        setStage("lobby");
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg("Unable to load test. Please check your internet connection.");
          setStage("error");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [shareCode]);

  const handleSubmitTest = useCallback(
    async (autoSubmitted = false) => {
      if (!test || submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      setShowConfirmSubmit(false);

      try {
        const res = await fetch(`/api/online-tests/${encodeURIComponent(test.shareCode)}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentName: studentName.trim(),
            rollNo: rollNo.trim(),
            section: section.trim(),
            answers,
            timeTakenSeconds: elapsedSeconds,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          submittedRef.current = false;
          setSubmitting(false);
          setErrorMsg(data.error || "Failed to submit test.");
          if (!autoSubmitted) alert(data.error || "Failed to submit test.");
          return;
        }
        setAttempt(data.attempt);
        setReview(data.review || null);
        setShowInstantResult(Boolean(data.showInstantResult));
        setStage("result");
      } catch {
        submittedRef.current = false;
        setSubmitting(false);
        if (!autoSubmitted) alert("Network error while submitting. Please try again.");
      } finally {
        setSubmitting(false);
      }
    },
    [test, studentName, rollNo, section, answers, elapsedSeconds]
  );

  // Timer tick during exam
  useEffect(() => {
    if (stage !== "exam") return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitTest(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [stage, handleSubmitTest]);

  const handleStartExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!test) return;
    if (!studentName.trim()) {
      setLobbyError("Please enter your full name.");
      return;
    }
    if (test.requireRollNo && !rollNo.trim()) {
      setLobbyError("Please enter your Roll Number.");
      return;
    }
    setLobbyError(null);
    submittedRef.current = false;

    const list = [...test.questions];
    if (test.shuffleQuestions) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    setExamQuestions(list);
    setCurrentIndex(0);
    setAnswers({});
    setElapsedSeconds(0);
    setSecondsLeft(test.timeLimitMinutes > 0 ? test.timeLimitMinutes * 60 : null);
    setStage("exam");
  };

  const answeredCount = useMemo(
    () => examQuestions.filter((q) => answers[q.id] !== undefined).length,
    [examQuestions, answers]
  );

  const currentQuestion = examQuestions[currentIndex] || null;

  if (stage === "loading") {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-600 gap-3">
        <Loader2 className="w-9 h-9 animate-spin text-emerald-600" />
        <p className="text-sm font-semibold">Loading online test...</p>
      </div>
    );
  }

  if (stage === "error") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-black text-slate-900">Test Unavailable</h1>
          <p className="text-sm text-slate-600">{errorMsg}</p>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
          >
            Go to PaperWala Home
          </Link>
        </div>
      </div>
    );
  }

  if (stage === "closed") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-black text-slate-900">Test Closed</h1>
          {closedMeta.title && (
            <p className="text-xs font-bold text-slate-700">
              {closedMeta.institution ? `${closedMeta.institution} • ` : ""}
              {closedMeta.title}
            </p>
          )}
          <p className="text-sm text-slate-600">
            This online test has been closed by the teacher and is no longer accepting submissions.
          </p>
        </div>
      </div>
    );
  }

  if (stage === "lobby" && test) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-indigo-50/40 py-8 px-4 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold">
                <GraduationCap className="w-3.5 h-3.5" />
                Student Mode • Online MCQ Test
              </span>
              <span className="font-mono text-[11px] font-bold text-slate-300">{test.shareCode}</span>
            </div>
            {test.institution && (
              <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider pt-1">
                {test.institution}
              </p>
            )}
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">{test.title}</h1>
            <p className="text-xs text-slate-300">
              {test.subject}
              {test.className ? ` • Class ${test.className}` : ""}
              {test.syllabus ? ` • ${test.syllabus}` : ""}
            </p>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                <div className="text-lg font-black text-slate-900">{test.questions.length}</div>
                <div className="text-[11px] font-semibold text-slate-500">MCQs</div>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                <div className="text-lg font-black text-slate-900">{test.totalMarks}</div>
                <div className="text-[11px] font-semibold text-slate-500">Total Marks</div>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                <div className="text-lg font-black text-slate-900">
                  {test.timeLimitMinutes > 0 ? `${test.timeLimitMinutes}m` : "Untimed"}
                </div>
                <div className="text-[11px] font-semibold text-slate-500">Time Limit</div>
              </div>
            </div>

            <form onSubmit={handleStartExam} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Student Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Roll Number {test.requireRollNo && <span className="text-rose-500">*</span>}
                  </label>
                  <input
                    type="text"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    placeholder="e.g. 1042"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    required={test.requireRollNo}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Section / Batch (Optional)</label>
                  <input
                    type="text"
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    placeholder="e.g. Science-A"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
              </div>

              {lobbyError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 font-semibold">
                  {lobbyError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                <span>Start Online Test</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (stage === "exam" && test && currentQuestion) {
    const isUrgent = secondsLeft !== null && secondsLeft <= 60;
    const lang = test.languageMode;

    return (
      <div className="min-h-screen bg-slate-50 pb-16">
        {/* Sticky Exam Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
          <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-900 truncate">{test.title}</div>
              <div className="text-[11px] text-slate-500 truncate">
                {studentName} {rollNo ? `(${rollNo})` : ""} • Answered {answeredCount}/{examQuestions.length}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {secondsLeft !== null && (
                <div
                  className={`px-3 py-1.5 rounded-xl font-mono font-black text-xs flex items-center gap-1.5 border ${
                    isUrgent
                      ? "bg-rose-50 text-rose-700 border-rose-300 animate-pulse"
                      : "bg-slate-100 text-slate-800 border-slate-200"
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>{formatClock(secondsLeft)}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  if (answeredCount < examQuestions.length) {
                    setShowConfirmSubmit(true);
                  } else {
                    handleSubmitTest(false);
                  }
                }}
                disabled={submitting}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>Submit Test</span>
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-6 space-y-5">
          {/* Question Palette */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex flex-wrap gap-1.5">
            {examQuestions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = answers[q.id] !== undefined;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isCurrent
                      ? "bg-slate-900 text-white ring-2 ring-slate-900/20"
                      : isAnswered
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Question Card */}
          <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 space-y-5"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 border-b border-slate-100 pb-3">
              <span>
                Question {currentIndex + 1} of {examQuestions.length}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {currentQuestion.marks} {currentQuestion.marks === 1 ? "Mark" : "Marks"}
              </span>
            </div>

            <div className="space-y-2.5">
              {lang !== "Urdu" && currentQuestion.textEn && (
                <div className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                  <MathRenderer content={currentQuestion.textEn} />
                </div>
              )}
              {lang !== "English" && currentQuestion.textUr && (
                <div
                  className="font-urdu text-base sm:text-lg text-slate-800 text-right leading-loose"
                  dir="rtl"
                >
                  <MathRenderer content={currentQuestion.textUr} />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[0, 1, 2, 3].map((optIdx) => {
                const optionValue = optIdx + 1;
                const letter = String.fromCharCode(65 + optIdx);
                const selected = answers[currentQuestion.id] === optionValue;
                const optEn = currentQuestion.optionsEn[optIdx] || "";
                const optUr = currentQuestion.optionsUr[optIdx] || "";

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({
                        ...prev,
                        [currentQuestion.id]: optionValue,
                      }))
                    }
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      selected
                        ? "border-emerald-600 bg-emerald-50/80 ring-2 ring-emerald-500/20"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                          selected
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        {letter}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        {lang !== "Urdu" && (
                          <div className="text-sm font-semibold text-slate-900 break-words">
                            <MathRenderer content={optEn} />
                          </div>
                        )}
                        {lang !== "English" && optUr && optUr.trim() !== optEn.trim() && (
                          <div className="font-urdu text-sm text-slate-800 text-right leading-relaxed" dir="rtl">
                            <MathRenderer content={optUr} />
                          </div>
                        )}
                        {lang === "Urdu" && optUr && optUr.trim() === optEn.trim() && (
                          <div className="font-urdu text-sm text-slate-800 text-right leading-relaxed" dir="rtl">
                            <MathRenderer content={optUr} />
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {currentIndex < examQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(examQuestions.length - 1, i + 1))}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (answeredCount < examQuestions.length) {
                      setShowConfirmSubmit(true);
                    } else {
                      handleSubmitTest(false);
                    }
                  }}
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>Finish &amp; Submit</span>
                </button>
              )}
            </div>
          </motion.div>
          </AnimatePresence>
        </main>

        {/* Confirm Incomplete Submit Modal */}
        {showConfirmSubmit && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-200">
              <h3 className="text-base font-black text-slate-900">Submit Incomplete Test?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                You have answered <strong>{answeredCount}</strong> of{" "}
                <strong>{examQuestions.length}</strong> questions. Unanswered questions will receive 0 marks.
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmSubmit(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Keep Reviewing
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmitTest(false)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                >
                  Submit Anyway
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (stage === "result" && test && attempt) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Score Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden"
          >
            <div
              className={`p-6 text-white ${
                attempt.passed
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600"
                  : "bg-gradient-to-r from-amber-600 to-rose-600"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-black">
                  <Award className="w-4 h-4" />
                  {attempt.passed ? "PASSED" : "NEEDS IMPROVEMENT"}
                </span>
                <span className="text-xs font-bold opacity-90">{test.shareCode}</span>
              </div>
              <h1 className="text-2xl font-black mt-3">{attempt.studentName}</h1>
              <p className="text-xs opacity-90">
                {test.title} {attempt.rollNo ? `• Roll No: ${attempt.rollNo}` : ""}{" "}
                {attempt.section ? `• ${attempt.section}` : ""}
              </p>
            </div>

            <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                <div className="text-2xl font-black text-slate-900">
                  {attempt.score}/{attempt.totalMarks}
                </div>
                <div className="text-[11px] font-semibold text-slate-500">Score</div>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                <div className="text-2xl font-black text-slate-900">{attempt.percentage}%</div>
                <div className="text-[11px] font-semibold text-slate-500">Percentage</div>
              </div>
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
                <div className="text-2xl font-black text-emerald-700">{attempt.correctCount}</div>
                <div className="text-[11px] font-semibold text-emerald-700">Correct</div>
              </div>
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3">
                <div className="text-2xl font-black text-rose-700">
                  {attempt.wrongCount + attempt.unansweredCount}
                </div>
                <div className="text-[11px] font-semibold text-rose-700">Wrong / Skipped</div>
              </div>
            </div>

            <div className="px-6 pb-5 flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Time Taken: {formatClock(attempt.timeTakenSeconds)}
              </span>
              <span>Pass Threshold: {test.passingPercentage}%</span>
            </div>
          </motion.div>

          {/* Detailed Question Review */}
          {showInstantResult && review && review.length > 0 ? (
            <div className="space-y-3">
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-600 px-1">
                Answer Key &amp; Question Review
              </h2>
              {review.map((item, idx) => (
                <div
                  key={item.questionId}
                  className={`bg-white rounded-2xl border p-4 sm:p-5 space-y-3 ${
                    item.isCorrect ? "border-emerald-200" : "border-rose-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-black text-slate-500">Q.{idx + 1}</div>
                    {item.isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" /> +{item.earnedMarks} Mark
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                        <XCircle className="w-3.5 h-3.5" /> 0/{item.marks}
                      </span>
                    )}
                  </div>

                  {test.languageMode !== "Urdu" && item.textEn && (
                    <div className="text-sm font-bold text-slate-900">
                      <MathRenderer content={item.textEn} />
                    </div>
                  )}
                  {test.languageMode !== "English" && item.textUr && (
                    <div className="font-urdu text-sm text-slate-800 text-right leading-loose" dir="rtl">
                      <MathRenderer content={item.textUr} />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {[0, 1, 2, 3].map((optIdx) => {
                      const optNum = optIdx + 1;
                      const letter = String.fromCharCode(65 + optIdx);
                      const isCorrectOpt = item.correctOption === optNum;
                      const isSelectedOpt = item.selectedOption === optNum;

                      let cls = "border-slate-200 bg-slate-50/50 text-slate-700";
                      if (isCorrectOpt) {
                        cls = "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold";
                      } else if (isSelectedOpt && !item.isCorrect) {
                        cls = "border-rose-400 bg-rose-50 text-rose-900 font-semibold";
                      }

                      return (
                        <div key={optIdx} className={`rounded-xl border px-3 py-2 flex items-start gap-2 ${cls}`}>
                          <span className="font-black shrink-0">{letter}.</span>
                          <div className="flex-1 min-w-0">
                            <MathRenderer content={item.optionsEn[optIdx] || item.optionsUr[optIdx] || ""} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-600">
              Your submission has been recorded. Detailed answer review is hidden by your teacher.
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}

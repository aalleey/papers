"use client";

import React, { useMemo, useState } from "react";
import { MotionModalBackdrop, MotionModalPanel } from "@/components/motion/MotionPrimitives";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  MessageCircle,
  Sparkles,
  X,
  AlertTriangle,
} from "lucide-react";
import type { Question } from "@/lib/types";
import { getUrduTranslation } from "@/lib/urdu-translations";
import type { OnlineTestMcq, OnlineTestRecord } from "@/lib/online-tests";

interface PublishOnlineTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  mcqs: Question[];
  defaultTitle: string;
  defaultInstitution: string;
  defaultSubject: string;
  defaultClassName: string;
  defaultSyllabus: string;
  defaultLanguageMode: "Bilingual" | "English" | "Urdu";
}

function cleanText(text: string): string {
  return (text || "").replace(/^(\d+[\.\)]|\([a-zA-Z0-9]+\))\s*/, "").trim();
}

function resolveCorrectOption(q: Question): number {
  if (typeof q.correct_option === "number" && q.correct_option >= 1 && q.correct_option <= 4) {
    return q.correct_option;
  }
  const enAns = (q.translations?.find((t) => t.language === "en")?.answer || "").trim().toUpperCase();
  if (enAns.startsWith("A") || enAns === "1") return 1;
  if (enAns.startsWith("B") || enAns === "2") return 2;
  if (enAns.startsWith("C") || enAns === "3") return 3;
  if (enAns.startsWith("D") || enAns === "4") return 4;
  return 1;
}

export function PublishOnlineTestModal({
  isOpen,
  onClose,
  mcqs,
  defaultTitle,
  defaultInstitution,
  defaultSubject,
  defaultClassName,
  defaultSyllabus,
  defaultLanguageMode,
}: PublishOnlineTestModalProps) {
  const [title, setTitle] = useState(defaultTitle || `${defaultSubject || "Online"} MCQ Test`);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(Math.max(5, mcqs.length * 1));
  const [passingPercentage, setPassingPercentage] = useState(40);
  const [languageMode, setLanguageMode] = useState<"Bilingual" | "English" | "Urdu">(
    defaultLanguageMode
  );
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const [showInstantResult, setShowInstantResult] = useState(true);
  const [requireRollNo, setRequireRollNo] = useState(true);

  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [publishedTest, setPublishedTest] = useState<OnlineTestRecord | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const preparedMcqs: OnlineTestMcq[] = useMemo(() => {
    return mcqs.map((q) => {
      const enTrans = q.translations?.find((t) => t.language === "en");
      const urTrans = q.translations?.find((t) => t.language === "ur");
      const dynamicUr = getUrduTranslation(enTrans?.text || "", enTrans?.options);
      const enOpts = (enTrans?.options || []).slice(0, 4);
      const urOpts = (urTrans?.options || dynamicUr.options_ur || []).slice(0, 4);
      const paddedEnOpts = [0, 1, 2, 3].map((i) => enOpts[i] || urOpts[i] || `Option ${String.fromCharCode(65 + i)}`);
      const paddedUrOpts = [0, 1, 2, 3].map((i) => urOpts[i] || paddedEnOpts[i]);

      return {
        id: q.id,
        textEn: cleanText(enTrans?.text || urTrans?.text || ""),
        textUr: cleanText(urTrans?.text || dynamicUr.text_ur || enTrans?.text || ""),
        optionsEn: paddedEnOpts,
        optionsUr: paddedUrOpts,
        correctOption: resolveCorrectOption(q),
        marks: Number(q.marks) > 0 ? Number(q.marks) : 1,
      };
    });
  }, [mcqs]);

  if (!isOpen) return null;

  const shareUrl =
    publishedTest && typeof window !== "undefined"
      ? `${window.location.origin}/test/${publishedTest.shareCode}`
      : publishedTest
      ? `/test/${publishedTest.shareCode}`
      : "";

  const handlePublish = async () => {
    if (preparedMcqs.length === 0) {
      setError("No MCQs in this paper to publish.");
      return;
    }
    setError(null);
    setPublishing(true);
    try {
      const res = await fetch("/api/online-tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || `${defaultSubject || "Online"} MCQ Test`,
          institution: defaultInstitution,
          subject: defaultSubject,
          className: defaultClassName,
          syllabus: defaultSyllabus,
          languageMode,
          timeLimitMinutes,
          passingPercentage,
          shuffleQuestions,
          showInstantResult,
          requireRollNo,
          questions: preparedMcqs,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to publish online test.");
        return;
      }
      setPublishedTest(data.test);
    } catch {
      setError("Network error while publishing online test.");
    } finally {
      setPublishing(false);
    }
  };

  const handleCopyLink = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const whatsappUrl = publishedTest
    ? `https://wa.me/?text=${encodeURIComponent(
        `*${publishedTest.institution || "Online MCQ Test"}*\n` +
          `Test: ${publishedTest.title}\n` +
          `Subject: ${publishedTest.subject}${publishedTest.className ? ` (${publishedTest.className})` : ""}\n` +
          `MCQs: ${publishedTest.questions.length} | Marks: ${publishedTest.totalMarks}` +
          `${publishedTest.timeLimitMinutes > 0 ? ` | Time: ${publishedTest.timeLimitMinutes} mins` : ""}\n\n` +
          `Attempt Online Test here:\n${shareUrl}`
      )}`
    : "#";

  return (
    <MotionModalBackdrop className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4">
      <MotionModalPanel className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold truncate">
                Publish Online MCQ Test (Student Mode)
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                {preparedMcqs.length} MCQs • Auto-Graded • Instant Student Result
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setPublishedTest(null);
              setError(null);
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm">
          {publishedTest ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-center space-y-2">
                <div className="w-11 h-11 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-base font-black text-emerald-950">
                  Online Test Published!
                </h3>
                <p className="text-xs text-emerald-800">
                  Share this link with your students. Submissions are automatically graded and saved to your Profile &rarr; Online Tests tab.
                </p>
                <div className="inline-block px-3 py-1 rounded-full bg-white border border-emerald-300 text-emerald-900 font-mono font-black text-xs tracking-wider">
                  Code: {publishedTest.shareCode}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Student Test Link
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </a>
                <a
                  href={`/test/${publishedTest.shareCode}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Student Mode</span>
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Test Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  placeholder="e.g. Chapter 2 Computer Science Quiz"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Time (mins)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={240}
                    value={timeLimitMinutes}
                    onChange={(e) => setTimeLimitMinutes(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900"
                  />
                  <span className="text-[10px] text-slate-400">0 = untimed</span>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Pass %
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={passingPercentage}
                    onChange={(e) =>
                      setPassingPercentage(Math.min(100, Math.max(1, Number(e.target.value) || 40)))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Language
                  </label>
                  <select
                    value={languageMode}
                    onChange={(e) =>
                      setLanguageMode(e.target.value as "Bilingual" | "English" | "Urdu")
                    }
                    className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-900 bg-white"
                  >
                    <option value="Bilingual">Bilingual</option>
                    <option value="English">English</option>
                    <option value="Urdu">Urdu</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                <label className="flex items-center justify-between gap-2 cursor-pointer text-xs">
                  <span className="font-semibold text-slate-800">Show instant result &amp; answer review to students</span>
                  <input
                    type="checkbox"
                    checked={showInstantResult}
                    onChange={(e) => setShowInstantResult(e.target.checked)}
                    className="rounded text-emerald-600 h-4 w-4"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer text-xs">
                  <span className="font-semibold text-slate-800">Shuffle MCQ order for each student</span>
                  <input
                    type="checkbox"
                    checked={shuffleQuestions}
                    onChange={(e) => setShuffleQuestions(e.target.checked)}
                    className="rounded text-emerald-600 h-4 w-4"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer text-xs">
                  <span className="font-semibold text-slate-800">Require student Roll Number</span>
                  <input
                    type="checkbox"
                    checked={requireRollNo}
                    onChange={(e) => setRequireRollNo(e.target.checked)}
                    className="rounded text-emerald-600 h-4 w-4"
                  />
                </label>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => {
              setPublishedTest(null);
              setError(null);
              onClose();
            }}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
          >
            {publishedTest ? "Done" : "Cancel"}
          </button>
          {!publishedTest && (
            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing || preparedMcqs.length === 0}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-extrabold shadow-xs inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Publish Online Test</span>
            </button>
          )}
        </div>
      </MotionModalPanel>
    </MotionModalBackdrop>
  );
}

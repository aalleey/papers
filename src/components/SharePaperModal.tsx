"use client";

import React, { useState } from "react";
import { MotionModalBackdrop, MotionModalPanel } from "@/components/motion/MotionPrimitives";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  MessageCircle,
  Share2,
  X,
} from "lucide-react";
import type { Question } from "@/lib/types";
import type { PaperBlueprintSnapshot } from "@/lib/board-blueprints";
import type { SharedPaperRecord } from "@/lib/shared-papers";
import { GlassActionButton, GlassCard } from "@/components/liquid-glass";

interface SharePaperModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  institution: string;
  subject: string;
  className: string;
  syllabus: string;
  languageMode: "Bilingual" | "English" | "Urdu";
  headerStyle: "style1" | "style2";
  timeDuration: string;
  totalMarks: number;
  paperVersion: "A" | "B" | "C" | "D";
  questions: Question[];
  boardBlueprint: PaperBlueprintSnapshot | null;
}

export function SharePaperModal({
  isOpen,
  onClose,
  title,
  institution,
  subject,
  className,
  syllabus,
  languageMode,
  headerStyle,
  timeDuration,
  totalMarks,
  paperVersion,
  questions,
  boardBlueprint,
}: SharePaperModalProps) {
  const [allowClone, setAllowClone] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sharedPaper, setSharedPaper] = useState<SharedPaperRecord | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const mcqCount = questions.filter((q) => q.type === "mcq").length;
  const shortCount = questions.filter((q) => q.type === "short").length;
  const longCount = questions.filter((q) => q.type === "long").length;

  const shareUrl =
    sharedPaper && typeof window !== "undefined"
      ? `${window.location.origin}/shared/${sharedPaper.shareCode}`
      : sharedPaper
      ? `/shared/${sharedPaper.shareCode}`
      : "";

  const handleCreateShareLink = async () => {
    if (questions.length === 0) {
      setError("Add at least 1 question before sharing.");
      return;
    }
    setError(null);
    setSharing(true);
    try {
      const res = await fetch("/api/shared-papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title || `${subject || "Exam"} Paper`,
          institution,
          subject,
          className,
          syllabus,
          languageMode,
          headerStyle,
          timeDuration,
          totalMarks,
          paperVersion,
          questions,
          boardBlueprint,
          allowClone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create shareable paper link.");
        return;
      }
      setSharedPaper(data.paper);
    } catch {
      setError("Network error while creating share link.");
    } finally {
      setSharing(false);
    }
  };

  const handleCopy = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappUrl = sharedPaper
    ? `https://wa.me/?text=${encodeURIComponent(
        `*${sharedPaper.institution || "PaperWala Exam Paper"}*\n` +
          `Paper: ${sharedPaper.title}\n` +
          `Subject: ${sharedPaper.subject}${sharedPaper.className ? ` (${sharedPaper.className})` : ""}\n` +
          `Marks: ${sharedPaper.totalMarks} | Time: ${sharedPaper.timeDuration}\n` +
          `Questions: ${mcqCount} MCQs, ${shortCount} Short, ${longCount} Long\n\n` +
          `View${sharedPaper.allowClone ? " & Clone" : ""} this paper:\n${shareUrl}`
      )}`
    : "#";

  const handleClose = () => {
    setSharedPaper(null);
    setError(null);
    onClose();
  };

  return (
    <MotionModalBackdrop className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4">
      <MotionModalPanel className="w-full max-w-lg">
        <GlassCard className="w-full rounded-2xl border border-slate-200 dark:border-white/15 overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 py-4 bg-gradient-to-r from-emerald-700 via-teal-700 to-slate-900 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Share2 className="w-5 h-5 text-emerald-200" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold truncate">
                WhatsApp Paper Sharing
              </h2>
              <p className="text-[11px] text-emerald-100 truncate">
                Share read-only preview &amp; 1-click clone link with colleagues
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto text-xs sm:text-sm">
          {sharedPaper ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-center space-y-2">
                <div className="w-11 h-11 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-base font-black text-emerald-950">Paper Link Ready!</h3>
                <p className="text-xs text-emerald-800">
                  Colleagues can preview this paper cleanly on mobile or desktop
                  {sharedPaper.allowClone ? " and clone it into their own Paper Editor in 1 click." : "."}
                </p>
                <div className="inline-block px-3 py-1 rounded-full bg-white border border-emerald-300 text-emerald-900 font-mono font-black text-xs tracking-wider">
                  Code: {sharedPaper.shareCode}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Shareable Paper URL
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
                    onClick={handleCopy}
                    className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </a>
                <a
                  href={`/shared/${sharedPaper.shareCode}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-extrabold inline-flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Preview</span>
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-1.5">
                <div className="font-black text-slate-900 text-sm truncate">
                  {title || `${subject} Paper`}
                </div>
                <div className="text-xs text-slate-600">
                  {institution ? `${institution} • ` : ""}
                  {subject} {className ? `(${className})` : ""}
                </div>
                <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold text-slate-700">
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200">
                    {mcqCount} MCQs
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200">
                    {shortCount} Short
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200">
                    {longCount} Long
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {totalMarks} Marks
                  </span>
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 cursor-pointer hover:bg-slate-50/70">
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Allow Colleagues to Clone &amp; Edit
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Other teachers can import this paper into their own Paper Editor to customize branding or print.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={allowClone}
                  onChange={(e) => setAllowClone(e.target.checked)}
                  className="rounded text-emerald-600 h-4 w-4 shrink-0"
                />
              </label>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
          >
            {sharedPaper ? "Done" : "Cancel"}
          </button>
          {!sharedPaper && (
            <GlassActionButton
              onAction={handleCreateShareLink}
              disabled={sharing || questions.length === 0}
              material="tinted"
              size="sm"
              pendingLabel="Creating..."
              successLabel="Created"
              className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
            >
              <span>Create Share Link</span>
            </GlassActionButton>
          )}
        </div>
        </GlassCard>
      </MotionModalPanel>
    </MotionModalBackdrop>
  );
}

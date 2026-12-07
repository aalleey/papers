"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  CopyPlus,
  Loader2,
  MessageCircle,
  Printer,
  Share2,
} from "lucide-react";
import { MathRenderer } from "@/components/MathRenderer";
import { getUrduTranslation } from "@/lib/urdu-translations";
import type { SharedPaperRecord } from "@/lib/shared-papers";

function cleanQuestionText(text: string): string {
  if (!text) return "";
  return text.replace(/^(\d+[\.\)]|\([a-zA-Z0-9]+\))\s*/, "").trim();
}

export default function SharedPaperPreviewPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const shareCode = (params?.code || "").toString().trim();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paper, setPaper] = useState<SharedPaperRecord | null>(null);

  useEffect(() => {
    if (!shareCode) return;
    let cancelled = false;
    fetch(`/api/shared-papers/${encodeURIComponent(shareCode)}`)
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok || !data.paper) {
          setError(data.error || "Shared paper not found.");
          return;
        }
        setPaper(data.paper);
      })
      .catch(() => {
        if (!cancelled) setError("Network error while loading shared paper.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [shareCode]);

  const mcqs = useMemo(
    () => (paper?.questions || []).filter((q) => q.type === "mcq"),
    [paper]
  );
  const shorts = useMemo(
    () => (paper?.questions || []).filter((q) => q.type === "short"),
    [paper]
  );
  const longs = useMemo(
    () => (paper?.questions || []).filter((q) => q.type === "long"),
    [paper]
  );

  const handleCloneToEditor = () => {
    if (!paper) return;
    sessionStorage.setItem("papermaker_selected_questions", JSON.stringify(paper.questions));
    sessionStorage.setItem("papermaker_language_mode", paper.languageMode);
    sessionStorage.setItem(
      "papermaker_paper_context",
      JSON.stringify({
        className: paper.className,
        subjectName: paper.subject,
        subjectLabel: paper.subject,
        syllabusText: paper.syllabus,
        timeDuration: paper.timeDuration,
        headerStyle: paper.headerStyle,
        ...(paper.boardBlueprint ? { boardBlueprint: paper.boardBlueprint } : {}),
      })
    );
    router.push("/paper-editor");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        <p className="text-xs font-semibold">Loading shared paper...</p>
      </div>
    );
  }

  if (error || !paper) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-black text-slate-900">Shared Paper Unavailable</h1>
          <p className="text-sm text-slate-600">{error || "This link may have been removed."}</p>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
          >
            Back to PaperWala
          </Link>
        </div>
      </div>
    );
  }

  const shareUrl =
    typeof window !== "undefined" ? window.location.href : `/shared/${paper.shareCode}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `*${paper.institution || "PaperWala Exam Paper"}*\n${paper.title} (${paper.subject})\n${shareUrl}`
  )}`;

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      {/* Sticky Action Bar */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-6 py-3">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 text-[10px] font-black">
                <Share2 className="w-3 h-3" />
                Shared Paper
              </span>
              <span className="font-mono text-[11px] font-bold text-slate-500">
                {paper.shareCode}
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-black text-slate-900 truncate mt-0.5">
              {paper.title}
            </h1>
            <p className="text-[11px] text-slate-500 truncate">
              Shared by {paper.sharedByName} &bull; {paper.viewsCount} views
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            {paper.allowClone && (
              <button
                type="button"
                onClick={handleCloneToEditor}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <CopyPlus className="w-3.5 h-3.5" />
                <span>Clone into Paper Editor</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Read-Only Paper Sheet */}
      <main className="max-w-4xl mx-auto px-3 sm:px-6 pt-6">
        <div className="paper-sheet bg-white rounded-2xl border-2 border-slate-900 p-5 sm:p-8 shadow-md space-y-6">
          <div className="border-b-2 border-slate-900 pb-4 text-center space-y-1">
            {paper.institution && (
              <div className="text-lg sm:text-xl font-black uppercase tracking-tight text-slate-900">
                {paper.institution}
              </div>
            )}
            <div className="text-sm font-bold text-slate-700">{paper.title}</div>
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-slate-700 pt-1">
              <span>Subject: {paper.subject}</span>
              {paper.className && <span>&bull; Class: {paper.className}</span>}
              <span>&bull; Total Marks: {paper.totalMarks}</span>
              <span>&bull; Time: {paper.timeDuration}</span>
            </div>
            {paper.syllabus && (
              <div className="text-[11px] text-slate-500">Syllabus: {paper.syllabus}</div>
            )}
          </div>

          {mcqs.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs sm:text-sm font-black uppercase border-b border-slate-300 pb-1">
                Section I: Objective (MCQs) — {mcqs.length} Questions
              </h2>
              <div className="space-y-3">
                {mcqs.map((q, idx) => {
                  const en = cleanQuestionText(q.translations?.find((t) => t.language === "en")?.text || "");
                  const ur = cleanQuestionText(
                    q.translations?.find((t) => t.language === "ur")?.text ||
                      getUrduTranslation(en).text_ur ||
                      ""
                  );
                  const enOpts = q.translations?.find((t) => t.language === "en")?.options || [];
                  return (
                    <div key={q.id} className="text-xs sm:text-sm space-y-1.5 border-b border-slate-100 pb-2.5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        {paper.languageMode !== "Urdu" && (
                          <div className="font-semibold text-slate-900">
                            <strong>{idx + 1}.</strong> <MathRenderer content={en || ur} />
                          </div>
                        )}
                        {paper.languageMode !== "English" && ur && (
                          <div className="font-urdu text-slate-800 text-right" dir="rtl">
                            <MathRenderer content={ur} />
                          </div>
                        )}
                      </div>
                      {enOpts.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px] text-slate-700 pl-3">
                          {enOpts.slice(0, 4).map((opt, oIdx) => (
                            <div key={oIdx}>
                              <strong>({String.fromCharCode(65 + oIdx)})</strong>{" "}
                              <MathRenderer content={opt} />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {shorts.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-xs sm:text-sm font-black uppercase border-b border-slate-300 pb-1">
                Section II: Short Questions — {shorts.length} Questions
              </h2>
              <div className="space-y-2">
                {shorts.map((q, idx) => {
                  const en = cleanQuestionText(q.translations?.find((t) => t.language === "en")?.text || "");
                  const ur = cleanQuestionText(
                    q.translations?.find((t) => t.language === "ur")?.text ||
                      getUrduTranslation(en).text_ur ||
                      ""
                  );
                  return (
                    <div
                      key={q.id}
                      className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs sm:text-sm border-b border-slate-100 pb-2"
                    >
                      {paper.languageMode !== "Urdu" && (
                        <div className="font-medium text-slate-900">
                          <strong>({idx + 1})</strong> <MathRenderer content={en || ur} />
                        </div>
                      )}
                      {paper.languageMode !== "English" && ur && (
                        <div className="font-urdu text-slate-800 text-right" dir="rtl">
                          <MathRenderer content={ur} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {longs.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-xs sm:text-sm font-black uppercase border-b border-slate-300 pb-1">
                Section III: Long Questions — {longs.length} Questions
              </h2>
              <div className="space-y-2.5">
                {longs.map((q, idx) => {
                  const en = cleanQuestionText(q.translations?.find((t) => t.language === "en")?.text || "");
                  const ur = cleanQuestionText(
                    q.translations?.find((t) => t.language === "ur")?.text ||
                      getUrduTranslation(en).text_ur ||
                      ""
                  );
                  return (
                    <div
                      key={q.id}
                      className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs sm:text-sm border-b border-slate-100 pb-2"
                    >
                      {paper.languageMode !== "Urdu" && (
                        <div className="font-bold text-slate-900">
                          <strong>Q.{idx + 1}:</strong> <MathRenderer content={en || ur} />
                        </div>
                      )}
                      {paper.languageMode !== "English" && ur && (
                        <div className="font-urdu font-bold text-slate-800 text-right" dir="rtl">
                          <MathRenderer content={ur} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

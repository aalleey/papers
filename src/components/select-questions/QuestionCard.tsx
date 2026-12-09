"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Check, Eye, Flag, Flame, Sparkles } from "lucide-react";
import type { Question } from "@/lib/types";
import { MathRenderer } from "@/components/MathRenderer";
import { sanitizeTagValue } from "@/lib/utils";
import { getUrduTranslation } from "@/lib/urdu-translations";
import { extractBoardCitations } from "@/lib/board-frequency";

export interface QuestionCardProps {
  index: number;
  question: Question;
  isSelected: boolean;
  languageMode: "English" | "Urdu" | "Bilingual";
  onToggle: () => void;
  onReport?: () => void;
  isReported?: boolean;
}

export function QuestionCard({
  index,
  question,
  isSelected,
  languageMode,
  onToggle,
  onReport,
  isReported,
}: QuestionCardProps) {
  const [showAnswer, setShowAnswer] = useState(false);
  const enTrans = question.translations?.find((t) => t.language === "en");
  const urTrans = question.translations?.find((t) => t.language === "ur");

  const dynamicUrdu = useMemo(() => {
    if (urTrans?.text) return { text_ur: urTrans.text, options_ur: urTrans.options };
    if (enTrans?.text) return getUrduTranslation(enTrans.text, enTrans.options);
    return { text_ur: null, options_ur: null };
  }, [enTrans, urTrans]);

  const showEnglish = languageMode === "English" || languageMode === "Bilingual";
  const hasModelAnswer = Boolean(enTrans?.answer || urTrans?.answer);
  const boardCitations = useMemo(() => extractBoardCitations(question), [question]);

  const optionsEn: string[] = useMemo(() => {
    const raw = enTrans?.options;
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        return [];
      }
    }
    return [];
  }, [enTrans?.options]);

  const optionsUr: string[] = useMemo(() => {
    const raw = dynamicUrdu.options_ur;
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        return [];
      }
    }
    return [];
  }, [dynamicUrdu.options_ur]);

  const typeColors = useMemo(() => {
    if (question.type === "mcq")
      return {
        border: isSelected ? "border-blue-400" : "border-l-blue-500 border-slate-200/90",
        selectedBg: "bg-gradient-to-br from-blue-50 via-indigo-50/70 to-violet-50/40 dark:bg-none dark:bg-blue-950/35",
        ring: "ring-blue-500/40",
        shadow: "shadow-blue-200/50 dark:shadow-none",
        checkBg: "bg-gradient-to-r from-blue-600 to-indigo-600",
        indexColor: "text-blue-700",
        accentDot: "bg-blue-500",
      };
    if (question.type === "short")
      return {
        border: isSelected ? "border-emerald-400" : "border-l-emerald-500 border-slate-200/90",
        selectedBg: "bg-gradient-to-br from-emerald-50 via-teal-50/70 to-cyan-50/40 dark:bg-none dark:bg-emerald-950/35",
        ring: "ring-emerald-500/40",
        shadow: "shadow-emerald-200/50 dark:shadow-none",
        checkBg: "bg-gradient-to-r from-emerald-600 to-teal-600",
        indexColor: "text-emerald-700",
        accentDot: "bg-emerald-500",
      };
    return {
      border: isSelected ? "border-purple-400" : "border-l-purple-500 border-slate-200/90",
      selectedBg: "bg-gradient-to-br from-purple-50 via-fuchsia-50/70 to-pink-50/40 dark:bg-none dark:bg-purple-950/35",
      ring: "ring-purple-500/40",
      shadow: "shadow-purple-200/50 dark:shadow-none",
      checkBg: "bg-gradient-to-r from-purple-600 to-fuchsia-600",
      indexColor: "text-purple-700",
      accentDot: "bg-purple-500",
    };
  }, [question.type, isSelected]);

  return (
    <motion.article
      layout="position"
      whileTap={{ scale: 0.992 }}
      transition={{ duration: 0.16 }}
      onClick={onToggle}
      className={`group relative min-w-0 overflow-hidden rounded-2xl border-2 border-l-4 p-4 text-xs transition-colors duration-200 cursor-pointer select-none flex flex-col justify-between ${typeColors.border} ${
        isSelected
          ? `${typeColors.selectedBg} ring-2 ${typeColors.ring} shadow-lg ${typeColors.shadow}`
          : "bg-white hover:shadow-md hover:shadow-slate-200/60 dark:hover:shadow-none dark:hover:border-white/25"
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div
              className={`w-5.5 h-5.5 rounded-md flex items-center justify-center transition-all duration-200 ${
                isSelected
                  ? `${typeColors.checkBg} text-white shadow-sm`
                  : "border-2 border-slate-300 group-hover:border-indigo-400 group-hover:bg-indigo-50"
              }`}
            >
              {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
            <span
              className={`font-black text-xs sm:text-sm tracking-tight ${
                isSelected ? typeColors.indexColor : "text-slate-800"
              }`}
            >
              Q.{index}
            </span>
            {isSelected && (
              <span className={`w-2 h-2 rounded-full ${typeColors.accentDot} animate-pulse`} />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {boardCitations.isMostRepeated && (
              <span
                title={
                  boardCitations.tags.length > 0
                    ? `Repeated in board exams: ${boardCitations.tags.join(", ")}`
                    : "Most Repeated Board Question"
                }
                className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white font-black text-[10px] flex items-center gap-1 shadow-xs"
              >
                <Flame className="w-2.5 h-2.5 fill-current" />
                <span>Most Repeated</span>
              </span>
            )}

            {question.source_note?.toLowerCase().includes("ai") && (
              <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-violet-600 to-emerald-600 text-white font-black text-[10px] flex items-center gap-1 shadow-sm">
                <Sparkles className="w-2.5 h-2.5" />
                AI Topic
              </span>
            )}

            {question.marks && (
              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-500/20 dark:to-orange-500/15 text-amber-900 font-black border border-amber-300 dark:border-amber-500/35 text-[10px] shadow-sm dark:shadow-none">
                {question.marks} {question.marks === 1 ? "mark" : "marks"}
              </span>
            )}

            {question.source === "exercise" && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 text-[10px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Exercise
              </span>
            )}

            {boardCitations.tags.length > 0 ? (
              <>
                {boardCitations.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 text-[10px]"
                  >
                    {tag}
                  </span>
                ))}
                {boardCitations.tags.length > 3 && (
                  <span
                    title={boardCitations.tags.join(", ")}
                    className="px-1.5 py-0.5 rounded-full bg-indigo-100/80 text-indigo-800 font-black border border-indigo-200 text-[10px]"
                  >
                    +{boardCitations.tags.length - 3}
                  </span>
                )}
              </>
            ) : (
              (() => {
                const sourceRef = sanitizeTagValue(question.source_ref);
                return sourceRef ? (
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200 text-[10px]">
                    {sourceRef}
                  </span>
                ) : null;
              })()
            )}

            {(() => {
              const conceptTag = sanitizeTagValue(question.concept_tag);
              return conceptTag ? (
                <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-bold border border-amber-200 text-[10px]">
                  {conceptTag}
                </span>
              ) : null;
            })()}

            {onReport && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onReport();
                }}
                title="Report typo or wrong answer key to Admin"
                className={`px-2 py-0.5 rounded-full font-bold text-[10px] border inline-flex items-center gap-1 transition-all cursor-pointer ${
                  isReported
                    ? "bg-rose-100 dark:bg-rose-500/20 text-rose-800 border-rose-300 dark:border-rose-500/35"
                    : "bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-700 border-slate-200 hover:border-rose-200"
                }`}
              >
                <Flag className="w-2.5 h-2.5" />
                <span>{isReported ? "Reported" : "Report"}</span>
              </button>
            )}
          </div>
        </div>

        <div className="py-1 min-w-0">
          {languageMode === "Bilingual" ? (
            <div className="flex flex-col sm:flex-row items-start justify-between gap-3 text-slate-800 leading-relaxed min-w-0">
              <div className="flex-1 min-w-0 max-w-full overflow-x-auto font-bold text-slate-900 text-xs sm:text-sm break-words">
                <MathRenderer content={enTrans?.text || ""} />
              </div>
              {dynamicUrdu.text_ur && (() => {
                const urHasUrduScript = /[\u0600-\u06FF]/.test(dynamicUrdu.text_ur);
                return (
                  <div
                    className={
                      urHasUrduScript
                        ? "flex-1 min-w-0 max-w-full overflow-x-auto text-right font-urdu text-sm sm:text-base text-indigo-950 leading-loose break-words"
                        : "flex-1 min-w-0 max-w-full overflow-x-auto text-left font-sans font-bold text-xs sm:text-sm text-slate-900 leading-relaxed break-words"
                    }
                    dir={urHasUrduScript ? "rtl" : "ltr"}
                  >
                    <MathRenderer content={dynamicUrdu.text_ur} />
                  </div>
                );
              })()}
            </div>
          ) : showEnglish ? (
            <div className="min-w-0 max-w-full overflow-x-auto font-bold text-slate-900 text-xs sm:text-sm leading-relaxed break-words">
              <MathRenderer content={enTrans?.text || ""} />
            </div>
          ) : (
            <div className="min-w-0 max-w-full overflow-x-auto text-right font-urdu text-sm sm:text-base text-indigo-950 leading-loose break-words" dir="rtl">
              <MathRenderer content={dynamicUrdu.text_ur || enTrans?.text || ""} />
            </div>
          )}
        </div>
      </div>

      {question.type === "mcq" && optionsEn.length > 0 && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {optionsEn.map((optEn, optIdx) => {
            const letter = String.fromCharCode(65 + optIdx);
            const isCorrect = question.correct_option === optIdx + 1;
            const optUr = optionsUr[optIdx];
            const optUrHasUrduScript = Boolean(optUr && /[\u0600-\u06FF]/.test(optUr));
            const showUrduOption =
              languageMode === "Bilingual" &&
              Boolean(optUr) &&
              optUrHasUrduScript &&
              optUr.trim() !== optEn.trim();

            return (
              <div
                key={optIdx}
                className={`p-2.5 rounded-xl flex items-start justify-between gap-2 text-[11px] transition-all ${
                  isCorrect
                    ? "bg-gradient-to-r from-emerald-100/90 via-teal-50 to-emerald-50 dark:from-emerald-500/20 dark:via-teal-500/15 dark:to-emerald-500/15 text-emerald-950 font-extrabold border-2 border-emerald-400 dark:border-emerald-500/50 shadow-xs ring-1 ring-emerald-300 dark:ring-emerald-500/25"
                    : "text-slate-700 bg-white/80 border border-slate-200/90 hover:border-indigo-200 hover:bg-slate-50/90"
                }`}
              >
                <div className="flex items-start gap-2 min-w-0 flex-1 break-words leading-snug">
                  <span
                    className={`w-5.5 h-5.5 rounded-lg flex items-center justify-center font-black text-[11px] shrink-0 shadow-2xs ${
                      isCorrect
                        ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white"
                        : "bg-slate-100 dark:bg-white/10 text-slate-700 border border-slate-200"
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="block min-w-0 flex-1 break-words pt-0.5 overflow-x-auto">
                    <MathRenderer content={languageMode === "Urdu" && optUr ? optUr : optEn} />
                  </span>
                </div>
                {showUrduOption && optUr && (
                  <span className="font-urdu text-xs text-slate-800 shrink-0 max-w-[48%] text-right break-words leading-relaxed pr-0.5" dir="rtl">
                    <MathRenderer content={optUr} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {question.type !== "mcq" && hasModelAnswer && (
        <div className="mt-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowAnswer(!showAnswer);
            }}
            className="text-[11px] font-black text-indigo-700 hover:text-indigo-900 bg-indigo-50/80 hover:bg-indigo-100/80 dark:hover:bg-indigo-500/25 px-2.5 py-1 rounded-lg border border-indigo-200/70 inline-flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Eye className="w-3.5 h-3.5 text-indigo-600" />
            <span>{showAnswer ? "Hide Model Answer" : "View Model Answer / Key"}</span>
          </button>
          {showAnswer && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-2.5 p-3 rounded-xl bg-gradient-to-br from-indigo-50/70 via-blue-50/40 to-emerald-50/40 border-2 border-indigo-200/80 text-[11px] text-slate-800 space-y-1.5 shadow-xs"
            >
              {enTrans?.answer && (
                <div className="font-semibold leading-relaxed">
                  <span className="font-black text-indigo-800 mr-1.5 bg-indigo-100/80 dark:bg-indigo-500/25 px-1.5 py-0.5 rounded text-[10px] uppercase">Answer Key:</span>
                  <MathRenderer content={enTrans.answer} />
                </div>
              )}
              {urTrans?.answer && languageMode !== "English" && (
                <div className="font-urdu text-xs text-indigo-950 text-right leading-loose pt-1 border-t border-indigo-100" dir="rtl">
                  <MathRenderer content={urTrans.answer} />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </motion.article>
  );
}

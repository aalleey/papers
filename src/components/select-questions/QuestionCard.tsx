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
        border: isSelected
          ? "border-[#2350c8] dark:border-[#5179ea]"
          : "border-l-[#2350c8] dark:border-l-[#5179ea] border-[#dfe4ed] dark:border-[#2a3450]",
        selectedBg: "bg-[#e9eefc]/70 dark:bg-[#1a2852]/75",
        ring: "ring-[#2350c8]/30 dark:ring-[#5179ea]/40",
        shadow: "shadow-[0_10px_24px_rgba(35,80,200,0.12)] dark:shadow-none",
        checkBg: "bg-[#2350c8] dark:bg-[#5179ea]",
        indexColor: "text-[#2350c8] dark:text-[#a8c0ff]",
        accentDot: "bg-[#2350c8] dark:bg-[#5179ea]",
      };
    if (question.type === "short")
      return {
        border: isSelected
          ? "border-[#0b7a55] dark:border-[#34b583]"
          : "border-l-[#0b7a55] dark:border-l-[#34b583] border-[#dfe4ed] dark:border-[#2a3450]",
        selectedBg: "bg-[#e1f2ea]/65 dark:bg-[#34b583]/12",
        ring: "ring-[#0b7a55]/30 dark:ring-[#34b583]/35",
        shadow: "shadow-[0_10px_24px_rgba(11,122,85,0.1)] dark:shadow-none",
        checkBg: "bg-[#0b7a55] dark:bg-[#34b583]",
        indexColor: "text-[#0b7a55] dark:text-[#34b583]",
        accentDot: "bg-[#0b7a55] dark:bg-[#34b583]",
      };
    return {
      border: isSelected
        ? "border-indigo-600 dark:border-indigo-400"
        : "border-l-indigo-600 dark:border-l-indigo-400 border-[#dfe4ed] dark:border-[#2a3450]",
      selectedBg: "bg-indigo-50/75 dark:bg-indigo-950/40",
      ring: "ring-indigo-500/30 dark:ring-indigo-400/35",
      shadow: "shadow-[0_10px_24px_rgba(79,70,229,0.1)] dark:shadow-none",
      checkBg: "bg-indigo-600 dark:bg-indigo-500",
      indexColor: "text-indigo-700 dark:text-indigo-300",
      accentDot: "bg-indigo-600 dark:bg-indigo-400",
    };
  }, [question.type, isSelected]);

  return (
    <motion.article
      layout="position"
      whileTap={{ scale: 0.992 }}
      transition={{ duration: 0.16 }}
      onClick={onToggle}
      className={`group relative min-w-0 overflow-hidden rounded-2xl border border-l-4 p-4 text-xs transition-all duration-200 cursor-pointer select-none flex flex-col justify-between ${typeColors.border} ${
        isSelected
          ? `${typeColors.selectedBg} ring-2 ${typeColors.ring} ${typeColors.shadow}`
          : "bg-white dark:bg-[#151e35] shadow-[0_2px_10px_rgba(19,33,63,0.04)] hover:border-[#2350c8] dark:hover:border-[#5179ea] hover:shadow-[0_10px_24px_rgba(35,80,200,0.1)] dark:hover:shadow-none"
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#dfe4ed]/80 dark:border-[#2a3450]">
          <div className="flex items-center gap-2">
            <div
              className={`w-5.5 h-5.5 rounded-md flex items-center justify-center transition-all duration-200 ${
                isSelected
                  ? `${typeColors.checkBg} text-white shadow-sm`
                  : "border-2 border-[#dfe4ed] dark:border-[#2a3450] group-hover:border-[#2350c8] dark:group-hover:border-[#5179ea] group-hover:bg-[#e9eefc] dark:group-hover:bg-[#1a2852]"
              }`}
            >
              {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
            <span
              className={`font-black text-xs sm:text-sm tracking-tight ${
                isSelected ? typeColors.indexColor : "text-[#13213f] dark:text-[#e8ecf5]"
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
                className="px-2 py-0.5 rounded-full bg-[#b4321f] dark:bg-rose-600 text-white font-black text-[10px] flex items-center gap-1 shadow-xs"
              >
                <Flame className="w-2.5 h-2.5 fill-current" />
                <span>Most Repeated</span>
              </span>
            )}

            {question.source_note?.toLowerCase().includes("ai") && (
              <span className="px-2 py-0.5 rounded-full bg-[#2350c8] dark:bg-[#5179ea] text-white font-black text-[10px] flex items-center gap-1 shadow-sm">
                <Sparkles className="w-2.5 h-2.5" />
                AI Topic
              </span>
            )}

            {question.marks && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#fbf0db] dark:bg-[#e9b453]/15 text-[#a87416] dark:text-[#e9b453] font-black border border-[#a87416]/25 dark:border-[#e9b453]/30 text-[10px]">
                {question.marks} {question.marks === 1 ? "mark" : "marks"}
              </span>
            )}

            {question.source === "exercise" && (
              <span className="px-2 py-0.5 rounded-full bg-[#e1f2ea] dark:bg-[#34b583]/15 text-[#0b7a55] dark:text-[#34b583] font-bold border border-[#0b7a55]/25 dark:border-[#34b583]/30 text-[10px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0b7a55] dark:bg-[#34b583]" />
                Exercise
              </span>
            )}

            {boardCitations.tags.length > 0 ? (
              <>
                {boardCitations.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-full bg-[#e9eefc] dark:bg-[#1a2852] text-[#2350c8] dark:text-[#a8c0ff] font-bold border border-[#2350c8]/20 dark:border-[#5179ea]/30 text-[10px]"
                  >
                    {tag}
                  </span>
                ))}
                {boardCitations.tags.length > 3 && (
                  <span
                    title={boardCitations.tags.join(", ")}
                    className="px-1.5 py-0.5 rounded-full bg-[#e9eefc] dark:bg-[#1a2852] text-[#1a3c9c] dark:text-[#a8c0ff] font-black border border-[#2350c8]/25 dark:border-[#5179ea]/35 text-[10px]"
                  >
                    +{boardCitations.tags.length - 3}
                  </span>
                )}
              </>
            ) : (
              (() => {
                const sourceRef = sanitizeTagValue(question.source_ref);
                return sourceRef ? (
                  <span className="px-2 py-0.5 rounded-full bg-[#e9eefc] dark:bg-[#1a2852] text-[#2350c8] dark:text-[#a8c0ff] font-bold border border-[#2350c8]/20 dark:border-[#5179ea]/30 text-[10px]">
                    {sourceRef}
                  </span>
                ) : null;
              })()
            )}

            {(() => {
              const conceptTag = sanitizeTagValue(question.concept_tag);
              return conceptTag ? (
                <span className="px-2 py-0.5 rounded-full bg-[#fbf0db] dark:bg-[#e9b453]/15 text-[#a87416] dark:text-[#e9b453] font-bold border border-[#a87416]/20 dark:border-[#e9b453]/30 text-[10px]">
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
                    ? "bg-rose-100 dark:bg-rose-500/20 text-[#b4321f] dark:text-rose-300 border-rose-300 dark:border-rose-500/35"
                    : "bg-[#f4f6fb] dark:bg-[#0e1527] hover:bg-rose-50 dark:hover:bg-rose-500/15 text-[#66708a] dark:text-[#949db3] hover:text-[#b4321f] dark:hover:text-rose-300 border-[#dfe4ed] dark:border-[#2a3450] hover:border-rose-200"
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
            <div className="flex flex-col sm:flex-row items-start justify-between gap-3 text-[#13213f] dark:text-[#e8ecf5] leading-relaxed min-w-0">
              <div className="flex-1 min-w-0 max-w-full overflow-x-auto font-bold text-[#13213f] dark:text-[#e8ecf5] text-xs sm:text-sm break-words">
                <MathRenderer content={enTrans?.text || ""} />
              </div>
              {dynamicUrdu.text_ur && (() => {
                const urHasUrduScript = /[\u0600-\u06FF]/.test(dynamicUrdu.text_ur);
                return (
                  <div
                    className={
                      urHasUrduScript
                        ? "flex-1 min-w-0 max-w-full overflow-x-auto text-right font-urdu text-sm sm:text-base text-[#13213f] dark:text-[#e8ecf5] leading-loose break-words"
                        : "flex-1 min-w-0 max-w-full overflow-x-auto text-left font-sans font-bold text-xs sm:text-sm text-[#13213f] dark:text-[#e8ecf5] leading-relaxed break-words"
                    }
                    dir={urHasUrduScript ? "rtl" : "ltr"}
                  >
                    <MathRenderer content={dynamicUrdu.text_ur} />
                  </div>
                );
              })()}
            </div>
          ) : showEnglish ? (
            <div className="min-w-0 max-w-full overflow-x-auto font-bold text-[#13213f] dark:text-[#e8ecf5] text-xs sm:text-sm leading-relaxed break-words">
              <MathRenderer content={enTrans?.text || ""} />
            </div>
          ) : (
            <div className="min-w-0 max-w-full overflow-x-auto text-right font-urdu text-sm sm:text-base text-[#13213f] dark:text-[#e8ecf5] leading-loose break-words" dir="rtl">
              <MathRenderer content={dynamicUrdu.text_ur || enTrans?.text || ""} />
            </div>
          )}
        </div>
      </div>

      {question.type === "mcq" && optionsEn.length > 0 && (
        <div className="mt-3 pt-2.5 border-t border-[#dfe4ed]/80 dark:border-[#2a3450] grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                    ? "bg-[#e1f2ea] dark:bg-[#34b583]/15 text-[#0b7a55] dark:text-[#34b583] font-extrabold border-2 border-[#0b7a55]/55 dark:border-[#34b583]/50 shadow-xs"
                    : "text-[#3a4766] dark:text-[#c3cadb] bg-[#f4f6fb]/75 dark:bg-[#0e1527]/70 border border-[#dfe4ed] dark:border-[#2a3450] hover:border-[#2350c8]/50 dark:hover:border-[#5179ea]/50"
                }`}
              >
                <div className="flex items-start gap-2 min-w-0 flex-1 break-words leading-snug">
                  <span
                    className={`w-5.5 h-5.5 rounded-lg flex items-center justify-center font-black text-[11px] shrink-0 shadow-2xs ${
                      isCorrect
                        ? "bg-[#0b7a55] dark:bg-[#34b583] text-white dark:text-[#0e1527]"
                        : "bg-white dark:bg-[#151e35] text-[#13213f] dark:text-[#e8ecf5] border border-[#dfe4ed] dark:border-[#2a3450]"
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="block min-w-0 flex-1 break-words pt-0.5 overflow-x-auto">
                    <MathRenderer content={languageMode === "Urdu" && optUr ? optUr : optEn} />
                  </span>
                </div>
                {showUrduOption && optUr && (
                  <span className="font-urdu text-xs text-[#13213f] dark:text-[#e8ecf5] shrink-0 max-w-[48%] text-right break-words leading-relaxed pr-0.5" dir="rtl">
                    <MathRenderer content={optUr} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {question.type !== "mcq" && hasModelAnswer && (
        <div className="mt-2.5 pt-2 border-t border-[#dfe4ed]/80 dark:border-[#2a3450]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowAnswer(!showAnswer);
            }}
            className="text-[11px] font-black text-[#2350c8] dark:text-[#a8c0ff] hover:text-[#1a3c9c] bg-[#e9eefc] dark:bg-[#1a2852] hover:bg-[#d5e0fa] dark:hover:bg-[#23366d] px-2.5 py-1 rounded-[10px] border border-[#2350c8]/25 dark:border-[#5179ea]/35 inline-flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Eye className="w-3.5 h-3.5 text-[#2350c8] dark:text-[#a8c0ff]" />
            <span>{showAnswer ? "Hide Model Answer" : "View Model Answer / Key"}</span>
          </button>
          {showAnswer && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-2.5 p-3 rounded-xl bg-[#e9eefc]/70 dark:bg-[#1a2852]/70 border border-[#2350c8]/25 dark:border-[#5179ea]/35 text-[11px] text-[#13213f] dark:text-[#e8ecf5] space-y-1.5"
            >
              {enTrans?.answer && (
                <div className="font-semibold leading-relaxed">
                  <span className="font-black text-[#2350c8] dark:text-[#a8c0ff] mr-1.5 bg-white/90 dark:bg-[#0e1527]/70 px-1.5 py-0.5 rounded text-[10px] uppercase">Answer Key:</span>
                  <MathRenderer content={enTrans.answer} />
                </div>
              )}
              {urTrans?.answer && languageMode !== "English" && (
                <div className="font-urdu text-xs text-[#13213f] dark:text-[#e8ecf5] text-right leading-loose pt-1 border-t border-[#dfe4ed] dark:border-[#2a3450]" dir="rtl">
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

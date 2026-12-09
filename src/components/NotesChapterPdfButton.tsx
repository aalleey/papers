"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Download, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { MathRenderer } from "@/components/MathRenderer";
import { UrduText } from "@/components/UrduText";
import { useMonetizationMode } from "@/lib/monetization-client";
import type { NotesChapterDetail } from "@/lib/notes";
import { exportElementToPdf } from "@/lib/pdf-export";
import { isPaidSubscriber, type ClientUser, type Question } from "@/lib/types";

export type NotesPdfLanguageMode = "English" | "Urdu" | "Bilingual";

export interface NotesChapterPdfButtonProps {
  chapter: NotesChapterDetail;
  languageMode: NotesPdfLanguageMode;
  chapterUrlPath?: string;
  className?: string;
}

function buildSafePdfFilename(
  chapter: NotesChapterDetail,
  languageMode: NotesPdfLanguageMode
): string {
  const raw = [
    "PaperWala",
    chapter.classSlug || chapter.className,
    chapter.subjectSlug || chapter.subjectName,
    `Unit-${chapter.number}`,
    chapter.slug || chapter.title,
    languageMode,
  ]
    .filter(Boolean)
    .join("_");

  return raw
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 110);
}

function waitForNextFrames(count = 2): Promise<void> {
  return new Promise((resolve) => {
    let remaining = count;
    const step = () => {
      remaining -= 1;
      if (remaining <= 0) {
        resolve();
      } else {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  });
}

export function NotesChapterPdfButton({
  chapter,
  languageMode,
  chapterUrlPath,
  className = "",
}: NotesChapterPdfButtonProps) {
  const { paywallEnabled } = useMonetizationMode();
  const [clientUser, setClientUser] = useState<ClientUser | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [renderSheet, setRenderSheet] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;

    const loadClient = async () => {
      try {
        const res = await fetch("/api/auth/client/me", { cache: "no-store" });
        if (!res.ok) {
          if (active) setClientUser(null);
          return;
        }
        const data = (await res.json()) as { client?: ClientUser | null };
        if (active) {
          setClientUser(data?.client ?? null);
        }
      } catch {
        if (active) setClientUser(null);
      }
    };

    loadClient();

    const handleAuthChanged = () => {
      loadClient();
    };
    window.addEventListener("pw-auth-changed", handleAuthChanged);
    return () => {
      active = false;
      window.removeEventListener("pw-auth-changed", handleAuthChanged);
    };
  }, []);

  const mustShowPaperWalaWatermark = !paywallEnabled && !isPaidSubscriber(clientUser);

  const { mcqs, shorts, longs } = useMemo(() => {
    const mcqList: Question[] = [];
    const shortList: Question[] = [];
    const longList: Question[] = [];
    for (const q of chapter.questions || []) {
      if (q.type === "mcq") mcqList.push(q);
      else if (q.type === "short") shortList.push(q);
      else if (q.type === "long") longList.push(q);
    }
    return { mcqs: mcqList, shorts: shortList, longs: longList };
  }, [chapter.questions]);

  const topicMap = useMemo(
    () => new Map((chapter.topics || []).map((t) => [t.id, t])),
    [chapter.topics]
  );

  const showEnglish = languageMode !== "Urdu";
  const showUrdu = languageMode !== "English";
  const hasQuestions = (chapter.questions?.length ?? 0) > 0;

  const watermarkRowCount = useMemo(() => {
    const estimatedRows = Math.max(
      3,
      Math.ceil((mcqs.length * 0.7 + shorts.length * 1.1 + longs.length * 1.6) / 4)
    );
    return Math.min(24, estimatedRows);
  }, [mcqs.length, shorts.length, longs.length]);

  const handleDownloadPdf = async () => {
    if (isExporting || !hasQuestions) return;
    setExportError(null);
    setIsExporting(true);
    setRenderSheet(true);

    try {
      await waitForNextFrames(3);
      if (typeof document !== "undefined" && document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // ignore webfont readiness errors
        }
      }

      const targetEl = sheetRef.current;
      if (!targetEl) {
        throw new Error("PDF notes sheet could not be prepared.");
      }

      await exportElementToPdf({
        element: targetEl,
        filename: buildSafePdfFilename(chapter, languageMode),
        paperSize: "a4",
        orientation: "portrait",
        marginMm: 8,
        fitToOnePage: false,
      });
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Failed to generate Chapter Notes PDF. Please try again.";
      setExportError(msg);
    } finally {
      setRenderSheet(false);
      setIsExporting(false);
    }
  };

  const fullUrlLabel = chapterUrlPath
    ? `paperwala.world${chapterUrlPath.startsWith("/") ? chapterUrlPath : `/${chapterUrlPath}`}`
    : "paperwala.world";

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleDownloadPdf}
        disabled={isExporting || !hasQuestions}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-extrabold text-xs shadow-xs transition-colors cursor-pointer ${className}`}
      >
        {isExporting ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Download className="w-3.5 h-3.5" />
        )}
        <span>
          {isExporting ? "Generating PDF..." : "Download Chapter Notes PDF"}
        </span>
      </button>

      {exportError && (
        <span
          role="alert"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700"
        >
          <AlertCircle className="w-3 h-3 shrink-0" />
          <span>{exportError}</span>
        </span>
      )}

      {/* Offscreen Print-Ready A4 Notes Sheet (mounted only during PDF capture) */}
      {renderSheet && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: "-12000px",
            top: 0,
            width: "794px",
            zIndex: -1,
            pointerEvents: "none",
            backgroundColor: "#ffffff",
          }}
        >
          <div
            ref={sheetRef}
            style={{
              position: "relative",
              width: "794px",
              backgroundColor: "#ffffff",
              color: "#0f172a",
              padding: "28px 32px 32px 32px",
              fontFamily:
                "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
              overflow: "hidden",
            }}
          >
            {/* Subtle non-irritating diagonal PAPERWALA.WORLD watermark for free users */}
            {mustShowPaperWalaWatermark && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                  userSelect: "none",
                  zIndex: 10,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-around",
                  alignItems: "center",
                  overflow: "hidden",
                }}
              >
                {Array.from({ length: watermarkRowCount }).map((_, idx) => (
                  <div
                    key={idx}
                    style={{
                      transform: "rotate(-32deg)",
                      fontSize: "48px",
                      fontWeight: 900,
                      letterSpacing: "0.22em",
                      color: "#334155",
                      opacity: 0.055,
                      whiteSpace: "nowrap",
                      padding: "80px 0",
                    }}
                  >
                    PAPERWALA.WORLD
                  </div>
                ))}
              </div>
            )}

            {/* Main Content */}
            <div style={{ position: "relative", zIndex: 1 }}>
              {/* Header */}
              <header
                style={{
                  borderBottom: "2px solid #059669",
                  paddingBottom: "14px",
                  marginBottom: "18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "11px",
                    fontWeight: 800,
                    color: "#047857",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    marginBottom: "6px",
                  }}
                >
                  <span>
                    {chapter.className} &bull; {chapter.subjectName}
                    {chapter.boardName ? ` • ${chapter.boardName}` : ""}
                  </span>
                  <span>{languageMode} Notes</span>
                </div>

                <h1
                  style={{
                    fontSize: "20px",
                    fontWeight: 900,
                    color: "#0f172a",
                    lineHeight: 1.25,
                    margin: 0,
                  }}
                >
                  Unit {chapter.number}: {chapter.title}
                </h1>

                {showUrdu && chapter.titleUr && (
                  <div style={{ marginTop: "6px" }}>
                    <UrduText
                      content={`باب ${chapter.number}: ${chapter.titleUr}`}
                      className="text-base font-bold text-emerald-900"
                    />
                  </div>
                )}

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "8px",
                    marginTop: "10px",
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#334155",
                  }}
                >
                  <span
                    style={{
                      backgroundColor: "#ecfdf5",
                      border: "1px solid #a7f3d0",
                      color: "#065f46",
                      padding: "2px 8px",
                      borderRadius: "999px",
                    }}
                  >
                    {mcqs.length} Solved MCQs
                  </span>
                  <span
                    style={{
                      backgroundColor: "#eff6ff",
                      border: "1px solid #bfdbfe",
                      color: "#1e40af",
                      padding: "2px 8px",
                      borderRadius: "999px",
                    }}
                  >
                    {shorts.length} Short Questions
                  </span>
                  <span
                    style={{
                      backgroundColor: "#faf5ff",
                      border: "1px solid #e9d5ff",
                      color: "#6b21a8",
                      padding: "2px 8px",
                      borderRadius: "999px",
                    }}
                  >
                    {longs.length} Long Questions
                  </span>
                  {chapter.courseName && (
                    <span
                      style={{
                        backgroundColor: "#f1f5f9",
                        border: "1px solid #e2e8f0",
                        color: "#475569",
                        padding: "2px 8px",
                        borderRadius: "999px",
                      }}
                    >
                      {chapter.courseName}
                    </span>
                  )}
                </div>
              </header>

              {/* Section 1: Solved MCQs */}
              {mcqs.length > 0 && (
                <section style={{ marginBottom: "22px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      backgroundColor: "#ecfdf5",
                      border: "1px solid #a7f3d0",
                      borderRadius: "8px",
                      padding: "7px 12px",
                      marginBottom: "10px",
                    }}
                  >
                    <h2
                      style={{
                        fontSize: "14px",
                        fontWeight: 900,
                        color: "#065f46",
                        margin: 0,
                      }}
                    >
                      Section A: Solved Multiple Choice Questions (MCQs) — {mcqs.length}
                    </h2>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "#047857" }}>
                      1 Mark Each
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {mcqs.map((q, idx) => {
                      const en = q.translations?.find((t) => t.language === "en");
                      const ur = q.translations?.find((t) => t.language === "ur");
                      const optsEn = Array.isArray(en?.options) ? en.options : [];
                      const optsUr = Array.isArray(ur?.options) ? ur.options : [];
                      const correctLetter = q.correct_option
                        ? String.fromCharCode(64 + q.correct_option)
                        : null;

                      return (
                        <div
                          key={q.id}
                          style={{
                            border: "1px solid #e2e8f0",
                            borderRadius: "8px",
                            padding: "10px 12px",
                            backgroundColor: "#ffffff",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: "8px",
                              marginBottom: "6px",
                              fontSize: "10px",
                              fontWeight: 800,
                            }}
                          >
                            <span style={{ color: "#0f172a" }}>
                              MCQ #{idx + 1}
                              {q.source_ref ? ` • ${q.source_ref}` : ""}
                            </span>
                            {correctLetter && (
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  color: "#065f46",
                                  backgroundColor: "#ecfdf5",
                                  border: "1px solid #a7f3d0",
                                  borderRadius: "999px",
                                  padding: "1px 8px",
                                }}
                              >
                                <CheckCircle2 style={{ width: "11px", height: "11px" }} />
                                <span>Answer: {correctLetter}</span>
                              </span>
                            )}
                          </div>

                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns:
                                showEnglish && showUrdu && en?.text && ur?.text
                                  ? "1fr 1fr"
                                  : "1fr",
                              gap: "10px",
                              marginBottom: "8px",
                            }}
                          >
                            {showEnglish && en?.text && (
                              <div
                                style={{
                                  fontSize: "12.5px",
                                  fontWeight: 700,
                                  color: "#0f172a",
                                  lineHeight: 1.45,
                                }}
                              >
                                <MathRenderer content={en.text} />
                              </div>
                            )}
                            {showUrdu && ur?.text && (
                              <UrduText
                                content={ur.text}
                                className="text-sm font-bold text-slate-900"
                              />
                            )}
                          </div>

                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr",
                              gap: "6px",
                              paddingTop: "6px",
                              borderTop: "1px solid #f1f5f9",
                            }}
                          >
                            {[0, 1, 2, 3].map((oIdx) => {
                              const optNum = oIdx + 1;
                              const letter = String.fromCharCode(65 + oIdx);
                              const isCorrect = q.correct_option === optNum;
                              const optEn = optsEn[oIdx] || "";
                              const optUr = optsUr[oIdx] || "";
                              if (!optEn && !optUr) return null;

                              return (
                                <div
                                  key={letter}
                                  style={{
                                    display: "flex",
                                    alignItems: "flex-start",
                                    justifyContent: "space-between",
                                    gap: "6px",
                                    padding: "5px 8px",
                                    borderRadius: "6px",
                                    border: isCorrect
                                      ? "1px solid #10b981"
                                      : "1px solid #e2e8f0",
                                    backgroundColor: isCorrect ? "#ecfdf5" : "#f8fafc",
                                    fontSize: "11.5px",
                                    fontWeight: isCorrect ? 700 : 500,
                                    color: isCorrect ? "#064e3b" : "#334155",
                                  }}
                                >
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "flex-start",
                                      gap: "6px",
                                    }}
                                  >
                                    <span
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: "18px",
                                        height: "18px",
                                        borderRadius: "4px",
                                        fontSize: "10px",
                                        fontWeight: 900,
                                        flexShrink: 0,
                                        backgroundColor: isCorrect ? "#059669" : "#ffffff",
                                        color: isCorrect ? "#ffffff" : "#334155",
                                        border: isCorrect ? "none" : "1px solid #cbd5e1",
                                      }}
                                    >
                                      {letter}
                                    </span>
                                    {showEnglish && optEn && (
                                      <span>
                                        <MathRenderer content={optEn} />
                                      </span>
                                    )}
                                  </div>
                                  {showUrdu && optUr && optUr !== optEn && (
                                    <UrduText
                                      content={optUr}
                                      className="text-xs text-slate-800 shrink-0"
                                    />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Section 2: Short Questions & Answers */}
              {shorts.length > 0 && (
                <section style={{ marginBottom: "22px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      backgroundColor: "#eff6ff",
                      border: "1px solid #bfdbfe",
                      borderRadius: "8px",
                      padding: "7px 12px",
                      marginBottom: "10px",
                    }}
                  >
                    <h2
                      style={{
                        fontSize: "14px",
                        fontWeight: 900,
                        color: "#1e40af",
                        margin: 0,
                      }}
                    >
                      Section B: Short Questions &amp; Answers — {shorts.length}
                    </h2>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "#1d4ed8" }}>
                      2 Marks Each
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {shorts.map((q, idx) => {
                      const en = q.translations?.find((t) => t.language === "en");
                      const ur = q.translations?.find((t) => t.language === "ur");
                      const topic = q.topic_id ? topicMap.get(q.topic_id) : undefined;
                      const hasAnswer = Boolean(
                        (showEnglish && en?.answer?.trim()) ||
                          (showUrdu && ur?.answer?.trim())
                      );

                      return (
                        <div
                          key={q.id}
                          style={{
                            border: "1px solid #e2e8f0",
                            borderRadius: "8px",
                            padding: "10px 12px",
                            backgroundColor: "#ffffff",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              fontSize: "10px",
                              fontWeight: 800,
                              color: "#475569",
                              marginBottom: "5px",
                            }}
                          >
                            <span>
                              SQ #{idx + 1}
                              {topic ? ` • ${topic.title}` : ""}
                              {q.source_ref ? ` • ${q.source_ref}` : ""}
                            </span>
                            <span>{q.marks} Marks</span>
                          </div>

                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns:
                                showEnglish && showUrdu && en?.text && ur?.text
                                  ? "1fr 1fr"
                                  : "1fr",
                              gap: "10px",
                            }}
                          >
                            {showEnglish && en?.text && (
                              <div
                                style={{
                                  fontSize: "12.5px",
                                  fontWeight: 800,
                                  color: "#0f172a",
                                  lineHeight: 1.45,
                                }}
                              >
                                <MathRenderer content={en.text} />
                              </div>
                            )}
                            {showUrdu && ur?.text && (
                              <UrduText
                                content={ur.text}
                                className="text-sm font-bold text-slate-900"
                              />
                            )}
                          </div>

                          {hasAnswer && (
                            <div
                              style={{
                                marginTop: "8px",
                                padding: "8px 10px",
                                borderRadius: "6px",
                                backgroundColor: "#f0fdf4",
                                border: "1px solid #bbf7d0",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: "10px",
                                  fontWeight: 900,
                                  color: "#065f46",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  marginBottom: "4px",
                                }}
                              >
                                Answer / حل
                              </div>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns:
                                    showEnglish && showUrdu && en?.answer && ur?.answer
                                      ? "1fr 1fr"
                                      : "1fr",
                                  gap: "10px",
                                }}
                              >
                                {showEnglish && en?.answer && (
                                  <div
                                    style={{
                                      fontSize: "11.5px",
                                      color: "#1e293b",
                                      lineHeight: 1.55,
                                      whiteSpace: "pre-line",
                                    }}
                                  >
                                    <MathRenderer content={en.answer} />
                                  </div>
                                )}
                                {showUrdu && ur?.answer && (
                                  <UrduText
                                    content={ur.answer}
                                    className="text-xs text-slate-900 whitespace-pre-line"
                                  />
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Section 3: Long Questions & Answers */}
              {longs.length > 0 && (
                <section style={{ marginBottom: "18px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      backgroundColor: "#faf5ff",
                      border: "1px solid #e9d5ff",
                      borderRadius: "8px",
                      padding: "7px 12px",
                      marginBottom: "10px",
                    }}
                  >
                    <h2
                      style={{
                        fontSize: "14px",
                        fontWeight: 900,
                        color: "#6b21a8",
                        margin: 0,
                      }}
                    >
                      Section C: Long / Detailed Questions — {longs.length}
                    </h2>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "#7e22ce" }}>
                      Detailed Board Questions
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {longs.map((q, idx) => {
                      const en = q.translations?.find((t) => t.language === "en");
                      const ur = q.translations?.find((t) => t.language === "ur");
                      const topic = q.topic_id ? topicMap.get(q.topic_id) : undefined;
                      const hasAnswer = Boolean(
                        (showEnglish && en?.answer?.trim()) ||
                          (showUrdu && ur?.answer?.trim())
                      );

                      return (
                        <div
                          key={q.id}
                          style={{
                            border: "1px solid #e2e8f0",
                            borderRadius: "8px",
                            padding: "10px 12px",
                            backgroundColor: "#ffffff",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              fontSize: "10px",
                              fontWeight: 800,
                              color: "#475569",
                              marginBottom: "5px",
                            }}
                          >
                            <span>
                              LQ #{idx + 1}
                              {topic ? ` • ${topic.title}` : ""}
                              {q.source_ref ? ` • ${q.source_ref}` : ""}
                            </span>
                            <span>{q.marks} Marks</span>
                          </div>

                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns:
                                showEnglish && showUrdu && en?.text && ur?.text
                                  ? "1fr 1fr"
                                  : "1fr",
                              gap: "10px",
                            }}
                          >
                            {showEnglish && en?.text && (
                              <div
                                style={{
                                  fontSize: "13px",
                                  fontWeight: 800,
                                  color: "#0f172a",
                                  lineHeight: 1.45,
                                }}
                              >
                                <MathRenderer content={en.text} />
                              </div>
                            )}
                            {showUrdu && ur?.text && (
                              <UrduText
                                content={ur.text}
                                className="text-sm font-bold text-slate-900"
                              />
                            )}
                          </div>

                          {hasAnswer && (
                            <div
                              style={{
                                marginTop: "8px",
                                padding: "8px 10px",
                                borderRadius: "6px",
                                backgroundColor: "#f0fdf4",
                                border: "1px solid #bbf7d0",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: "10px",
                                  fontWeight: 900,
                                  color: "#065f46",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  marginBottom: "4px",
                                }}
                              >
                                Detailed Solution / تفصیلی جواب
                              </div>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns:
                                    showEnglish && showUrdu && en?.answer && ur?.answer
                                      ? "1fr 1fr"
                                      : "1fr",
                                  gap: "10px",
                                }}
                              >
                                {showEnglish && en?.answer && (
                                  <div
                                    style={{
                                      fontSize: "11.5px",
                                      color: "#1e293b",
                                      lineHeight: 1.55,
                                      whiteSpace: "pre-line",
                                    }}
                                  >
                                    <MathRenderer content={en.answer} />
                                  </div>
                                )}
                                {showUrdu && ur?.answer && (
                                  <UrduText
                                    content={ur.answer}
                                    className="text-xs text-slate-900 whitespace-pre-line"
                                  />
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Footer */}
              {mustShowPaperWalaWatermark && (
                <footer
                  style={{
                    marginTop: "18px",
                    paddingTop: "10px",
                    borderTop: "1px solid #cbd5e1",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "10.5px",
                    fontWeight: 700,
                    color: "#475569",
                  }}
                >
                  <span>Created with PaperWala.world</span>
                  <span>{fullUrlLabel}</span>
                </footer>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

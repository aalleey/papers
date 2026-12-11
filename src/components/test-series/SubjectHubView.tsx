"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Crown,
  FileText,
  Layers,
  ListChecks,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";
import type { TestSeriesTypeId } from "@/lib/types";
import type { ResolvedTestSeriesAccess } from "@/lib/test-series/permissions";
import type {
  QuestionsApiResponse,
  TestSeriesClassInfo,
  TestSeriesPaperData,
  TestSeriesSubject,
} from "@/lib/test-series/types";
import { getDemoQuestions } from "@/lib/test-series/catalog-data";

export interface SubjectHubViewProps {
  classInfo: TestSeriesClassInfo;
  subject: TestSeriesSubject;
  initialTab?: "tests" | "syllabus";
  access: ResolvedTestSeriesAccess;
  onNavigate: (hash: string) => void;
  onOpenPaper: (paper: TestSeriesPaperData) => void;
  onOpenPlans: () => void;
}

export function SubjectHubView({
  classInfo,
  subject,
  initialTab = "tests",
  access,
  onNavigate,
  onOpenPaper,
  onOpenPlans,
}: SubjectHubViewProps) {
  const [activeTab, setActiveTab] = useState<"tests" | "syllabus">(initialTab);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  const launchFreeTest = async (
    key: string,
    title: string,
    urduTitle: string,
    modeLabel: string,
    chapters: number[],
    counts = { mcq: 10, short: 6, long: 2 }
  ) => {
    setLoadingKey(key);
    try {
      const params = new URLSearchParams({
        subjectKey: subject.key,
        chapters: chapters.join(","),
        mcq: String(counts.mcq),
        short: String(counts.short),
        long: String(counts.long),
      });
      const res = await fetch(`/api/test-series/questions?${params.toString()}`);
      let data: QuestionsApiResponse | null = null;
      if (res.ok) {
        data = (await res.json()) as QuestionsApiResponse;
      }
      const fallback = getDemoQuestions(subject.key, chapters, counts);
      const mcqs = data?.mcqs?.length ? data.mcqs : fallback.mcqs;
      const shorts = data?.shorts?.length ? data.shorts : fallback.shorts;
      const longs = data?.longs?.length ? data.longs : fallback.longs;

      const totalMarks =
        mcqs.reduce((s, q) => s + q.marks, 0) +
        shorts.reduce((s, q) => s + q.marks, 0) +
        longs.reduce((s, q) => s + q.marks, 0);

      const paper: TestSeriesPaperData = {
        id: `ts-${subject.key}-${key}-${Date.now()}`,
        title,
        urduTitle,
        classId: classInfo.id,
        classLabel: classInfo.label,
        subjectKey: subject.key,
        subjectName: subject.name,
        subjectUrduName: subject.urduName,
        modeLabel,
        paperCode: String(1000 + ((chapters[0] || 1) * 137) % 8999),
        totalMarks,
        durationMinutes: counts.long > 0 ? 60 : 30,
        createdAt: new Date().toISOString(),
        isDemo: true,
        chaptersIncluded: chapters,
        mcqs,
        shorts,
        longs,
      };
      onOpenPaper(paper);
    } catch {
      const fallback = getDemoQuestions(subject.key, chapters, counts);
      const totalMarks =
        fallback.mcqs.reduce((s, q) => s + q.marks, 0) +
        fallback.shorts.reduce((s, q) => s + q.marks, 0) +
        fallback.longs.reduce((s, q) => s + q.marks, 0);
      onOpenPaper({
        id: `ts-${subject.key}-${key}-${Date.now()}`,
        title,
        urduTitle,
        classId: classInfo.id,
        classLabel: classInfo.label,
        subjectKey: subject.key,
        subjectName: subject.name,
        subjectUrduName: subject.urduName,
        modeLabel,
        paperCode: "1042",
        totalMarks,
        durationMinutes: 60,
        createdAt: new Date().toISOString(),
        isDemo: true,
        chaptersIncluded: chapters,
        mcqs: fallback.mcqs,
        shorts: fallback.shorts,
        longs: fallback.longs,
      });
    } finally {
      setLoadingKey(null);
    }
  };

  // Group chapters into pairs for "2 chapters" series
  const chapterPairs: Array<{ label: string; chapters: number[]; isFree: boolean }> = [];
  for (let i = 0; i < subject.chapters.length; i += 2) {
    const c1 = subject.chapters[i];
    const c2 = subject.chapters[i + 1];
    const nums = c2 ? [c1.number, c2.number] : [c1.number];
    chapterPairs.push({
      label: c2 ? `Chapters ${c1.number} & ${c2.number}` : `Chapter ${c1.number}`,
      chapters: nums,
      isFree: nums.every((n) =>
        access.canAccessChapter(classInfo.id, subject.key, n, "two_chapters")
      ),
    });
  }

  return (
    <div className="space-y-6">
      {/* Subject Hero Banner */}
      <section className="ts-hero">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/15 text-white border border-white/20">
              <span>{classInfo.label}</span>
              <span>&bull;</span>
              <span>{subject.chapters.length} Chapters</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-2xl">{subject.icon}</span>
              <h1 className="text-2xl sm:text-3xl font-black text-white m-0">
                {subject.name}
              </h1>
              <span className="ts-urdu text-xl sm:text-2xl text-amber-200 font-bold">
                {subject.urduName}
              </span>
            </div>
            {subject.syllabusNotes && (
              <p className="text-xs sm:text-sm text-white/80 m-0">{subject.syllabusNotes}</p>
            )}
          </div>

          <div className="ts-tabs shrink-0" role="tablist" aria-label="Subject Sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "tests"}
              onClick={() => setActiveTab("tests")}
              className={`ts-tab ${activeTab === "tests" ? "active" : ""}`}
            >
              Tests
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "syllabus"}
              onClick={() => setActiveTab("syllabus")}
              className={`ts-tab ${activeTab === "syllabus" ? "active" : ""}`}
            >
              Syllabus division
            </button>
          </div>
        </div>
      </section>

      {activeTab === "tests" ? (
        <div className="space-y-7">
          {/* Quick Entry Cards: Create Your Own Test + MCQ Tests */}
          <div className="ts-grid-2">
            <button
              type="button"
              onClick={() => onNavigate(`${subject.key}-make`)}
              className="ts-card ts-card-interactive text-left flex items-start justify-between gap-3"
              style={{ background: "var(--ts-accent-soft)", borderColor: "var(--ts-accent)" }}
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" style={{ color: "var(--ts-accent)" }} />
                  <span className="text-base font-black" style={{ color: "var(--ts-ink)" }}>
                    Create your own test
                  </span>
                  <span className="ts-badge ts-badge-free">Ch 1–2 Free</span>
                </div>
                <p className="text-xs m-0" style={{ color: "var(--ts-ink-2)" }}>
                  Pick single chapter, multiple chapters, half book, or full book with custom MCQ/Short/Long counts.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0 mt-1" style={{ color: "var(--ts-accent)" }} />
            </button>

            <button
              type="button"
              onClick={() => onNavigate(`${subject.key}-mcq`)}
              className="ts-card ts-card-interactive text-left flex items-start justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <ListChecks className="w-4 h-4" style={{ color: "var(--ts-ok)" }} />
                  <span className="text-base font-black" style={{ color: "var(--ts-ink)" }}>
                    MCQ tests
                  </span>
                  <span className="ts-badge ts-badge-free">OMR + Key</span>
                </div>
                <p className="text-xs m-0" style={{ color: "var(--ts-muted)" }}>
                  Chapter-wise (15 MCQs) &amp; multi-chapter (up to 30 MCQs) with paper codes &amp; bubble sheets.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0 mt-1" style={{ color: "var(--ts-accent)" }} />
            </button>
          </div>

          {/* Test Series with Schedule */}
          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-black m-0" style={{ color: "var(--ts-ink)" }}>
                Test series with schedule
              </h2>
              <p className="text-xs m-0 mt-0.5" style={{ color: "var(--ts-muted)" }}>
                Ready-made board-pattern tests. Chapters 1 &amp; 2 are free to open and print in the demo.
              </p>
            </div>

            {/* 1. Chapter-wise */}
            <div className="ts-card space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-extrabold text-sm" style={{ color: "var(--ts-ink)" }}>
                  <FileText className="w-4 h-4" style={{ color: "var(--ts-accent)" }} />
                  <span>Chapter-wise tests</span>
                </div>
                <span className="text-xs font-semibold" style={{ color: "var(--ts-muted)" }}>
                  {subject.chapters.length} tests
                </span>
              </div>

              <div className="ts-grid-3">
                {subject.chapters.map((ch) => {
                  const key = `ch-${ch.number}`;
                  const isLoading = loadingKey === key;
                  const canOpen = access.canAccessChapter(
                    classInfo.id,
                    subject.key,
                    ch.number,
                    "chapter_wise"
                  );
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        if (!canOpen) {
                          onOpenPlans();
                          return;
                        }
                        launchFreeTest(
                          key,
                          `${subject.name} — Chapter ${ch.number}: ${ch.title}`,
                          ch.urduTitle,
                          `Chapter ${ch.number} Test`,
                          [ch.number]
                        );
                      }}
                      className="ts-card ts-card-interactive p-3.5 text-left flex flex-col justify-between gap-2"
                      style={{ background: "var(--ts-bg)" }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black" style={{ color: "var(--ts-accent)" }}>
                          Chapter {ch.number}
                        </span>
                        {canOpen ? (
                          <span className="ts-badge ts-badge-free">
                            {access.isPro && !ch.isFree ? "Unlocked" : "Free"}
                          </span>
                        ) : (
                          <span className="ts-badge ts-badge-pro">
                            <Lock className="w-3 h-3" />
                            <span>Pro</span>
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-bold line-clamp-2" style={{ color: "var(--ts-ink)" }}>
                        {ch.title}
                      </div>
                      <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--ts-muted)" }}>
                        <span className="ts-urdu truncate">{ch.urduTitle}</span>
                        {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. 2-Chapters Series */}
            <div className="ts-card space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-extrabold text-sm" style={{ color: "var(--ts-ink)" }}>
                  <Layers className="w-4 h-4" style={{ color: "var(--ts-accent)" }} />
                  <span>2 chapters combined tests</span>
                </div>
                <span className="text-xs font-semibold" style={{ color: "var(--ts-muted)" }}>
                  {chapterPairs.length} tests
                </span>
              </div>

              <div className="ts-grid-3">
                {chapterPairs.map((pair, idx) => {
                  const key = `pair-${idx}`;
                  const isLoading = loadingKey === key;
                  return (
                    <button
                      key={pair.label}
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        if (!pair.isFree) {
                          onOpenPlans();
                          return;
                        }
                        launchFreeTest(
                          key,
                          `${subject.name} — ${pair.label} Combined Test`,
                          subject.urduName,
                          "2-Chapter Test",
                          pair.chapters,
                          { mcq: 12, short: 8, long: 2 }
                        );
                      }}
                      className="ts-card ts-card-interactive p-3.5 text-left flex items-center justify-between gap-2"
                      style={{ background: "var(--ts-bg)" }}
                    >
                      <div>
                        <div className="text-xs font-black" style={{ color: "var(--ts-ink)" }}>
                          {pair.label}
                        </div>
                        <div className="text-[11px]" style={{ color: "var(--ts-muted)" }}>
                          12 MCQs &bull; 8 Short &bull; 2 Long
                        </div>
                      </div>
                      {pair.isFree ? (
                        <span className="ts-badge ts-badge-free">
                          {isLoading ? "..." : "Free"}
                        </span>
                      ) : (
                        <span className="ts-badge ts-badge-pro">
                          <Lock className="w-3 h-3" />
                          <span>Pro</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Quarter Book, Half Book & Full Book */}
            <div className="ts-grid-3">
              {(
                [
                  {
                    seriesType: "quarter_book" as TestSeriesTypeId,
                    title: "Quarter book",
                    desc: "4 quarterly tests covering 25% syllabus each with board pairing.",
                    badge: "4 Tests • Pro",
                    chapters: subject.chapters.slice(0, Math.max(1, Math.ceil(subject.chapters.length / 4))).map((c) => c.number),
                    counts: { mcq: 12, short: 8, long: 2 },
                  },
                  {
                    seriesType: "half_book" as TestSeriesTypeId,
                    title: "Half book",
                    desc: "First half & second half book exams (50% syllabus each).",
                    badge: "2 Tests • Pro",
                    chapters: subject.chapters.slice(0, Math.max(1, Math.ceil(subject.chapters.length / 2))).map((c) => c.number),
                    counts: { mcq: 15, short: 10, long: 3 },
                  },
                  {
                    seriesType: "full_book" as TestSeriesTypeId,
                    title: "Full book",
                    desc: "Complete annual board-pattern model papers with OMR & Key.",
                    badge: "Full Marks • Pro",
                    chapters: subject.chapters.map((c) => c.number),
                    counts: { mcq: 15, short: 12, long: 3 },
                  },
                ] as const
              ).map((tier) => {
                const canOpenTier = access.canAccessSeriesType(
                  classInfo.id,
                  subject.key,
                  tier.seriesType
                );
                return (
                  <button
                    key={tier.title}
                    type="button"
                    disabled={loadingKey === tier.seriesType}
                    onClick={() => {
                      if (!canOpenTier) {
                        onOpenPlans();
                        return;
                      }
                      launchFreeTest(
                        tier.seriesType,
                        `${subject.name} — ${tier.title} Exam`,
                        subject.urduName,
                        tier.title,
                        tier.chapters,
                        tier.counts
                      );
                    }}
                    className="ts-card ts-card-interactive text-left flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black" style={{ color: "var(--ts-ink)" }}>
                        {tier.title}
                      </span>
                      {canOpenTier ? (
                        <span className="ts-badge ts-badge-free">Unlocked</span>
                      ) : (
                        <span className="ts-badge ts-badge-pro">
                          <Crown className="w-3 h-3" />
                          <span>Pro</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs m-0" style={{ color: "var(--ts-muted)" }}>
                      {tier.desc}
                    </p>
                    <div className="text-[11px] font-bold" style={{ color: "var(--ts-accent)" }}>
                      {canOpenTier ? `Generate ${tier.title} →` : `${tier.badge} →`}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        /* Syllabus Division Tab */
        <div className="space-y-5">
          {subject.quarterSplit && subject.quarterSplit.length > 0 && (
            <div className="ts-card space-y-3">
              <h2 className="text-base font-black m-0" style={{ color: "var(--ts-ink)" }}>
                Quarter &amp; Half-Book Division
              </h2>
              <div className="ts-grid-2">
                {subject.quarterSplit.map((qText, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl text-xs font-semibold flex items-center gap-2.5"
                    style={{ background: "var(--ts-bg)", border: "1px solid var(--ts-line)" }}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "var(--ts-ok)" }} />
                    <span style={{ color: "var(--ts-ink)" }}>{qText}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="ts-card overflow-x-auto">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-base font-black m-0 flex items-center gap-2" style={{ color: "var(--ts-ink)" }}>
                <BookOpen className="w-4 h-4" style={{ color: "var(--ts-accent)" }} />
                <span>Chapter-wise Syllabus Breakdown</span>
              </h2>
              <span className="ts-badge ts-badge-accent">{subject.code}</span>
            </div>

            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr style={{ borderBottom: "2px solid var(--ts-line)", color: "var(--ts-muted)" }}>
                  <th className="py-2.5 px-3 font-extrabold">Ch #</th>
                  <th className="py-2.5 px-3 font-extrabold">Chapter Title (English &amp; Urdu)</th>
                  <th className="py-2.5 px-3 font-extrabold">Key Topics</th>
                  <th className="py-2.5 px-3 font-extrabold">Weightage</th>
                  <th className="py-2.5 px-3 font-extrabold text-right">Access</th>
                </tr>
              </thead>
              <tbody>
                {subject.chapters.map((ch) => (
                  <tr
                    key={ch.id}
                    style={{ borderBottom: "1px solid var(--ts-line)", color: "var(--ts-ink)" }}
                  >
                    <td className="py-2.5 px-3 font-black" style={{ color: "var(--ts-accent)" }}>
                      {ch.number}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-bold">{ch.title}</div>
                      <div className="ts-urdu text-xs" style={{ color: "var(--ts-muted)" }}>
                        {ch.urduTitle}
                      </div>
                    </td>
                    <td className="py-2.5 px-3" style={{ color: "var(--ts-ink-2)" }}>
                      {ch.topics?.length ? ch.topics.join(", ") : "Complete chapter SLOs & exercise"}
                    </td>
                    <td className="py-2.5 px-3 font-semibold">
                      {ch.weightage || "Board Standard"}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {ch.isFree ? (
                        <span className="ts-badge ts-badge-free">Free Demo</span>
                      ) : (
                        <span className="ts-badge ts-badge-pro">Pro</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

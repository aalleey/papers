"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  ChevronLeft,
  FileText,
  Lock,
  Printer,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { SCHEDULE_PATTERNS } from "@/lib/test-series/catalog-data";
import type {
  SchedulePatternId,
  TestSeriesClassInfo,
  TestSeriesSubject,
} from "@/lib/test-series/types";
import type { ResolvedTestSeriesAccess } from "@/lib/test-series/permissions";

export interface ScheduleBuilderViewProps {
  classInfo: TestSeriesClassInfo;
  subjects: TestSeriesSubject[];
  access?: ResolvedTestSeriesAccess;
  onNavigate?: (hash: string) => void;
  onOpenPlans: () => void;
  onBack?: () => void;
}

interface ScheduleRow {
  testNumber: number;
  dateStr: string;
  dayStr: string;
  subjectName: string;
  subjectUrdu: string;
  scopeEn: string;
  scopeUr: string;
  marks: number;
}

function toIsoDate(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatReadableDate(d: Date): { dateStr: string; dayStr: string } {
  return {
    dateStr: d.toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    dayStr: d.toLocaleDateString("en-PK", { weekday: "short" }),
  };
}

export function ScheduleBuilderView({
  classInfo,
  subjects,
  access,
  onNavigate,
  onOpenPlans,
  onBack,
}: ScheduleBuilderViewProps) {
  const isPro = Boolean(access?.isPro);
  const canExportWord = Boolean(access?.canExportWord);
  const canCustomBranding = Boolean(access?.canCustomBranding);

  const handleBack = () => {
    if (onBack) onBack();
    else onNavigate?.(`#${classInfo.id}`);
  };
  const [patternId, setPatternId] = useState<SchedulePatternId>("daily-alternate");
  const [selectedSubjectKeys, setSelectedSubjectKeys] = useState<string[]>(() =>
    subjects.slice(0, 6).map((s) => s.key)
  );
  const [startDate, setStartDate] = useState<string>(() => toIsoDate(new Date()));
  const [excludeSundays, setExcludeSundays] = useState(true);
  const [excludeSaturdays, setExcludeSaturdays] = useState(false);
  const [holidayDatesRaw, setHolidayDatesRaw] = useState("");
  const [zoom, setZoom] = useState(100);
  const [generated, setGenerated] = useState(true);

  const selectedPattern = useMemo(
    () => SCHEDULE_PATTERNS.find((p) => p.id === patternId) || SCHEDULE_PATTERNS[0],
    [patternId]
  );

  const toggleSubject = (key: string) => {
    setSelectedSubjectKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const rows: ScheduleRow[] = useMemo(() => {
    if (!generated || selectedSubjectKeys.length === 0) return [];
    const activeSubjects = subjects.filter((s) => selectedSubjectKeys.includes(s.key));
    if (activeSubjects.length === 0) return [];

    const holidays = new Set(
      holidayDatesRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    );

    const isBlockedDay = (d: Date) => {
      const dow = d.getDay();
      if (excludeSundays && dow === 0) return true;
      if (excludeSaturdays && dow === 6) return true;
      if (holidays.has(toIsoDate(d))) return true;
      return false;
    };

    const maxChapters = Math.max(...activeSubjects.map((s) => s.chapters.length), 1);
    const result: ScheduleRow[] = [];
    if (!startDate) return [];
    const cursor = new Date(`${startDate}T09:00:00`);
    if (Number.isNaN(cursor.getTime())) return [];

    let testNum = 1;
    for (let chIdx = 0; chIdx < maxChapters; chIdx++) {
      for (const sub of activeSubjects) {
        const ch = sub.chapters[chIdx];
        if (!ch) continue;
        while (isBlockedDay(cursor)) {
          cursor.setDate(cursor.getDate() + 1);
        }
        const { dateStr, dayStr } = formatReadableDate(cursor);
        result.push({
          testNumber: testNum++,
          dateStr,
          dayStr,
          subjectName: sub.name,
          subjectUrdu: sub.urduName,
          scopeEn: `Ch ${ch.number}: ${ch.title}`,
          scopeUr: ch.urduTitle ? `باب ${ch.number}: ${ch.urduTitle}` : "",
          marks: 40,
        });
        cursor.setDate(cursor.getDate() + selectedPattern.daysBetweenTests);
      }
    }

    return result;
  }, [
    generated,
    selectedSubjectKeys,
    subjects,
    startDate,
    excludeSundays,
    excludeSaturdays,
    holidayDatesRaw,
    selectedPattern.daysBetweenTests,
  ]);

  const pages = useMemo(() => {
    const perPage = 16;
    const chunks: ScheduleRow[][] = [];
    for (let i = 0; i < rows.length; i += perPage) {
      chunks.push(rows.slice(i, i + perPage));
    }
    return chunks;
  }, [rows]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="ts-no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <button type="button" onClick={handleBack} className="ts-btn ts-btn-ghost mb-2 px-2 py-1 text-xs">
            <ChevronLeft className="w-4 h-4" />
            <span>Back to {classInfo.shortLabel}</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-extrabold" style={{ color: "var(--ts-ink)" }}>
            {classInfo.shortLabel} Test Schedule Builder
          </h1>
          <p className="text-xs sm:text-sm" style={{ color: "var(--ts-muted)" }}>
            Configure your academy&apos;s 3-step bilingual test series timetable and print A4 schedules for free.
          </p>
        </div>
        <span className="ts-badge ts-badge-free">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isPro ? "Pro Schedule" : "Free PDF Schedule"}</span>
        </span>
      </div>

      {/* 3-Step Configuration Card */}
      <div className="ts-no-print ts-card space-y-5">
        {/* Step 1: Pattern */}
        <div className="space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: "var(--ts-accent)" }}>
            Step 1 · Choose Schedule Pattern
          </div>
          <div className="ts-grid-2">
            {SCHEDULE_PATTERNS.map((pat) => {
              const active = pat.id === patternId;
              return (
                <button
                  key={pat.id}
                  type="button"
                  onClick={() => setPatternId(pat.id)}
                  className="ts-card ts-card-interactive text-left flex items-start justify-between gap-3"
                  style={{
                    borderColor: active ? "var(--ts-accent)" : "var(--ts-line)",
                    background: active ? "var(--ts-accent-soft)" : "var(--ts-card)",
                  }}
                >
                  <div className="space-y-1">
                    <div className="font-bold text-sm" style={{ color: "var(--ts-ink)" }}>
                      {pat.title}
                    </div>
                    <div className="text-xs" style={{ color: "var(--ts-muted)" }}>
                      {pat.subtitle}
                    </div>
                  </div>
                  <span className="ts-badge ts-badge-accent shrink-0">{pat.badge}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Subjects */}
        <div className="space-y-2.5 pt-4" style={{ borderTop: "1px solid var(--ts-line)" }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: "var(--ts-accent)" }}>
              Step 2 · Toggle Subjects ({selectedSubjectKeys.length}/{subjects.length})
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedSubjectKeys(subjects.map((s) => s.key))}
                className="ts-btn ts-btn-ghost text-xs py-1 px-2"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => setSelectedSubjectKeys([])}
                className="ts-btn ts-btn-ghost text-xs py-1 px-2"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {subjects.map((sub) => {
              const checked = selectedSubjectKeys.includes(sub.key);
              return (
                <button
                  key={sub.key}
                  type="button"
                  onClick={() => toggleSubject(sub.key)}
                  className="ts-btn text-xs py-2 px-3"
                  style={{
                    background: checked ? "var(--ts-accent)" : "var(--ts-bg)",
                    color: checked ? "#ffffff" : "var(--ts-ink)",
                    borderColor: checked ? "var(--ts-accent)" : "var(--ts-line)",
                  }}
                >
                  {checked && <Check className="w-3.5 h-3.5" />}
                  <span>{sub.icon}</span>
                  <span>{sub.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Start Date & Exclusions */}
        <div className="space-y-3 pt-4" style={{ borderTop: "1px solid var(--ts-line)" }}>
          <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: "var(--ts-accent)" }}>
            Step 3 · Start Date &amp; Holiday Exclusions
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs font-bold mb-1" style={{ color: "var(--ts-ink-2)" }}>
                First Test Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm font-semibold"
                  style={{
                    background: "var(--ts-bg)",
                    color: "var(--ts-ink)",
                    border: "1px solid var(--ts-line)",
                  }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1" style={{ color: "var(--ts-ink-2)" }}>
                Exclude Holidays (YYYY-MM-DD, comma-separated)
              </label>
              <input
                type="text"
                value={holidayDatesRaw}
                onChange={(e) => setHolidayDatesRaw(e.target.value)}
                placeholder="e.g. 2027-03-23, 2027-05-01"
                className="w-full px-3 py-2 rounded-lg text-sm"
                style={{
                  background: "var(--ts-bg)",
                  color: "var(--ts-ink)",
                  border: "1px solid var(--ts-line)",
                }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 py-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={excludeSundays}
                  onChange={(e) => setExcludeSundays(e.target.checked)}
                />
                <span>Skip Sundays</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={excludeSaturdays}
                  onChange={(e) => setExcludeSaturdays(e.target.checked)}
                />
                <span>Skip Saturdays</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs font-semibold" style={{ color: "var(--ts-muted)" }}>
              {rows.length} scheduled tests across {pages.length} A4 page{pages.length === 1 ? "" : "s"}
            </span>
            <button
              type="button"
              disabled={selectedSubjectKeys.length === 0}
              onClick={() => setGenerated(true)}
              className="ts-btn ts-btn-primary"
            >
              <Calendar className="w-4 h-4" />
              <span>Make schedule</span>
            </button>
          </div>
        </div>
      </div>

      {/* Preview Controls */}
      {pages.length > 0 && (
        <>
          <div className="ts-no-print flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(60, z - 10))}
                className="ts-btn ts-btn-outline py-1.5 px-2.5"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold tabular-nums px-2">{zoom}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(130, z + 10))}
                className="ts-btn ts-btn-outline py-1.5 px-2.5"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button type="button" onClick={() => window.print()} className="ts-btn ts-btn-pdf">
                <Printer className="w-4 h-4" />
                <span>{isPro ? "Print / PDF" : "Print / PDF (Free)"}</span>
              </button>
              {canExportWord ? (
                <button type="button" onClick={() => window.print()} className="ts-btn ts-btn-word">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Word (.docx)</span>
                </button>
              ) : (
                <button type="button" onClick={onOpenPlans} className="ts-btn ts-btn-word">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Word (.docx) · Pro</span>
                </button>
              )}
            </div>
          </div>

          {/* Multi-Page A4 Preview Desk */}
          <div className="ts-paper-desk space-y-6">
            {pages.map((pageRows, pageIdx) => (
              <div
                key={pageIdx}
                className="ts-a4-sheet"
                style={{
                  transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
                  transformOrigin: "top center",
                }}
              >
                {/* Free Sample Institute Header */}
                <div className="border-b-2 border-slate-900 pb-3 mb-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg border-2 border-dashed border-slate-400 flex items-center justify-center text-[10px] font-bold text-slate-500 text-center leading-tight">
                      LOGO
                    </div>
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-amber-700">
                        {isPro || canCustomBranding
                          ? "PAPERWALA TEST SERIES 2027"
                          : "FREE SAMPLE · PAPERWALA TEST SERIES 2027"}
                      </div>
                      <h2 className="text-lg font-black text-slate-900">
                        Your Academy / School Name
                      </h2>
                      <p className="text-[11px] text-slate-600">
                        Campus Address &amp; Contact Number · {classInfo.label} ({selectedPattern.title})
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="ts-urdu text-base font-bold text-slate-900">
                      امتحانی شیڈول 2027
                    </div>
                    <div className="text-[11px] font-bold text-slate-600">
                      Page {pageIdx + 1} of {pages.length}
                    </div>
                  </div>
                </div>

                {/* Bilingual Schedule Table */}
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 border border-slate-400">
                      <th className="py-2 px-2 border border-slate-300 text-left w-12">Test #</th>
                      <th className="py-2 px-2 border border-slate-300 text-left w-28">Date / Day</th>
                      <th className="py-2 px-2 border border-slate-300 text-left">Subject</th>
                      <th className="py-2 px-2 border border-slate-300 text-left">Syllabus (English)</th>
                      <th className="py-2 px-2 border border-slate-300 text-right ts-urdu">نصاب (اردو)</th>
                      <th className="py-2 px-2 border border-slate-300 text-center w-14">Marks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.map((r) => (
                      <tr key={r.testNumber} className="border border-slate-300">
                        <td className="py-1.5 px-2 border border-slate-300 font-bold text-center">
                          T-{String(r.testNumber).padStart(2, "0")}
                        </td>
                        <td className="py-1.5 px-2 border border-slate-300 whitespace-nowrap">
                          <div className="font-bold">{r.dateStr}</div>
                          <div className="text-[10px] text-slate-600">{r.dayStr}</div>
                        </td>
                        <td className="py-1.5 px-2 border border-slate-300 font-bold">
                          <div>{r.subjectName}</div>
                          <div className="ts-urdu text-[11px] text-slate-600">{r.subjectUrdu}</div>
                        </td>
                        <td className="py-1.5 px-2 border border-slate-300 font-medium">
                          {r.scopeEn}
                        </td>
                        <td className="py-1.5 px-2 border border-slate-300 text-right ts-urdu text-xs">
                          {r.scopeUr || "—"}
                        </td>
                        <td className="py-1.5 px-2 border border-slate-300 text-center font-bold">
                          {r.marks}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-4 pt-2 border-t border-slate-300 flex items-center justify-between text-[10px] text-slate-500">
                  <span>Generated with PaperWala Test Series 2027</span>
                  <span>
                    {isPro || canCustomBranding
                      ? "Official Test Schedule"
                      : "Upgrade to Pro to add your custom logo & Word export"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {rows.length === 0 && (
        <div className="ts-card text-center py-10 space-y-2">
          <FileText className="w-8 h-8 mx-auto" style={{ color: "var(--ts-muted)" }} />
          <p className="text-sm font-bold" style={{ color: "var(--ts-ink)" }}>
            Select at least one subject above to build your test schedule.
          </p>
        </div>
      )}
    </div>
  );
}

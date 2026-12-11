"use client";

import React from "react";
import { ArrowRight, BookOpen, CalendarDays, Crown, Layers, Lock } from "lucide-react";
import type { ResolvedTestSeriesAccess } from "@/lib/test-series/permissions";
import type { TestSeriesClassInfo, TestSeriesSubject } from "@/lib/test-series/types";

export interface ClassHubViewProps {
  classInfo: TestSeriesClassInfo;
  subjects: TestSeriesSubject[];
  access: ResolvedTestSeriesAccess;
  onNavigate: (hash: string) => void;
  onOpenPlans: () => void;
}

export function ClassHubView({
  classInfo,
  subjects,
  access,
  onNavigate,
}: ClassHubViewProps) {
  return (
    <div className="space-y-7">
      {/* Dark Navy Class Summary Banner */}
      <section className="ts-hero">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/15 text-white border border-white/20">
              <span>{classInfo.boardNote}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white m-0">
              {classInfo.label} &mdash; Test Series 2027
            </h1>
            <p className="text-xs sm:text-sm text-white/80 m-0">
              {subjects.length} subjects &bull; {classInfo.totalChapters} chapters &bull;{" "}
              {classInfo.freeTestsCount} free demo tests ready to print
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(`${classInfo.id}-schedule`)}
              className="ts-btn bg-white text-[#12224a] hover:bg-amber-100 font-extrabold"
            >
              <CalendarDays className="w-4 h-4" />
              <span>Test schedule</span>
            </button>
          </div>
        </div>
      </section>

      {/* Test Schedule Entry Card */}
      <section>
        <button
          type="button"
          onClick={() => onNavigate(`${classInfo.id}-schedule`)}
          className="ts-card ts-card-interactive w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{ background: "var(--ts-accent-soft)", borderColor: "var(--ts-accent)" }}
        >
          <div className="flex items-start gap-3.5">
            <span
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
              style={{ background: "var(--ts-accent)" }}
            >
              <CalendarDays className="w-5 h-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base sm:text-lg font-black" style={{ color: "var(--ts-ink)" }}>
                  Test schedule builder
                </span>
                <span className="ts-badge ts-badge-free">Free A4 Print</span>
              </div>
              <p className="text-xs sm:text-sm m-0 mt-1" style={{ color: "var(--ts-ink-2)" }}>
                Choose 1 of 4 schedule patterns, toggle subjects, set your start date, and generate a bilingual A4 date-sheet.
              </p>
            </div>
          </div>

          <span className="ts-btn ts-btn-primary shrink-0">
            <span>Make schedule</span>
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </section>

      {/* Ready Test Series (Subject List) */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black m-0" style={{ color: "var(--ts-ink)" }}>
              Ready test series
            </h2>
            <p className="text-xs sm:text-sm m-0 mt-0.5" style={{ color: "var(--ts-muted)" }}>
              Select any subject to open chapter-wise tests, custom test builder, MCQ bank, and syllabus division.
            </p>
          </div>
          <span className="ts-badge ts-badge-accent">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{subjects.length} Subjects</span>
          </span>
        </div>

        <div className="ts-grid-3">
          {subjects.map((sub) => {
            const freeChapters = sub.chapters.filter((ch) => ch.isFree).length;
            const subjectProUnlocked = access.isPro && access.canAccessSubject(classInfo.id, sub.key);
            return (
              <button
                key={sub.key}
                type="button"
                onClick={() => onNavigate(sub.key)}
                className="ts-card ts-card-interactive text-left w-full flex flex-col justify-between gap-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                      style={{ background: "var(--ts-accent-soft)" }}
                    >
                      {sub.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="font-black text-sm sm:text-base truncate" style={{ color: "var(--ts-ink)" }}>
                        {sub.name}
                      </div>
                      <div className="ts-urdu text-sm font-bold truncate" style={{ color: "var(--ts-ink-2)" }}>
                        {sub.urduName}
                      </div>
                    </div>
                  </div>
                  {subjectProUnlocked ? (
                    <span className="ts-badge ts-badge-pro shrink-0">
                      <Crown className="w-3 h-3" />
                      <span>Pro</span>
                    </span>
                  ) : access.isPro ? (
                    <span className="ts-badge ts-badge-accent shrink-0">
                      <Lock className="w-3 h-3" />
                      <span>Demo</span>
                    </span>
                  ) : (
                    <span className="ts-badge ts-badge-free shrink-0">{freeChapters} free</span>
                  )}
                </div>

                <div
                  className="flex items-center justify-between pt-2.5 text-xs font-semibold"
                  style={{ borderTop: "1px solid var(--ts-line)", color: "var(--ts-muted)" }}
                >
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" style={{ color: "var(--ts-accent)" }} />
                    <span>{sub.chapters.length} Chapters</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-extrabold" style={{ color: "var(--ts-accent)" }}>
                    <span>Open</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

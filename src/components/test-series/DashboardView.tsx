"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Crown,
  FileCheck2,
  GraduationCap,
  Layers,
  Lock,
  LogIn,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import type { ClientUser } from "@/lib/types";
import type { ResolvedTestSeriesAccess } from "@/lib/test-series/permissions";
import type {
  TestSeriesClassInfo,
  TestSeriesPaperData,
  TestSeriesRecentItem,
} from "@/lib/test-series/types";

export interface DashboardViewProps {
  classes: TestSeriesClassInfo[];
  recentTests: TestSeriesRecentItem[];
  client: ClientUser | null;
  access: ResolvedTestSeriesAccess;
  onNavigate: (hash: string) => void;
  onOpenRecentPaper: (paper: TestSeriesPaperData) => void;
}

export function DashboardView({
  classes,
  recentTests,
  client,
  access,
  onNavigate,
  onOpenRecentPaper,
}: DashboardViewProps) {
  const [esheetModalOpen, setEsheetModalOpen] = useState(false);

  return (
    <div className="space-y-7">
      {/* Hero Banner */}
      <section className="ts-hero">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-full w-64 opacity-20"
          viewBox="0 0 240 240"
          fill="none"
        >
          <circle cx="180" cy="60" r="90" stroke="white" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="180" cy="60" r="56" stroke="white" strokeWidth="1" />
          <circle cx="180" cy="60" r="24" stroke="white" strokeWidth="1" />
        </svg>

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/15 text-white border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>FREE DEMO &middot; NO ACCOUNT NEEDED</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-white m-0">
            Open the free tests of any subject
          </h1>

          <p className="text-sm sm:text-[15px] text-white/80 leading-relaxed m-0">
            Generate bilingual English + Urdu Nastaliq A4 test papers, chapter-wise MCQ banks, and
            full-term academy test schedules for Class 9, Class 10, 1st Year &amp; 2nd Year.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {client ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate(access.allowedClasses[0] || "class-9")}
                  className="ts-btn bg-white text-[#12224a] hover:bg-amber-100 font-extrabold"
                >
                  {access.isPro ? (
                    <>
                      <Crown className="w-4 h-4 text-[#c94a0a]" />
                      <span>Open Pro Test Series</span>
                    </>
                  ) : (
                    <>
                      <span>Continue Free Demo</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
                {!access.isPro && (
                  <button
                    type="button"
                    onClick={() => onNavigate("plans")}
                    className="ts-btn bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold"
                  >
                    <Crown className="w-4 h-4 text-amber-300" />
                    <span>Upgrade to Pro</span>
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate("signup")}
                  className="ts-btn bg-white text-[#12224a] hover:bg-amber-100 font-extrabold"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Sign up free</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("login")}
                  className="ts-btn bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Log in</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("plans")}
                  className="ts-btn bg-transparent hover:bg-white/10 text-white/90 font-bold"
                >
                  <span>View Early Bird Pro</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Choose a Class */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black m-0" style={{ color: "var(--ts-ink)" }}>
              Choose a class
            </h2>
            <p className="text-xs sm:text-sm m-0 mt-0.5" style={{ color: "var(--ts-muted)" }}>
              Pick your board class to open ready test series, syllabus divisions, and schedule builder.
            </p>
          </div>
          <span className="ts-badge ts-badge-accent">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>4 Classes &bull; 36 Subjects</span>
          </span>
        </div>

        <div className="ts-grid-2">
          {classes.map((cls) => (
            <button
              key={cls.id}
              type="button"
              onClick={() => onNavigate(cls.id)}
              className="ts-card ts-card-interactive text-left w-full flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-lg sm:text-xl font-black"
                      style={{ color: "var(--ts-ink)" }}
                    >
                      {cls.label}
                    </span>
                    {access.isPro && access.canAccessClass(cls.id) ? (
                      <span className="ts-badge ts-badge-pro">
                        <Crown className="w-3 h-3" />
                        <span>Pro Unlocked</span>
                      </span>
                    ) : access.isPro ? (
                      <span className="ts-badge ts-badge-accent">
                        <Lock className="w-3 h-3" />
                        <span>Demo Only</span>
                      </span>
                    ) : (
                      <span className="ts-badge ts-badge-free">
                        {cls.freeTestsCount} free tests
                      </span>
                    )}
                  </div>
                  <p className="text-xs m-0" style={{ color: "var(--ts-muted)" }}>
                    {cls.boardNote}
                  </p>
                </div>

                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "var(--ts-accent-soft)", color: "var(--ts-accent)" }}
                >
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>

              <div
                className="flex flex-wrap items-center gap-4 pt-3 text-xs font-semibold"
                style={{ borderTop: "1px solid var(--ts-line)", color: "var(--ts-ink-2)" }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" style={{ color: "var(--ts-accent)" }} />
                  <span>{cls.subjectCount} Subjects</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" style={{ color: "var(--ts-accent)" }} />
                  <span>{cls.totalChapters} Chapters</span>
                </span>
                <span className="ml-auto font-extrabold" style={{ color: "var(--ts-accent)" }}>
                  Pro Rs {cls.proPricePkr.toLocaleString()}
                </span>
              </div>
            </button>
          ))}

          {/* E-Sheet Card */}
          <button
            type="button"
            onClick={() => setEsheetModalOpen(true)}
            className="ts-card ts-card-interactive text-left w-full flex flex-col justify-between gap-4 md:col-span-2"
            style={{
              background: "var(--ts-accent-soft)",
              borderColor: "var(--ts-accent)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
                  style={{ background: "var(--ts-accent)" }}
                >
                  <FileCheck2 className="w-5 h-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base sm:text-lg font-black" style={{ color: "var(--ts-ink)" }}>
                      E-Sheet &amp; OMR Bubble Checking
                    </span>
                    <span className="ts-badge ts-badge-pro">Preview</span>
                  </div>
                  <p className="text-xs m-0 mt-0.5" style={{ color: "var(--ts-ink-2)" }}>
                    Board-standard computerized OMR bubble sheets + instant answer keys included in every MCQ test.
                  </p>
                </div>
              </div>
              <span className="ts-btn ts-btn-primary text-xs">
                <span>Preview E-Sheet</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Recent Tests */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-black m-0" style={{ color: "var(--ts-ink)" }}>
            Recent tests
          </h2>
          <span className="text-xs font-semibold" style={{ color: "var(--ts-muted)" }}>
            Saved locally in your browser
          </span>
        </div>

        {recentTests.length === 0 ? (
          <div className="ts-card text-center py-8 space-y-2">
            <Clock className="w-6 h-6 mx-auto" style={{ color: "var(--ts-muted)" }} />
            <div className="text-sm font-bold" style={{ color: "var(--ts-ink)" }}>
              No recent tests generated yet
            </div>
            <p className="text-xs m-0" style={{ color: "var(--ts-muted)" }}>
              Open any class above, pick a subject, and launch a free Chapter 1 or Chapter 2 test to see it here.
            </p>
          </div>
        ) : (
          <div className="ts-grid-2">
            {recentTests.map((item) => (
              <div
                key={item.id}
                className="ts-card flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-sm font-extrabold truncate" style={{ color: "var(--ts-ink)" }}>
                    {item.title}
                  </div>
                  <div className="text-xs flex flex-wrap items-center gap-2" style={{ color: "var(--ts-muted)" }}>
                    <span>{item.classLabel}</span>
                    <span>&bull;</span>
                    <span>{item.subjectName}</span>
                    <span>&bull;</span>
                    <span>{item.totalMarks} Marks</span>
                  </div>
                </div>
                {item.paperData ? (
                  <button
                    type="button"
                    onClick={() => onOpenRecentPaper(item.paperData!)}
                    className="ts-btn ts-btn-outline text-xs shrink-0"
                  >
                    Open
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate(item.subjectKey)}
                    className="ts-btn ts-btn-outline text-xs shrink-0"
                  >
                    Subject
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* E-Sheet Preview / Signup Modal */}
      {esheetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(10, 16, 31, 0.72)", backdropFilter: "blur(4px)" }}
          onClick={() => setEsheetModalOpen(false)}
        >
          <div
            className="ts-card max-w-lg w-full space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="ts-badge ts-badge-accent mb-1">BISE / FBISE OMR Standard</span>
                <h3 className="text-lg font-black m-0" style={{ color: "var(--ts-ink)" }}>
                  E-Sheet &amp; Automatic Bubble Sheet
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEsheetModalOpen(false)}
                aria-label="Close E-Sheet modal"
                className="ts-btn ts-btn-ghost p-1.5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className="rounded-xl p-4 space-y-2 text-xs"
              style={{ background: "var(--ts-bg)", border: "1px solid var(--ts-line)" }}
            >
              <div className="font-extrabold" style={{ color: "var(--ts-ink)" }}>
                Included automatically in every Test Series MCQ &amp; Combined Paper:
              </div>
              <ul className="space-y-1.5 m-0 pl-4" style={{ color: "var(--ts-ink-2)" }}>
                <li>Inline A/B/C/D bubble strip directly on the student question sheet</li>
                <li>Dedicated printable OMR Answer Sheet + Teacher Answer Key page</li>
                <li>Compatible with PaperWala Online Tests &amp; Instant Student Auto-Grading</li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setEsheetModalOpen(false);
                  onNavigate("class-9");
                }}
                className="ts-btn ts-btn-outline"
              >
                Try Free Demo Test
              </button>
              {!client && (
                <button
                  type="button"
                  onClick={() => {
                    setEsheetModalOpen(false);
                    onNavigate("signup");
                  }}
                  className="ts-btn ts-btn-primary"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Sign Up Free</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

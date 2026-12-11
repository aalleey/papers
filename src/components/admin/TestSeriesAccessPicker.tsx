"use client";

import React, { useMemo } from "react";
import {
  BookOpen,
  Check,
  Crown,
  FileText,
  GraduationCap,
  Layers,
  Lock,
  Sparkles,
} from "lucide-react";
import { TEST_SERIES_SUBJECTS } from "@/lib/test-series/catalog-data";
import {
  ALL_TEST_SERIES_CLASSES,
  ALL_TEST_SERIES_TYPES,
  DEFAULT_TEST_SERIES_PERMISSIONS,
} from "@/lib/test-series/permissions";
import type { TestSeriesClassId } from "@/lib/test-series/types";
import type { TestSeriesPermissions, TestSeriesTypeId } from "@/lib/types";

interface Props {
  value: TestSeriesPermissions;
  onChange: (next: TestSeriesPermissions) => void;
  compact?: boolean;
}

const ALL_CLASS_IDS = ALL_TEST_SERIES_CLASSES.map((c) => c.id);
const ALL_TYPE_IDS = ALL_TEST_SERIES_TYPES.map((t) => t.id);

export function TestSeriesAccessPicker({ value, onChange, compact = false }: Props) {
  const effectiveClasses = useMemo<TestSeriesClassId[]>(() => {
    if (value.allClasses) return ALL_CLASS_IDS;
    return value.allowedClasses || [];
  }, [value.allClasses, value.allowedClasses]);

  const subjectsBySelectedClass = useMemo(() => {
    return ALL_TEST_SERIES_CLASSES.filter((cls) => effectiveClasses.includes(cls.id)).map((cls) => ({
      cls,
      subjects: TEST_SERIES_SUBJECTS.filter((s) => s.classId === cls.id),
    }));
  }, [effectiveClasses]);

  const applyPreset = (preset: "all" | "class-9" | "class-10" | "demo") => {
    if (preset === "demo") {
      onChange({ ...DEFAULT_TEST_SERIES_PERMISSIONS });
      return;
    }
    if (preset === "all") {
      onChange({
        enabled: true,
        allClasses: true,
        allowedClasses: [...ALL_CLASS_IDS],
        allowedSubjectKeys: [],
        allowedSeriesTypes: [...ALL_TYPE_IDS],
        canExportWord: true,
        canCustomBranding: true,
      });
      return;
    }
    onChange({
      enabled: true,
      allClasses: false,
      allowedClasses: [preset],
      allowedSubjectKeys: [],
      allowedSeriesTypes: [...ALL_TYPE_IDS],
      canExportWord: true,
      canCustomBranding: true,
    });
  };

  const toggleClass = (classId: TestSeriesClassId) => {
    const current = value.allClasses ? [...ALL_CLASS_IDS] : [...(value.allowedClasses || [])];
    const next = current.includes(classId)
      ? current.filter((id) => id !== classId)
      : [...current, classId];
    onChange({
      ...value,
      enabled: true,
      allClasses: next.length === ALL_CLASS_IDS.length,
      allowedClasses: next,
    });
  };

  const toggleSubjectKey = (subjectKey: string) => {
    const current = value.allowedSubjectKeys || [];
    const next = current.includes(subjectKey)
      ? current.filter((k) => k !== subjectKey)
      : [...current, subjectKey];
    onChange({
      ...value,
      allowedSubjectKeys: next,
    });
  };

  const toggleSeriesType = (typeId: TestSeriesTypeId) => {
    const current = value.allowedSeriesTypes || [];
    const next = current.includes(typeId)
      ? current.filter((id) => id !== typeId)
      : [...current, typeId];
    onChange({
      ...value,
      allowedSeriesTypes: next,
    });
  };

  return (
    <div
      className={`rounded-2xl border border-amber-200/90 dark:border-amber-500/30 bg-gradient-to-br from-amber-50/50 via-white to-indigo-50/40 dark:bg-[#0a0a0a] dark:bg-none ${
        compact ? "p-3 space-y-3" : "p-4 space-y-4"
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30">
            <Crown className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black text-slate-900 dark:text-white">
              Test Series (`/test-series`) Pro Access Control
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Grant specific classes, subjects, series types, Word export &amp; custom branding
            </div>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
            value.enabled
              ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
              : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/15"
          }`}
        >
          {value.enabled ? "Test Series Pro Enabled" : "Free Demo Only"}
        </span>
      </div>

      {/* Master Toggle + Quick Presets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-white dark:bg-[#111111] border border-slate-200/90 dark:border-white/12">
        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={value.enabled}
            onChange={(e) => {
              const nextEnabled = e.target.checked;
              if (nextEnabled && value.allowedClasses.length === 0 && !value.allClasses) {
                applyPreset("all");
              } else {
                onChange({ ...value, enabled: nextEnabled });
              }
            }}
            className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
          />
          <span className="text-xs font-black text-slate-900 dark:text-white">
            Enable Pro Test Series (`/test-series`)
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset("all")}
            className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-[10px] font-extrabold cursor-pointer"
          >
            Unlock All
          </button>
          <button
            type="button"
            onClick={() => applyPreset("class-9")}
            className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-500/15 hover:bg-blue-100 dark:hover:bg-blue-500/25 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 text-[10px] font-extrabold cursor-pointer"
          >
            Class 9 Only
          </button>
          <button
            type="button"
            onClick={() => applyPreset("class-10")}
            className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 text-[10px] font-extrabold cursor-pointer"
          >
            Class 10 Only
          </button>
          <button
            type="button"
            onClick={() => applyPreset("demo")}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/15 text-[10px] font-extrabold cursor-pointer"
          >
            Demo Only
          </button>
        </div>
      </div>

      {value.enabled ? (
        <div className="space-y-3.5">
          {/* Classes */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Allowed Classes</span>
              </span>
              <label className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(value.allClasses)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    onChange({
                      ...value,
                      allClasses: checked,
                      allowedClasses: checked ? [...ALL_CLASS_IDS] : [],
                    });
                  }}
                  className="w-3.5 h-3.5 rounded text-emerald-600"
                />
                <span>All 4 Classes</span>
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ALL_TEST_SERIES_CLASSES.map((cls) => {
                const checked = Boolean(value.allClasses) || value.allowedClasses.includes(cls.id);
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => toggleClass(cls.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      checked
                        ? "bg-blue-50 dark:bg-blue-500/15 border-blue-500 dark:border-blue-400 text-blue-950 dark:text-blue-200"
                        : "bg-white dark:bg-[#111111] border-slate-200 dark:border-white/12 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <span className="text-xs font-black truncate">{cls.shortLabel}</span>
                    <span
                      className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                        checked
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-slate-300 dark:border-white/25 bg-white dark:bg-[#0a0a0a]"
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Specific Subjects Filter */}
          {subjectsBySelectedClass.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>
                    Optional Specific Subjects ({(value.allowedSubjectKeys || []).length === 0 ? "All subjects in selected classes" : `${value.allowedSubjectKeys?.length} selected`})
                  </span>
                </span>
                {(value.allowedSubjectKeys || []).length > 0 && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...value, allowedSubjectKeys: [] })}
                    className="text-[10px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    Allow All Subjects
                  </button>
                )}
              </div>

              <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                {subjectsBySelectedClass.map(({ cls, subjects }) => (
                  <div
                    key={cls.id}
                    className="p-2.5 rounded-xl bg-white dark:bg-[#111111] border border-slate-200/90 dark:border-white/12 space-y-1.5"
                  >
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {cls.shortLabel}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {subjects.map((sub) => {
                        const checked = (value.allowedSubjectKeys || []).includes(sub.key);
                        return (
                          <button
                            key={sub.key}
                            type="button"
                            onClick={() => toggleSubjectKey(sub.key)}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-bold transition-colors cursor-pointer ${
                              checked
                                ? "bg-indigo-600 text-white border-indigo-600"
                                : "bg-slate-50 dark:bg-[#161616] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/12 hover:border-indigo-400"
                            }`}
                          >
                            {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            <span>{sub.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Specific Test Series Types */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Allowed Test Series Types ({value.allowedSeriesTypes.length}/{ALL_TYPE_IDS.length})</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChange({ ...value, allowedSeriesTypes: [...ALL_TYPE_IDS] })}
                  className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                >
                  Select All
                </button>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, allowedSeriesTypes: [] })}
                  className="text-rose-600 dark:text-rose-400 font-bold hover:underline cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ALL_TEST_SERIES_TYPES.map((st) => {
                const checked = value.allowedSeriesTypes.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => toggleSeriesType(st.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-start justify-between gap-2 cursor-pointer ${
                      checked
                        ? "bg-emerald-50/80 dark:bg-emerald-500/15 border-emerald-400 dark:border-emerald-500/50"
                        : "bg-white dark:bg-[#111111] border-slate-200 dark:border-white/12"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black text-slate-900 dark:text-white">
                        {st.label}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                        {st.description}
                      </div>
                    </div>
                    <span
                      className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                        checked
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "border-slate-300 dark:border-white/25 bg-white dark:bg-[#0a0a0a]"
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Extras: Word Export & Custom Branding */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <label className="p-2.5 rounded-xl bg-white dark:bg-[#111111] border border-slate-200 dark:border-white/12 flex items-center justify-between gap-2 cursor-pointer">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Word (.docx) Export
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Unlock Word download in `/test-series`
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(value.canExportWord)}
                onChange={(e) => onChange({ ...value, canExportWord: e.target.checked })}
                className="w-4 h-4 rounded text-blue-600"
              />
            </label>

            <label className="p-2.5 rounded-xl bg-white dark:bg-[#111111] border border-slate-200 dark:border-white/12 flex items-center justify-between gap-2 cursor-pointer">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Custom Institute Branding
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Show academy logo/name &amp; hide FREE SAMPLE
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(value.canCustomBranding)}
                onChange={(e) => onChange({ ...value, canCustomBranding: e.target.checked })}
                className="w-4 h-4 rounded text-amber-600"
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#111111] border border-slate-200 dark:border-white/12 text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-2">
          <Lock className="w-4 h-4 text-slate-400 shrink-0" />
          <span>
            This educator is on <strong>Free Demo Only</strong> in `/test-series` (Chapters 1–2 unlocked). Toggle above or pick a preset to grant Pro access.
          </span>
        </div>
      )}
    </div>
  );
}

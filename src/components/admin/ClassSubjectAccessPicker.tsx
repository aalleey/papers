"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  GraduationCap,
  Layers,
  Lock,
  Search,
  Sparkles,
} from "lucide-react";
import type {
  AccessScopeMode,
  ClassItem,
  Course,
  Subject,
} from "@/lib/types";

export interface ClassSubjectAccessValue {
  canAccessAllClasses: boolean;
  allowedClassIds: string[];
  allowedSubjectIds: string[];
}

interface Props {
  value: ClassSubjectAccessValue;
  onChange: (next: ClassSubjectAccessValue) => void;
  classes: ClassItem[];
  courses: Course[];
  subjects: Subject[];
  compact?: boolean;
}

function getEffectiveMode(value: ClassSubjectAccessValue): AccessScopeMode {
  if (value.allowedSubjectIds.length > 0) return "subjects";
  if (!value.canAccessAllClasses) return "classes";
  return "all";
}

export function ClassSubjectAccessPicker({
  value,
  onChange,
  classes,
  courses,
  subjects,
  compact = false,
}: Props) {
  const [explicitMode, setExplicitMode] = useState<AccessScopeMode>(() =>
    getEffectiveMode(value)
  );
  const [subjectSearch, setSubjectSearch] = useState("");

  // Keep mode in sync if external value changes to "all"
  const activeMode: AccessScopeMode = useMemo(() => {
    if (value.allowedSubjectIds.length > 0) return "subjects";
    if (!value.canAccessAllClasses && explicitMode === "all") return "classes";
    if (value.canAccessAllClasses && explicitMode !== "subjects") return "all";
    return explicitMode;
  }, [value, explicitMode]);

  // Sort classes with 9th, 10th, 11th, 12th prioritized
  const sortedClasses = useMemo(() => {
    return [...classes].sort((a, b) => {
      const orderA = a.numeric_order || 99;
      const orderB = b.numeric_order || 99;
      const priorityA = orderA >= 9 && orderA <= 12 ? orderA - 100 : orderA;
      const priorityB = orderB >= 9 && orderB <= 12 ? orderB - 100 : orderB;
      return priorityA - priorityB;
    });
  }, [classes]);

  // Filter out legacy duplicate CS subject if modern 2026-27 exists
  const cleanSubjects = useMemo(() => {
    const hasNewCs = subjects.some(
      (s) => s.id === "1def1b99-7726-55ec-8b98-17c3f3c85c6a"
    );
    return hasNewCs
      ? subjects.filter((s) => s.id !== "da100000-0000-0000-0000-000000000004")
      : subjects;
  }, [subjects]);

  // Group subjects by class
  const subjectsByClass = useMemo(() => {
    const courseToClass = new Map<string, string>();
    for (const c of courses) {
      courseToClass.set(c.id, c.class_id);
    }

    const groups = new Map<string, Subject[]>();
    for (const cls of sortedClasses) {
      groups.set(cls.id, []);
    }

    for (const sub of cleanSubjects) {
      const clsId = courseToClass.get(sub.course_id);
      if (clsId) {
        const list = groups.get(clsId) || [];
        list.push(sub);
        groups.set(clsId, list);
      }
    }
    return groups;
  }, [sortedClasses, courses, cleanSubjects]);

  const handleModeSwitch = (mode: AccessScopeMode) => {
    setExplicitMode(mode);
    if (mode === "all") {
      onChange({
        canAccessAllClasses: true,
        allowedClassIds: [],
        allowedSubjectIds: [],
      });
    } else if (mode === "classes") {
      onChange({
        canAccessAllClasses: false,
        allowedClassIds: value.allowedClassIds,
        allowedSubjectIds: [],
      });
    } else {
      onChange({
        canAccessAllClasses: false,
        allowedClassIds: [],
        allowedSubjectIds: value.allowedSubjectIds,
      });
    }
  };

  const toggleClass = (classId: string) => {
    const exists = value.allowedClassIds.includes(classId);
    const nextIds = exists
      ? value.allowedClassIds.filter((id) => id !== classId)
      : [...value.allowedClassIds, classId];
    onChange({
      canAccessAllClasses: false,
      allowedClassIds: nextIds,
      allowedSubjectIds: [],
    });
  };

  const toggleSubject = (subjectId: string) => {
    const exists = value.allowedSubjectIds.includes(subjectId);
    const nextIds = exists
      ? value.allowedSubjectIds.filter((id) => id !== subjectId)
      : [...value.allowedSubjectIds, subjectId];
    onChange({
      canAccessAllClasses: false,
      allowedClassIds: [],
      allowedSubjectIds: nextIds,
    });
  };

  const toggleAllSubjectsInClass = (classSubjects: Subject[]) => {
    const ids = classSubjects.map((s) => s.id);
    const allSelected =
      ids.length > 0 && ids.every((id) => value.allowedSubjectIds.includes(id));
    const nextSet = new Set(value.allowedSubjectIds);
    if (allSelected) {
      ids.forEach((id) => nextSet.delete(id));
    } else {
      ids.forEach((id) => nextSet.add(id));
    }
    onChange({
      canAccessAllClasses: false,
      allowedClassIds: [],
      allowedSubjectIds: Array.from(nextSet),
    });
  };

  const q = subjectSearch.trim().toLowerCase();

  return (
    <div
      className={`rounded-2xl border border-indigo-200/90 dark:border-white/12 bg-gradient-to-br from-indigo-50/50 via-white to-emerald-50/40 dark:bg-[#0a0a0a] dark:bg-none ${
        compact ? "p-3 space-y-3" : "p-4 space-y-3.5"
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-500/30">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black text-slate-900">
              Class &amp; Subject Paper Access Control
            </div>
            <div className="text-[11px] text-slate-500">
              Allow all classes, specific classes only, or individual subjects per educator
            </div>
          </div>
        </div>

        {/* Live Status Pill */}
        <span
          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
            activeMode === "all"
              ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
              : activeMode === "classes"
              ? "bg-blue-100 dark:bg-blue-500/20 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-500/30"
              : "bg-violet-100 dark:bg-violet-500/20 text-violet-800 dark:text-violet-300 border-violet-200 dark:border-violet-500/30"
          }`}
        >
          {activeMode === "all"
            ? "All Classes & Subjects"
            : activeMode === "classes"
            ? `${value.allowedClassIds.length} Class${
                value.allowedClassIds.length === 1 ? "" : "es"
              } Allowed`
            : `${value.allowedSubjectIds.length} Subject${
                value.allowedSubjectIds.length === 1 ? "" : "s"
              } Allowed`}
        </span>
      </div>

      {/* 3-Way Mode Selector */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100/90 dark:bg-[#121212] border border-slate-200/80 dark:border-white/10 text-[11px] font-extrabold">
        <button
          type="button"
          onClick={() => handleModeSwitch("all")}
          className={`py-2 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeMode === "all"
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/10"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">All Classes</span>
        </button>

        <button
          type="button"
          onClick={() => handleModeSwitch("classes")}
          className={`py-2 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeMode === "classes"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/10"
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Specific Classes</span>
        </button>

        <button
          type="button"
          onClick={() => handleModeSwitch("subjects")}
          className={`py-2 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeMode === "subjects"
              ? "bg-violet-600 text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/10"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Per Subject</span>
        </button>
      </div>

      {/* Mode 1: All Classes */}
      {activeMode === "all" && (
        <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-[11px] text-emerald-900 font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Unrestricted access: This educator can generate papers for{" "}
            <strong>all classes and all subjects</strong> in the question bank.
          </span>
        </div>
      )}

      {/* Mode 2: Specific Classes */}
      {activeMode === "classes" && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-slate-600">
              Select allowed classes (all subjects inside checked classes will be unlocked):
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onChange({
                    canAccessAllClasses: false,
                    allowedClassIds: sortedClasses.map((c) => c.id),
                    allowedSubjectIds: [],
                  })
                }
                className="text-blue-700 dark:text-blue-400 hover:underline font-bold cursor-pointer"
              >
                Select All
              </button>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    canAccessAllClasses: false,
                    allowedClassIds: [],
                    allowedSubjectIds: [],
                  })
                }
                className="text-rose-600 dark:text-rose-400 hover:underline font-bold cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {sortedClasses.length === 0 ? (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 text-center">
              Loading classes...
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {sortedClasses.map((cls) => {
                const checked = value.allowedClassIds.includes(cls.id);
                const subCount = (subjectsByClass.get(cls.id) || []).length;
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => toggleClass(cls.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      checked
                        ? "bg-blue-50 dark:bg-blue-500/15 border-blue-500 dark:border-blue-400 ring-2 ring-blue-500/15 text-blue-950 dark:text-blue-200"
                        : "bg-white dark:bg-[#111111] border-slate-200 dark:border-white/12 hover:border-blue-300 dark:hover:border-blue-400/50 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-black text-xs truncate">{cls.name}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">
                        {subCount} subject{subCount === 1 ? "" : "s"}
                      </div>
                    </div>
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
          )}

          {value.allowedClassIds.length === 0 && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-semibold flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                No classes checked — this educator will be blocked from generating papers until at least one class is selected.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Mode 3: Specific Subjects (Per Subject) */}
      {activeMode === "subjects" && (
        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={subjectSearch}
                onChange={(e) => setSubjectSearch(e.target.value)}
                placeholder="Filter subjects (e.g. Physics, Math, Computer)..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                onChange({
                  canAccessAllClasses: false,
                  allowedClassIds: [],
                  allowedSubjectIds: [],
                })
              }
              className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline font-bold shrink-0 self-end sm:self-auto cursor-pointer"
            >
              Clear All Subjects
            </button>
          </div>

          <div className="max-h-56 overflow-y-auto space-y-2.5 pr-1">
            {sortedClasses.map((cls) => {
              const clsSubjects = (subjectsByClass.get(cls.id) || []).filter(
                (s) =>
                  !q ||
                  s.name.toLowerCase().includes(q) ||
                  cls.name.toLowerCase().includes(q) ||
                  (s.name_ur && s.name_ur.includes(subjectSearch.trim()))
              );
              if (clsSubjects.length === 0) return null;

              const selectedInCls = clsSubjects.filter((s) =>
                value.allowedSubjectIds.includes(s.id)
              ).length;

              return (
                <div
                  key={cls.id}
                  className="p-2.5 rounded-xl bg-white dark:bg-[#111111] border border-slate-200/90 dark:border-white/12 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100 dark:border-white/10">
                    <span className="text-[11px] font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                      <span>{cls.name}</span>
                      {selectedInCls > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-800 dark:text-violet-300 text-[10px]">
                          {selectedInCls}/{clsSubjects.length}
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleAllSubjectsInClass(clsSubjects)}
                      className="text-[10px] font-extrabold text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                    >
                      {selectedInCls === clsSubjects.length
                        ? "Unselect Class"
                        : "Select All in Class"}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {clsSubjects.map((sub) => {
                      const checked = value.allowedSubjectIds.includes(sub.id);
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => toggleSubject(sub.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                            checked
                              ? "bg-violet-600 text-white border-violet-600 shadow-2xs"
                              : "bg-slate-50 dark:bg-[#161616] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/12 hover:border-violet-400 hover:bg-violet-50/40 dark:hover:bg-violet-500/15"
                          }`}
                        >
                          {checked && <Check className="w-3 h-3 stroke-[3]" />}
                          <span>{sub.name}</span>
                          {sub.name_ur && (
                            <span
                              className={`font-urdu text-[11px] ${
                                checked ? "text-violet-100" : "text-slate-500"
                              }`}
                            >
                              {sub.name_ur}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {value.allowedSubjectIds.length === 0 && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-semibold flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                Select at least one subject above to enable per-subject paper generation for this user.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

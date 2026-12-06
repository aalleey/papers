"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  SMART_SYLLABUS_NOTIFICATION,
  SMART_SYLLABUS_SUBJECTS,
  getNotificationForSubject,
  type SmartSyllabusSubject,
} from "@/lib/smart-syllabus";

const BADGE_STYLES: Record<SmartSyllabusSubject["badgeColor"], string> = {
  blue: "bg-blue-50 text-blue-800 border-blue-200",
  emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
  indigo: "bg-indigo-50 text-indigo-800 border-indigo-200",
  teal: "bg-teal-50 text-teal-800 border-teal-200",
  violet: "bg-violet-50 text-violet-800 border-violet-200",
  amber: "bg-amber-50 text-amber-900 border-amber-200",
  rose: "bg-rose-50 text-rose-800 border-rose-200",
};

export function SmartSyllabusExplorer() {
  const [selectedClass, setSelectedClass] = useState<
    "all" | "Class 9th" | "Class 10th" | "Class 11th" | "Class 12th"
  >("all");
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  const activeNotification = useMemo(() => {
    if (selectedClass === "Class 10th") {
      return {
        label: "Grade-10",
        notificationNo: SMART_SYLLABUS_NOTIFICATION.grade10NotificationNo,
        pdfUrl: SMART_SYLLABUS_NOTIFICATION.grade10PdfUrl,
        pdfFilename: SMART_SYLLABUS_NOTIFICATION.grade10PdfFilename,
      };
    }
    if (selectedClass === "Class 11th") {
      return {
        label: "Grade-11",
        notificationNo: SMART_SYLLABUS_NOTIFICATION.grade11NotificationNo,
        pdfUrl: SMART_SYLLABUS_NOTIFICATION.grade11PdfUrl,
        pdfFilename: SMART_SYLLABUS_NOTIFICATION.grade11PdfFilename,
      };
    }
    if (selectedClass === "Class 12th") {
      return {
        label: "Grade-12",
        notificationNo: SMART_SYLLABUS_NOTIFICATION.grade12NotificationNo,
        pdfUrl: SMART_SYLLABUS_NOTIFICATION.grade12PdfUrl,
        pdfFilename: SMART_SYLLABUS_NOTIFICATION.grade12PdfFilename,
      };
    }
    return {
      label: "Grade-9",
      notificationNo: SMART_SYLLABUS_NOTIFICATION.notificationNo,
      pdfUrl: SMART_SYLLABUS_NOTIFICATION.pdfUrl,
      pdfFilename: SMART_SYLLABUS_NOTIFICATION.pdfFilename,
    };
  }, [selectedClass]);

  const filteredSubjects = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return SMART_SYLLABUS_SUBJECTS.filter((sub) => {
      if (selectedClass !== "all" && sub.classLabel !== selectedClass) return false;
      if (selectedSlug !== "all" && sub.slug !== selectedSlug) return false;
      if (!q) return true;
      return (
        sub.subjectName.toLowerCase().includes(q) ||
        sub.classLabel.toLowerCase().includes(q) ||
        sub.subjectNameUr.includes(searchTerm.trim()) ||
        sub.exclusions.some(
          (ex) =>
            ex.chapterName.toLowerCase().includes(q) ||
            ex.deletedTopics.some((t) => t.toLowerCase().includes(q)) ||
            (ex.deletedExercises || []).some((e) => e.toLowerCase().includes(q))
        )
      );
    });
  }, [selectedClass, selectedSlug, searchTerm]);

  return (
    <div className="space-y-8">
      {/* Interactive Filter & Search Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search deleted chapter, topic, or exercise (e.g. Logic, Biostatistics, Unit 5, Hooke's law)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPdfPreview((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-extrabold transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>{showPdfPreview ? "Hide PDF Viewer" : "Preview Official PDF"}</span>
            </button>

            <a
              href={activeNotification.pdfUrl}
              download={activeNotification.pdfFilename}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black shadow-sm transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download {activeNotification.label} PDF</span>
            </a>
          </div>
        </div>

        {/* Class Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pb-1 border-b border-slate-100">
          {(["all", "Class 9th", "Class 10th", "Class 11th", "Class 12th"] as const).map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => {
                setSelectedClass(cls);
                setSelectedSlug("all");
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                selectedClass === cls
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-400"
              }`}
            >
              {cls === "all"
                ? `All Classes (${SMART_SYLLABUS_SUBJECTS.length})`
                : cls === "Class 9th"
                ? "Class 9th (7 Subjects)"
                : cls === "Class 10th"
                ? "Class 10th (9 Subjects)"
                : cls === "Class 11th"
                ? "Class 11th / 1st Year (8 Subjects)"
                : "Class 12th / 2nd Year (8 Subjects)"}
            </button>
          ))}
        </div>

        {/* Subject Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSlug("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
              selectedSlug === "all"
                ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400"
            }`}
          >
            All Subjects
          </button>
          {SMART_SYLLABUS_SUBJECTS.filter(
            (s) => selectedClass === "all" || s.classLabel === selectedClass
          ).map((sub) => (
            <button
              key={sub.slug}
              type="button"
              onClick={() => setSelectedSlug(sub.slug)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                selectedSlug === sub.slug
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                  : "bg-white text-slate-700 border-slate-200 hover:border-emerald-400"
              }`}
            >
              {selectedClass === "all" ? `${sub.classLabel.replace("Class ", "")} ${sub.subjectName}` : sub.subjectName}
            </button>
          ))}
        </div>
      </div>

      {/* Inline Official PDF Viewer */}
      {showPdfPreview && (
        <div className="bg-white rounded-3xl border border-indigo-200 shadow-md overflow-hidden">
          <div className="px-5 py-3 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-black flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>
                Official PECTAA Notification ({activeNotification.notificationNo}) — {activeNotification.label} ALP 2026–27
              </span>
            </div>
            <a
              href={activeNotification.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-300 font-bold"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <iframe
            src={`${activeNotification.pdfUrl}#view=FitH`}
            title={`PECTAA ${activeNotification.label} Smart Syllabus 2026-27 Official PDF`}
            className="w-full h-[72vh] min-h-[520px] border-0 bg-slate-100"
          />
        </div>
      )}

      {/* Subject Cards Grid */}
      {filteredSubjects.length === 0 ? (
        <div className="p-10 rounded-3xl bg-white border border-slate-200 text-center space-y-2">
          <p className="text-sm font-black text-slate-800">
            No matching topics found for &ldquo;{searchTerm}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setSelectedSlug("all");
            }}
            className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
          >
            Reset search &amp; show all 7 subjects
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredSubjects.map((sub) => {
            const fullDeletedCount = sub.exclusions.filter((e) => e.fullChapterDeleted).length;
            return (
              <article
                key={sub.slug}
                className="bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-400 shadow-xs hover:shadow-md transition-all p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {/* Top Meta */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${BADGE_STYLES[sub.badgeColor]}`}
                        >
                          {sub.classLabel} &bull; ALP {sub.session}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          {sub.totalMarks} Marks
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                        <Link
                          href={`/smart-syllabus/${sub.slug}`}
                          className="hover:text-emerald-700 transition-colors"
                        >
                          {sub.classLabel} {sub.subjectName} Smart Syllabus {sub.session}
                        </Link>
                      </h2>
                      <p className="font-urdu text-sm font-bold text-emerald-700">
                        {sub.subjectNameUr}
                      </p>
                    </div>
                  </div>

                  {/* Quick Stats Strip */}
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/80">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">
                        Objective
                      </span>
                      <strong className="text-slate-900 font-black">
                        {sub.objectiveMarks} MCQs
                      </strong>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/80">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">
                        Subjective
                      </span>
                      <strong className="text-slate-900 font-black">
                        {sub.subjectiveMarks} Marks
                      </strong>
                    </div>
                    <div className="p-2 rounded-xl bg-rose-50/70 border border-rose-200/80">
                      <span className="text-[10px] font-bold uppercase text-rose-700 block">
                        Reduced Units
                      </span>
                      <strong className="text-rose-900 font-black">
                        {sub.exclusions.length} Chapters
                      </strong>
                    </div>
                  </div>

                  {/* Preview of Deleted Chapters/Topics */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      <span>
                        Key Excluded / Deleted Content
                        {fullDeletedCount > 0 ? ` (${fullDeletedCount} Full Units Excluded)` : ""}
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {sub.exclusions.slice(0, 4).map((ex) => (
                        <li
                          key={ex.chapterNo}
                          className="flex items-start gap-2 p-2 rounded-xl bg-slate-50/90 border border-slate-100"
                        >
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-black shrink-0 ${
                              ex.fullChapterDeleted
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {ex.chapterNo}
                          </span>
                          <div className="min-w-0">
                            <span className="font-bold text-slate-900">{ex.chapterName}: </span>
                            <span className="text-slate-600">
                              {ex.fullChapterDeleted
                                ? "Full chapter excluded"
                                : ex.deletedTopics[0]}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/smart-syllabus/${sub.slug}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-black transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Full Deleted List &amp; Pairing Scheme</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <a
                    href={`${getNotificationForSubject(sub).pdfUrl}#page=${sub.pdfStartPage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-extrabold transition-colors"
                    title={`Open official PDF at Page ${sub.pdfStartPage}`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF p.{sub.pdfStartPage}</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* CTA to Generate Smart Syllabus ALP Papers */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950 to-emerald-950 text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-lg">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Built-In &ldquo;Skip ALP&rdquo; Paper Generator</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black tracking-tight">
            Generate Official 2026–27 Smart Syllabus (ALP) Exam Papers in 60 Seconds
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            PaperWala includes a 1-click <strong>Skip ALP</strong> filter and Punjab Board pairing schemes so teachers and academies can generate 100% Smart Syllabus compliant papers in Bilingual English &amp; Urdu Nastaliq with PDF &amp; Word (.docx) export.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-bold text-emerald-200">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              All 9 Punjab Boards Supported
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              2027 Pairing Schemes Ready
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Auto Answer Keys &amp; OMR Sheets
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/select-questions"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg"
          >
            <span>Open Paper Generator</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-extrabold text-xs sm:text-sm"
          >
            <span>View Plans</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

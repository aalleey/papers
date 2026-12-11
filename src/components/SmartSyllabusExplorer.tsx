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
  blue: "bg-[#e9eefc] dark:bg-[#1a2852] text-[#2350c8] dark:text-[#a8c0ff] border-[#2350c8]/20 dark:border-[#5179ea]/30",
  emerald: "bg-[#e1f2ea] dark:bg-[#34b583]/15 text-[#0b7a55] dark:text-[#34b583] border-[#0b7a55]/25 dark:border-[#34b583]/30",
  indigo: "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30",
  teal: "bg-[#e9eefc] dark:bg-[#1a2852] text-[#1a3c9c] dark:text-[#a8c0ff] border-[#2350c8]/20 dark:border-[#5179ea]/30",
  violet: "bg-violet-50 dark:bg-violet-500/15 text-violet-800 dark:text-violet-300 border-violet-200 dark:border-violet-500/30",
  amber: "bg-[#fbf0db] dark:bg-[#e9b453]/15 text-[#a87416] dark:text-[#e9b453] border-[#a87416]/25 dark:border-[#e9b453]/30",
  rose: "bg-rose-50 dark:bg-rose-500/15 text-[#b4321f] dark:text-rose-300 border-rose-200 dark:border-rose-500/30",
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
      <div className="bg-white dark:bg-[#151e35] rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] p-4 sm:p-5 shadow-[0_2px_10px_rgba(19,33,63,0.04)] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#66708a] dark:text-[#949db3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search deleted chapter, topic, or exercise (e.g. Logic, Biostatistics, Unit 5, Hooke's law)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-[10px] bg-[#f4f6fb] dark:bg-[#0e1527] focus:bg-white dark:focus:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] text-xs sm:text-sm font-semibold text-[#13213f] dark:text-[#e8ecf5] placeholder:text-[#66708a] dark:placeholder:text-[#949db3] focus:outline-none focus:ring-2 focus:ring-[#2350c8]/25 dark:focus:ring-[#5179ea]/30 focus:border-[#2350c8] dark:focus:border-[#5179ea]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPdfPreview((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-[10px] bg-[#e9eefc] dark:bg-[#1a2852] hover:bg-[#d5e0fa] dark:hover:bg-[#23366d] border border-[#2350c8]/25 dark:border-[#5179ea]/35 text-[#2350c8] dark:text-[#a8c0ff] text-xs font-extrabold transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>{showPdfPreview ? "Hide PDF Viewer" : "Preview Official PDF"}</span>
            </button>

            <a
              href={activeNotification.pdfUrl}
              download={activeNotification.pdfFilename}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] bg-[#b3261e] hover:bg-[#991f18] dark:bg-[#dc2626] dark:hover:bg-[#b91c1c] text-white text-xs font-black shadow-sm transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download {activeNotification.label} PDF</span>
            </a>
          </div>
        </div>

        {/* Class Filter Pills */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#e3e8f0] dark:bg-[#0a101f] border border-[#dfe4ed] dark:border-[#2a3450]">
          {(["all", "Class 9th", "Class 10th", "Class 11th", "Class 12th"] as const).map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => {
                setSelectedClass(cls);
                setSelectedSlug("all");
              }}
              className={`px-3.5 py-1.5 rounded-[9px] text-xs font-black transition-all cursor-pointer ${
                selectedClass === cls
                  ? "bg-white dark:bg-[#151e35] text-[#2350c8] dark:text-[#a8c0ff] shadow-[0_2px_6px_rgba(19,33,63,0.08)]"
                  : "text-[#3a4766] dark:text-[#c3cadb] hover:text-[#13213f] dark:hover:text-[#e8ecf5]"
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
            className={`px-3 py-1.5 rounded-[10px] text-xs font-extrabold border transition-all cursor-pointer ${
              selectedSlug === "all"
                ? "bg-[#12224a] dark:bg-[#5179ea] text-white border-[#12224a] dark:border-[#5179ea] shadow-xs"
                : "bg-[#f4f6fb] dark:bg-[#0e1527] text-[#3a4766] dark:text-[#c3cadb] border-[#dfe4ed] dark:border-[#2a3450] hover:border-[#2350c8] dark:hover:border-[#5179ea]"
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
              className={`px-3 py-1.5 rounded-[10px] text-xs font-extrabold border transition-all cursor-pointer ${
                selectedSlug === sub.slug
                  ? "bg-[#2350c8] dark:bg-[#5179ea] text-white border-[#2350c8] dark:border-[#5179ea] shadow-xs"
                  : "bg-white dark:bg-[#151e35] text-[#3a4766] dark:text-[#c3cadb] border-[#dfe4ed] dark:border-[#2a3450] hover:border-[#2350c8] dark:hover:border-[#5179ea]"
              }`}
            >
              {selectedClass === "all" ? `${sub.classLabel.replace("Class ", "")} ${sub.subjectName}` : sub.subjectName}
            </button>
          ))}
        </div>
      </div>

      {/* Inline Official PDF Viewer */}
      {showPdfPreview && (
        <div className="bg-white dark:bg-[#151e35] rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] shadow-md overflow-hidden">
          <div className="px-5 py-3 bg-[#12224a] dark:bg-[#1b2950] text-white flex flex-wrap items-center justify-between gap-2 text-xs border-b border-white/10">
            <div className="font-black flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#a8c0ff]" />
              <span>
                Official PECTAA Notification ({activeNotification.notificationNo}) — {activeNotification.label} ALP 2026–27
              </span>
            </div>
            <a
              href={activeNotification.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-[10px] bg-white/10 hover:bg-white/20 text-[#a8c0ff] font-bold"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <iframe
            src={`${activeNotification.pdfUrl}#view=FitH`}
            title={`PECTAA ${activeNotification.label} Smart Syllabus 2026-27 Official PDF`}
            className="w-full h-[72vh] min-h-[520px] border-0 bg-[#e3e8f0] dark:bg-[#0a101f]"
          />
        </div>
      )}

      {/* Subject Cards Grid */}
      {filteredSubjects.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] text-center space-y-2">
          <p className="text-sm font-black text-[#13213f] dark:text-[#e8ecf5]">
            No matching topics found for &ldquo;{searchTerm}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setSelectedSlug("all");
            }}
            className="text-xs font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline cursor-pointer"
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
                className="bg-white dark:bg-[#151e35] rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] hover:border-[#2350c8] dark:hover:border-[#5179ea] shadow-[0_2px_10px_rgba(19,33,63,0.04)] hover:shadow-[0_10px_24px_rgba(35,80,200,0.1)] hover:-translate-y-0.5 transition-all p-5 sm:p-6 flex flex-col justify-between gap-5"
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
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f4f6fb] dark:bg-[#0e1527] text-[#3a4766] dark:text-[#c3cadb] border border-[#dfe4ed] dark:border-[#2a3450]">
                          {sub.totalMarks} Marks
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-black text-[#13213f] dark:text-[#e8ecf5] tracking-tight">
                        <Link
                          href={`/smart-syllabus/${sub.slug}`}
                          className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors"
                        >
                          {sub.classLabel} {sub.subjectName} Smart Syllabus {sub.session}
                        </Link>
                      </h2>
                      <p className="font-urdu text-sm font-bold text-[#2350c8] dark:text-[#a8c0ff]">
                        {sub.subjectNameUr}
                      </p>
                    </div>
                  </div>

                  {/* Quick Stats Strip */}
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="p-2 rounded-xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450]">
                      <span className="text-[10px] font-bold uppercase text-[#66708a] dark:text-[#949db3] block">
                        Objective
                      </span>
                      <strong className="text-[#13213f] dark:text-[#e8ecf5] font-black">
                        {sub.objectiveMarks} MCQs
                      </strong>
                    </div>
                    <div className="p-2 rounded-xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450]">
                      <span className="text-[10px] font-bold uppercase text-[#66708a] dark:text-[#949db3] block">
                        Subjective
                      </span>
                      <strong className="text-[#13213f] dark:text-[#e8ecf5] font-black">
                        {sub.subjectiveMarks} Marks
                      </strong>
                    </div>
                    <div className="p-2 rounded-xl bg-rose-50/80 dark:bg-rose-500/15 border border-rose-200/80 dark:border-rose-500/30">
                      <span className="text-[10px] font-bold uppercase text-[#b4321f] dark:text-rose-300 block">
                        Reduced Units
                      </span>
                      <strong className="text-[#b4321f] dark:text-rose-200 font-black">
                        {sub.exclusions.length} Chapters
                      </strong>
                    </div>
                  </div>

                  {/* Preview of Deleted Chapters/Topics */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-black uppercase tracking-wider text-[#66708a] dark:text-[#949db3] flex items-center gap-1.5">
                      <Trash2 className="w-3.5 h-3.5 text-[#b4321f] dark:text-rose-400" />
                      <span>
                        Key Excluded / Deleted Content
                        {fullDeletedCount > 0 ? ` (${fullDeletedCount} Full Units Excluded)` : ""}
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#3a4766] dark:text-[#c3cadb]">
                      {sub.exclusions.slice(0, 4).map((ex) => (
                        <li
                          key={ex.chapterNo}
                          className="flex items-start gap-2 p-2 rounded-xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed]/80 dark:border-[#2a3450]"
                        >
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-black shrink-0 ${
                              ex.fullChapterDeleted
                                ? "bg-rose-100 dark:bg-rose-500/20 text-[#b4321f] dark:text-rose-300"
                                : "bg-[#fbf0db] dark:bg-[#e9b453]/15 text-[#a87416] dark:text-[#e9b453]"
                            }`}
                          >
                            {ex.chapterNo}
                          </span>
                          <div className="min-w-0">
                            <span className="font-bold text-[#13213f] dark:text-[#e8ecf5]">{ex.chapterName}: </span>
                            <span className="text-[#3a4766] dark:text-[#c3cadb]">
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
                <div className="pt-3 border-t border-[#dfe4ed]/80 dark:border-[#2a3450] flex flex-wrap items-center gap-2">
                  <Link
                    href={`/smart-syllabus/${sub.slug}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[10px] bg-[#2350c8] hover:bg-[#1a3c9c] dark:bg-[#5179ea] dark:hover:bg-[#3d66db] text-white text-xs font-black transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Full Deleted List &amp; Pairing Scheme</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <a
                    href={`${getNotificationForSubject(sub).pdfUrl}#page=${sub.pdfStartPage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-[10px] bg-[#e9eefc] dark:bg-[#1a2852] hover:bg-[#d5e0fa] dark:hover:bg-[#23366d] border border-[#2350c8]/25 dark:border-[#5179ea]/35 text-[#2350c8] dark:text-[#a8c0ff] text-xs font-extrabold transition-colors"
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
      <div
        className="rounded-[18px] bg-[#12224a] dark:bg-[#1b2950] border border-white/10 text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-lg"
        style={{
          backgroundImage:
            "radial-gradient(circle at 88% 20%, rgba(81,121,234,0.28) 0%, transparent 45%), radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 22px 22px",
        }}
      >
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5179ea]/20 border border-[#a8c0ff]/30 text-[#a8c0ff] text-[11px] font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Built-In &ldquo;Skip ALP&rdquo; Paper Generator</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black tracking-tight">
            Generate Official 2026–27 Smart Syllabus (ALP) Exam Papers in 60 Seconds
          </h3>
          <p className="text-xs sm:text-sm text-[#c3cadb] leading-relaxed">
            PaperWala includes a 1-click <strong>Skip ALP</strong> filter and Punjab Board pairing schemes so teachers and academies can generate 100% Smart Syllabus compliant papers in Bilingual English &amp; Urdu Nastaliq with PDF &amp; Word (.docx) export.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-bold text-[#e8ecf5]">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#34b583]" />
              All 9 Punjab Boards Supported
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#34b583]" />
              2027 Pairing Schemes Ready
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#34b583]" />
              Auto Answer Keys &amp; OMR Sheets
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/select-questions"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-[10px] bg-[#2350c8] hover:bg-[#1a3c9c] dark:bg-[#5179ea] dark:hover:bg-[#3d66db] text-white font-black text-xs sm:text-sm shadow-lg transition-colors"
          >
            <span>Open Paper Generator</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-[10px] bg-white/10 hover:bg-white/20 border border-white/20 text-white font-extrabold text-xs sm:text-sm transition-colors"
          >
            <span>View Plans</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

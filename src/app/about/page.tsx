import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteNavbar } from "@/components/SiteNavbar";
import {
  BookOpen,
  Sparkles,
  CheckCircle2,
  GraduationCap,
  FileText,
  Languages,
  ArrowRight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About PaperWala",
  description:
    "Learn about PaperWala – Pakistan's online exam paper maker, bilingual Urdu Nastaliq studio, smart syllabus hub, and study notes platform.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <SiteNavbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10 space-y-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5" />
              <span>About PaperWala &bull; پیپر والا</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Built for Pakistani Educators, Schools &amp; Academies
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
              PaperWala (<strong>paperwala.world</strong>) eliminates hours of manual InPage and MS
              Word formatting for Pakistani teachers. Our platform combines a structured,
              curriculum-aligned question bank with authentic <strong>Urdu Nastaliq</strong>{" "}
              typography, <strong>KaTeX</strong> math equations, and 1-click board-pattern export.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Languages className="w-5 h-5" />
              </div>
              <h2 className="font-black text-slate-900 text-base">True Bilingual &amp; Urdu</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Create English-medium, Urdu-medium (Noto Nastaliq RTL), or side-by-side Bilingual
                papers directly in your browser without InPage.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <h2 className="font-black text-slate-900 text-base">Print PDF &amp; Word (.docx)</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Export print-ready A4 PDFs (including 2-per-page compact tests) or editable Microsoft
                Word files complete with your school logo, Paper Codes A–D, and OMR bubble sheets.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h2 className="font-black text-slate-900 text-base">Free Notes &amp; Smart Syllabus</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Alongside our teacher studio, students and educators can freely access chapter-wise
                study notes, PECTAA Smart Syllabus 2026–27 updates, and pairing schemes.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
            <h2 className="text-base font-black text-emerald-950">Boards &amp; Classes Supported</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-semibold text-emerald-900">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>All 9 Punjab Boards (Lahore, Gujranwala, Rawalpindi, Multan, Faisalabad &amp; more)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Federal Board (FBISE Islamabad) SLO-aligned patterns</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Matric (9th &amp; 10th) &amp; Intermediate (11th / 12th FSc &amp; ICS)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Dedicated Support via WhatsApp (0347-3576122)</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/register"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <span>Try 1 Free Demo Paper</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/notes"
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span>Browse Study Notes</span>
            </Link>
            <Link
              href="/contact"
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs sm:text-sm transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

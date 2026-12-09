import type { Metadata } from "next";
import Link from "next/link";
import { LandingShell } from "@/components/seo/LandingShell";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";
import {
  SEO_BOARDS,
  SEO_CLASSES,
  SEO_SUBJECTS,
  ROMAN_URDU_FAQS,
  getSyllabusContentForClass,
} from "@/lib/seo/seoData";
import { GENERAL_HASHTAGS, formatHashtags } from "@/lib/seo/hashtags";

export const metadata: Metadata = {
  title: { absolute: "Punjab Smart Syllabus 2027 – 9th to 12th PECTAA | PaperWala" },
  description:
    "Punjab Smart Syllabus 2027 (PECTAA) for 9th, 10th, 11th & 12th class. View pairing scheme 2027, model papers & generate board papers online on PaperWala.",
  alternates: { canonical: "/punjab-smart-syllabus-2027" },
};

const faqs = [
  {
    q: "What is Punjab Smart Syllabus 2027 (PECTAA)?",
    a: "Punjab Smart Syllabus 2027 is the condensed curriculum framework issued by PECTAA for 9th, 10th, 11th, and 12th class students across all 9 Punjab Boards (BISE).",
  },
  {
    q: "Which classes are covered in PaperWala Smart Syllabus 2027?",
    a: "PaperWala covers 9th Class, 10th Class, 11th Class (1st Year), and 12th Class (2nd Year) across Computer Science, Mathematics, Physics, Chemistry, Biology, English, and Urdu.",
  },
  {
    q: "Can teachers generate papers directly from the Smart Syllabus 2027?",
    a: "Yes. Teachers can click 'Generate paper from this syllabus' on any class or subject page to open PaperWala's Paper Generator and export A4 PDF or Word (.docx) papers.",
  },
  ...ROMAN_URDU_FAQS,
];

export default function PunjabSmartSyllabusHubPage() {
  const hubInfo = getSyllabusContentForClass("10th-class");

  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Punjab Smart Syllabus 2027", url: "/punjab-smart-syllabus-2027" },
      ]}
      shareTitle="Punjab Smart Syllabus 2027 (PECTAA) – PaperWala"
      pagePath="/punjab-smart-syllabus-2027"
      hashtags={formatHashtags(GENERAL_HASHTAGS)}
    >
      <FAQPageJsonLd faqs={faqs} />

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
          PECTAA &bull; All 9 Punjab Boards &bull; Updated {hubInfo.lastUpdated}
        </span>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          Punjab Smart Syllabus 2027 (PECTAA) – 9th, 10th, 11th &amp; 12th Class
        </h1>

        <p
          dir="rtl"
          lang="ur"
          className="font-urdu text-lg sm:text-xl font-bold text-emerald-900 bg-emerald-50/70 border border-emerald-200 rounded-2xl px-4 py-3 leading-loose"
        >
          اسمارٹ سلیبس 2027 پنجاب (PECTAA) — نہم، دہم، گیارہویں اور بارہویں کلاس کے لیے آن لائن پیپر میکر
        </p>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Welcome to PaperWala&apos;s central hub for the <strong>Punjab Smart Syllabus 2027</strong> (PECTAA).
          Designed for Pakistani school teachers, academy principals, and Matric/Intermediate students, this hub
          organizes class-wise smart syllabus summaries, subject-wise pairing schemes, and BISE model papers for 2027
          examinations.
        </p>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-semibold">
          {hubInfo.pectaaNotice}
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/select-questions"
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-sm transition-colors"
          >
            Generate paper from this syllabus &rarr;
          </Link>
          <Link
            href="/paper-generator"
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors"
          >
            Open Paper Generator
          </Link>
          <Link
            href="/updates/smart-syllabus-2027-what-changed"
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm transition-colors"
          >
            Smart Syllabus 2027: What Changed
          </Link>
          <Link
            href="/smart-syllabus"
            className="px-5 py-3 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-900 font-bold text-sm transition-colors"
          >
            Official PECTAA ALP PDFs
          </Link>
          <Link
            href="/pairing-scheme-2027"
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm transition-colors"
          >
            2027 Pairing Schemes
          </Link>
          <Link
            href="/model-papers-2027"
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm transition-colors"
          >
            2027 Model Papers
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          Select Class for Smart Syllabus 2027 &amp; Pairing Scheme
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SEO_CLASSES.map((cls) => (
            <div
              key={cls.slug}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs"
            >
              <div className="text-xs font-bold text-emerald-700 uppercase">{cls.streamLabel}</div>
              <h3 className="text-lg font-black text-slate-900">{cls.label}</h3>
              <p dir="rtl" lang="ur" className="font-urdu text-sm text-slate-600">
                {cls.urduLabel}
              </p>
              <div className="flex flex-col gap-1.5 pt-1 text-xs font-bold">
                <Link
                  href={`/punjab-smart-syllabus-2027/${cls.slug}`}
                  className="text-emerald-700 hover:underline"
                >
                  {cls.label} Smart Syllabus 2027 &rarr;
                </Link>
                <Link
                  href={`/pairing-scheme-2027/${cls.slug}`}
                  className="text-indigo-700 hover:underline"
                >
                  {cls.label} Pairing Scheme 2027 &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          All 9 Punjab Boards Model Papers 2027
        </h2>
        <p className="text-sm text-slate-600">
          PaperWala supports board-pattern paper generation and model papers for every Punjab BISE board:
        </p>
        <div className="grid sm:grid-cols-3 gap-3 text-xs font-bold">
          {SEO_BOARDS.map((board) => (
            <Link
              key={board.slug}
              href={`/model-papers-2027/${board.slug}/10th-class`}
              className="p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-800 transition-colors"
            >
              {board.name} Model Papers 2027 &rarr;
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          Subjects Covered in Smart Syllabus 2027
        </h2>
        <div className="flex flex-wrap gap-2">
          {SEO_SUBJECTS.map((sub) => (
            <Link
              key={sub.slug}
              href={`/punjab-smart-syllabus-2027/10th-class/${sub.slug}`}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-800 text-xs font-bold transition-colors"
            >
              10th {sub.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          Frequently Asked Questions (English &amp; Roman Urdu)
        </h2>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <div key={faq.q} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
              <h3 className="text-sm font-black text-slate-900">{faq.q}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </LandingShell>
  );
}

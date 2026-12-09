import type { Metadata } from "next";
import Link from "next/link";
import { LandingShell } from "@/components/seo/LandingShell";
import { FAQPageJsonLd, SoftwareApplicationJsonLd } from "@/components/seo/JsonLd";
import { SEO_CLASSES, SEO_SUBJECTS, ROMAN_URDU_FAQS } from "@/lib/seo/seoData";
import { GENERAL_HASHTAGS, formatHashtags } from "@/lib/seo/hashtags";

export const metadata: Metadata = {
  title: { absolute: "Online Paper Generator for Teachers Pakistan | PaperWala" },
  description:
    "PaperWala online paper maker & MCQ paper generator for Pakistani teachers. Create 9th, 10th, 11th & 12th BISE exam papers in Urdu & English in 60 seconds.",
  alternates: { canonical: "/paper-generator" },
};

const faqs = [
  {
    q: "Who is PaperWala Paper Generator built for?",
    a: "PaperWala is built for Pakistani school teachers, academy owners, and college lecturers who want to create BISE & FBISE board-pattern test papers in 60 seconds.",
  },
  {
    q: "Does PaperWala work as an MCQ paper generator with answer keys?",
    a: "Yes. You can select chapter-wise MCQs, generate OMR bubble sheets, shuffle Paper Codes A/B/C/D, and print automatic teacher answer keys.",
  },
  {
    q: "Can I export generated papers to Word (.docx) and 1-page A4 PDF?",
    a: "Yes, PaperWala supports editable Microsoft Word (.docx) export as well as auto-fit 1-page A4 PDF printing.",
  },
  ...ROMAN_URDU_FAQS,
];

export default function PaperGeneratorHubPage() {
  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Paper Generator", url: "/paper-generator" },
      ]}
      shareTitle="PaperWala – Online Paper Generator for Teachers Pakistan"
      pagePath="/paper-generator"
      hashtags={formatHashtags(GENERAL_HASHTAGS)}
    >
      <SoftwareApplicationJsonLd
        name="PaperWala – Paper Generator for Teachers"
        description="Online paper maker & MCQ paper generator for 9th, 10th, 11th & 12th class Punjab & Federal board exams."
        url="https://www.paperwala.world/paper-generator"
      />
      <FAQPageJsonLd faqs={faqs} />

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
          Online Paper Maker Pakistan &bull; MCQ, Short &amp; Long
        </span>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          Online Paper Generator for Teachers &amp; Academies
        </h1>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Create board-pattern exam papers in 60 seconds with <strong>PaperWala</strong>. Select your class,
          subject, and chapters, pick MCQs, short questions, and long questions, customize your school logo and header,
          and export print-ready A4 PDFs or editable Word (.docx) files.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/select-questions"
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-sm"
          >
            Generate paper from this syllabus &rarr;
          </Link>
          <Link
            href="/quick-paper"
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm"
          >
            Try AI Quick Paper Maker
          </Link>
          <Link
            href="/punjab-smart-syllabus-2027"
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm"
          >
            Punjab Smart Syllabus 2027
          </Link>
          <Link
            href="/smart-syllabus"
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm"
          >
            Smart Syllabus ALP PDFs
          </Link>
          <Link
            href="/pairing-scheme-2027"
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm"
          >
            2027 Pairing Schemes
          </Link>
          <Link
            href="/model-papers-2027"
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm"
          >
            2027 Model Papers
          </Link>
          <Link
            href="/paper-maker"
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm"
          >
            Board Paper Makers
          </Link>
          <Link
            href="/notes"
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm"
          >
            Study Notes &amp; MCQs
          </Link>
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-black text-slate-900">
          Choose Class &amp; Subject Paper Generator
        </h2>
        <div className="space-y-4">
          {SEO_CLASSES.map((cls) => (
            <div key={cls.slug} className="space-y-2">
              <h3 className="text-sm font-black text-slate-800">{cls.label} ({cls.streamLabel})</h3>
              <div className="flex flex-wrap gap-2">
                {SEO_SUBJECTS.filter((s) => s.classes.includes(cls.number)).map((sub) => (
                  <Link
                    key={`${cls.slug}-${sub.slug}`}
                    href={`/paper-generator/${cls.slug}/${sub.slug}`}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-800 text-xs font-bold transition-colors"
                  >
                    {cls.shortLabel} {sub.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Frequently Asked Questions</h2>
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

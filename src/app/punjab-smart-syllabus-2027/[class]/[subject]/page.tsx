import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LandingShell } from "@/components/seo/LandingShell";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";
import {
  SEO_CLASSES,
  SEO_SUBJECTS,
  getSeoClass,
  getSeoSubject,
} from "@/lib/seo/seoData";
import { CLASS_HASHTAGS, GENERAL_HASHTAGS, formatHashtags } from "@/lib/seo/hashtags";

export async function generateStaticParams() {
  const params: Array<{ class: string; subject: string }> = [];
  for (const cls of SEO_CLASSES) {
    for (const sub of SEO_SUBJECTS) {
      if (sub.classes.includes(cls.number)) {
        params.push({ class: cls.slug, subject: sub.slug });
      }
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ class: string; subject: string }>;
}): Promise<Metadata> {
  const { class: classSlug, subject: subjectSlug } = await params;
  const cls = getSeoClass(classSlug);
  const sub = getSeoSubject(subjectSlug);
  if (!cls || !sub) return { title: "Not Found" };

  return {
    title: { absolute: `${cls.label} ${sub.name} Smart Syllabus 2027 | PaperWala` },
    description: `${cls.label} ${sub.name} Smart Syllabus 2027 Punjab (PECTAA). View included units, pairing scheme (${sub.totalMarks} marks) & generate papers on PaperWala.`,
    alternates: { canonical: `/punjab-smart-syllabus-2027/${cls.slug}/${sub.slug}` },
  };
}

export default async function SubjectSmartSyllabusPage({
  params,
}: {
  params: Promise<{ class: string; subject: string }>;
}) {
  const { class: classSlug, subject: subjectSlug } = await params;
  const cls = getSeoClass(classSlug);
  const sub = getSeoSubject(subjectSlug);
  if (!cls || !sub || !sub.classes.includes(cls.number)) notFound();

  const faqs = [
    {
      q: `What are the total marks for ${cls.label} ${sub.name} in Punjab Boards?`,
      a: `Standard ${cls.label} ${sub.name} theory paper carries ${sub.totalMarks} marks (${sub.mcqMarks} MCQs, ${sub.shortMarks} Short Questions, ${sub.longMarks} Long Questions).`,
    },
    {
      q: `Is the ${cls.label} ${sub.name} Smart Syllabus 2027 finalized?`,
      a: `${sub.includedUnitsPlaceholder} PaperWala will sync official PECTAA unit updates as soon as released.`,
    },
    {
      q: `How do I generate a ${cls.label} ${sub.name} test paper online?`,
      a: `Click 'Generate paper from this syllabus' below to select chapters, choose MCQs/Short/Long questions, and export to A4 PDF or Word (.docx).`,
    },
    {
      q: `${cls.label} ${sub.name} online paper kaise banayen?`,
      a: `PaperWala par ${cls.label} aur ${sub.name} select karen, chapters choose karen, aur 1 click mein school logo ke sath paper print karen.`,
    },
  ];

  const relatedSubjects = SEO_SUBJECTS.filter(
    (s) => s.slug !== sub.slug && s.classes.includes(cls.number)
  );

  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Punjab Smart Syllabus 2027", url: "/punjab-smart-syllabus-2027" },
        { name: cls.label, url: `/punjab-smart-syllabus-2027/${cls.slug}` },
        { name: sub.name, url: `/punjab-smart-syllabus-2027/${cls.slug}/${sub.slug}` },
      ]}
      shareTitle={`${cls.label} ${sub.name} Smart Syllabus 2027 – PaperWala`}
      pagePath={`/punjab-smart-syllabus-2027/${cls.slug}/${sub.slug}`}
      hashtags={formatHashtags([...GENERAL_HASHTAGS.slice(0, 6), ...CLASS_HASHTAGS])}
    >
      <FAQPageJsonLd faqs={faqs} />

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
          {cls.label} &bull; {sub.name} &bull; {sub.totalMarks} Marks
        </span>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          {cls.label} {sub.name} Smart Syllabus 2027 Punjab
        </h1>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Complete teacher and student guide for <strong>{cls.label} {sub.name} Smart Syllabus 2027</strong> under
          Punjab Boards (BISE) and PECTAA. Review the marks distribution, included/excluded unit placeholders, and
          launch PaperWala&apos;s online paper generator pre-configured for {cls.label} {sub.name}.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1">
            <h2 className="text-sm font-black text-emerald-950">Included Units (2027)</h2>
            <p className="text-xs text-emerald-900 leading-relaxed">{sub.includedUnitsPlaceholder}</p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
            <h2 className="text-sm font-black text-amber-950">Deleted / Reduced Topics</h2>
            <p className="text-xs text-amber-900 leading-relaxed">{sub.deletedUnitsPlaceholder}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <h2 className="text-base font-black text-slate-900">
            {cls.label} {sub.name} Pairing Scheme 2027 Summary
          </h2>
          <p className="text-xs sm:text-sm text-slate-700">
            Total Theory Marks: <strong>{sub.totalMarks}</strong> &mdash; Objective MCQs:{" "}
            <strong>{sub.mcqMarks}</strong>, Short Questions: <strong>{sub.shortMarks}</strong>, Long Questions:{" "}
            <strong>{sub.longMarks}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={`/select-questions?class=${cls.number}&subject=${sub.slug}`}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-sm transition-colors"
          >
            Generate paper from this syllabus &rarr;
          </Link>
          <Link
            href={`/paper-generator/${cls.slug}/${sub.slug}`}
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors"
          >
            {cls.label} {sub.name} Paper Generator
          </Link>
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Related {cls.label} Subjects</h2>
        <div className="flex flex-wrap gap-2">
          {relatedSubjects.map((rel) => (
            <Link
              key={rel.slug}
              href={`/punjab-smart-syllabus-2027/${cls.slug}/${rel.slug}`}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-800 text-xs font-bold transition-colors"
            >
              {cls.label} {rel.name}
            </Link>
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

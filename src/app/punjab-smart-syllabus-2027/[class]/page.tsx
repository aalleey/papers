import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LandingShell } from "@/components/seo/LandingShell";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";
import {
  SEO_BOARDS,
  SEO_CLASSES,
  SEO_SUBJECTS,
  ROMAN_URDU_FAQS,
  getSeoClass,
  getSyllabusContentForClass,
} from "@/lib/seo/seoData";
import { CLASS_HASHTAGS, GENERAL_HASHTAGS, formatHashtags } from "@/lib/seo/hashtags";

export async function generateStaticParams() {
  return SEO_CLASSES.map((c) => ({ class: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ class: string }>;
}): Promise<Metadata> {
  const { class: classSlug } = await params;
  const cls = getSeoClass(classSlug);
  if (!cls) return { title: "Not Found" };

  return {
    title: { absolute: `${cls.label} Smart Syllabus 2027 Punjab | PaperWala` },
    description: `${cls.label} Smart Syllabus 2027 Punjab (PECTAA) – pairing scheme 2027, model papers & online paper maker for ${cls.streamLabel} on PaperWala.`,
    alternates: { canonical: `/punjab-smart-syllabus-2027/${cls.slug}` },
  };
}

export default async function ClassSmartSyllabusPage({
  params,
}: {
  params: Promise<{ class: string }>;
}) {
  const { class: classSlug } = await params;
  const cls = getSeoClass(classSlug);
  if (!cls) notFound();

  const classContent = getSyllabusContentForClass(cls.slug);
  const subjects = SEO_SUBJECTS.filter((s) => s.classes.includes(cls.number));

  const faqs = [
    {
      q: `Is the ${cls.label.toLowerCase()} smart syllabus 2027 available?`,
      a: `PaperWala tracks PECTAA updates for ${cls.label} (${cls.streamLabel}) Smart Syllabus 2027. Official unit-by-unit changes are marked with TODO_VERIFY until PECTAA publishes the final circular.`,
    },
    {
      q: `Can I generate ${cls.label} papers in Urdu and English?`,
      a: `Yes, PaperWala supports English, Urdu (Noto Nastaliq RTL), and Bilingual formats for ${cls.label} with A/B/C/D shuffled versions and answer keys.`,
    },
    ...ROMAN_URDU_FAQS,
  ];

  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Punjab Smart Syllabus 2027", url: "/punjab-smart-syllabus-2027" },
        { name: cls.label, url: `/punjab-smart-syllabus-2027/${cls.slug}` },
      ]}
      shareTitle={`${cls.label} Smart Syllabus 2027 Punjab – PaperWala`}
      pagePath={`/punjab-smart-syllabus-2027/${cls.slug}`}
      hashtags={formatHashtags([...GENERAL_HASHTAGS.slice(0, 6), ...CLASS_HASHTAGS])}
    >
      <FAQPageJsonLd faqs={faqs} />

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
          {cls.streamLabel} &bull; PECTAA Smart Syllabus 2027
        </span>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          {cls.label} Smart Syllabus 2027 Punjab – Pairing Scheme &amp; Paper Maker
        </h1>

        <p
          dir="rtl"
          lang="ur"
          className="font-urdu text-lg font-bold text-emerald-900 bg-emerald-50/70 border border-emerald-200 rounded-2xl px-4 py-3 leading-loose"
        >
          {cls.urduLabel} اسمارٹ سلیبس 2027 پنجاب — پیئرنگ اسکیم اور آن لائن پیپر میکر
        </p>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Prepare {cls.label} ({cls.streamLabel}) exams across all 9 Punjab Boards with PaperWala&apos;s{" "}
          <strong>{cls.label} Smart Syllabus 2027</strong> guide. Teachers can review subject-wise pairing schemes,
          explore BISE model papers, and generate print-ready A4 PDF or Word (.docx) tests in seconds.
        </p>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
          <p className="font-bold">{classContent.summary}</p>
          <p>{classContent.pairingNote}</p>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={`/select-questions?class=${cls.number}`}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-sm transition-colors"
          >
            Generate paper from this syllabus &rarr;
          </Link>
          <Link
            href={`/pairing-scheme-2027/${cls.slug}`}
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors"
          >
            View {cls.label} Pairing Scheme 2027
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          {cls.label} Subjects – Smart Syllabus 2027 &amp; Paper Generator
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((sub) => (
            <div key={sub.slug} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-slate-900">{sub.name}</h3>
                <span dir="rtl" lang="ur" className="font-urdu text-sm text-emerald-800 font-bold">
                  {sub.urduName}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Total Marks: {sub.totalMarks} (MCQs {sub.mcqMarks} &bull; Short {sub.shortMarks} &bull; Long {sub.longMarks})
              </p>
              <div className="flex flex-col gap-1 pt-1 text-xs font-bold">
                <Link
                  href={`/punjab-smart-syllabus-2027/${cls.slug}/${sub.slug}`}
                  className="text-emerald-700 hover:underline"
                >
                  {cls.label} {sub.name} Smart Syllabus &rarr;
                </Link>
                <Link
                  href={`/paper-generator/${cls.slug}/${sub.slug}`}
                  className="text-indigo-700 hover:underline"
                >
                  {cls.label} {sub.name} Paper Generator &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          {cls.label} Model Papers 2027 by Punjab Board
        </h2>
        <div className="flex flex-wrap gap-2">
          {SEO_BOARDS.map((b) => (
            <Link
              key={b.slug}
              href={`/model-papers-2027/${b.slug}/${cls.slug}`}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-800 text-xs font-bold transition-colors"
            >
              {b.name} {cls.shortLabel}
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Other Classes</h2>
        <div className="flex flex-wrap gap-2">
          {SEO_CLASSES.filter((c) => c.slug !== cls.slug).map((other) => (
            <Link
              key={other.slug}
              href={`/punjab-smart-syllabus-2027/${other.slug}`}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-800 text-xs font-bold"
            >
              {other.label} Smart Syllabus 2027
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">FAQs</h2>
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

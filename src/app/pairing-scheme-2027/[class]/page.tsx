import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LandingShell } from "@/components/seo/LandingShell";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";
import {
  SEO_CLASSES,
  SEO_SUBJECTS,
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
    title: `${cls.label} Pairing Scheme 2027 Punjab`,
    description: `${cls.label} Pairing Scheme 2027 for all 9 Punjab Boards (BISE). Check subject-wise MCQs, Short & Long marks distribution on PaperWala.`,
    alternates: { canonical: `/pairing-scheme-2027/${cls.slug}` },
  };
}

export default async function ClassPairingSchemePage({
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
      q: `Is ${cls.label} Pairing Scheme 2027 same for all Punjab Boards?`,
      a: `Yes, all 9 Punjab Boards (Lahore, Multan, Faisalabad, Rawalpindi, Gujranwala, Sargodha, Bahawalpur, DG Khan, Sahiwal) follow the unified Punjab pairing scheme.`,
    },
    {
      q: `When will the official ${cls.label} Pairing Scheme 2027 be verified?`,
      a: `${classContent.pairingNote} PaperWala updates its auto-board-pattern generator as soon as official schemes are confirmed.`,
    },
    {
      q: `Can I generate a full ${cls.label} board-pattern paper automatically?`,
      a: `Yes, click 'Generate paper from this syllabus' to open PaperWala's Paper Maker and build a complete ${cls.label} exam paper.`,
    },
    {
      q: `${cls.label} pairing scheme 2027 ke mutabiq paper kaise banayen?`,
      a: `PaperWala par apni class aur subject select karen aur Auto Board Pattern option se pairing scheme ke mutabiq paper generate karen.`,
    },
  ];

  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Punjab Smart Syllabus 2027", url: "/punjab-smart-syllabus-2027" },
        { name: `${cls.label} Pairing Scheme 2027`, url: `/pairing-scheme-2027/${cls.slug}` },
      ]}
      shareTitle={`${cls.label} Pairing Scheme 2027 Punjab – PaperWala`}
      pagePath={`/pairing-scheme-2027/${cls.slug}`}
      hashtags={formatHashtags([...GENERAL_HASHTAGS.slice(0, 6), ...CLASS_HASHTAGS])}
    >
      <FAQPageJsonLd faqs={faqs} />

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs font-extrabold">
          {cls.streamLabel} &bull; All 9 Punjab Boards
        </span>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          {cls.label} Pairing Scheme 2027 Punjab (BISE)
        </h1>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Review the <strong>{cls.label} Pairing Scheme 2027</strong> for Punjab Boards. Below is the subject-wise
          marks structure for Objective (MCQs) and Subjective (Short &amp; Long Questions) sections.
        </p>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-semibold">
          {classContent.pairingNote}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-bold">Subject</th>
                <th className="py-2.5 px-3 font-bold">Total Marks</th>
                <th className="py-2.5 px-3 font-bold">MCQs</th>
                <th className="py-2.5 px-3 font-bold">Short Qs</th>
                <th className="py-2.5 pl-3 font-bold">Long Qs</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((sub) => (
                <tr key={sub.slug} className="border-b border-slate-100">
                  <td className="py-2.5 pr-4 font-bold text-slate-900">
                    <Link
                      href={`/punjab-smart-syllabus-2027/${cls.slug}/${sub.slug}`}
                      className="hover:text-emerald-700 hover:underline"
                    >
                      {sub.name}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3">{sub.totalMarks}</td>
                  <td className="py-2.5 px-3">{sub.mcqMarks}</td>
                  <td className="py-2.5 px-3">{sub.shortMarks}</td>
                  <td className="py-2.5 pl-3">{sub.longMarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={`/select-questions?class=${cls.number}`}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-sm"
          >
            Generate paper from this syllabus &rarr;
          </Link>
          <Link
            href={`/punjab-smart-syllabus-2027/${cls.slug}`}
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm"
          >
            {cls.label} Smart Syllabus 2027
          </Link>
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

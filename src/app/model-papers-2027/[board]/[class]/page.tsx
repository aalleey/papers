import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LandingShell } from "@/components/seo/LandingShell";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";
import {
  SEO_BOARDS,
  SEO_CLASSES,
  SEO_SUBJECTS,
  getSeoBoard,
  getSeoClass,
} from "@/lib/seo/seoData";
import { BOARD_HASHTAGS, GENERAL_HASHTAGS, formatHashtags } from "@/lib/seo/hashtags";

export async function generateStaticParams() {
  const params: Array<{ board: string; class: string }> = [];
  for (const board of SEO_BOARDS) {
    for (const cls of SEO_CLASSES) {
      params.push({ board: board.slug, class: cls.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ board: string; class: string }>;
}): Promise<Metadata> {
  const { board: boardSlug, class: classSlug } = await params;
  const board = getSeoBoard(boardSlug);
  const cls = getSeoClass(classSlug);
  if (!board || !cls) return { title: "Not Found" };

  return {
    title: `${board.name} ${cls.label} Model Papers 2027`,
    description: `Download & generate ${board.name} ${cls.label} Model Papers 2027 with pairing scheme, OMR bubble sheets & bilingual Urdu/English format on PaperWala.`,
    alternates: { canonical: `/model-papers-2027/${board.slug}/${cls.slug}` },
  };
}

export default async function BoardModelPapersPage({
  params,
}: {
  params: Promise<{ board: string; class: string }>;
}) {
  const { board: boardSlug, class: classSlug } = await params;
  const board = getSeoBoard(boardSlug);
  const cls = getSeoClass(classSlug);
  if (!board || !cls) notFound();

  const subjects = SEO_SUBJECTS.filter((s) => s.classes.includes(cls.number));
  const faqs = [
    {
      q: `Are ${board.name} ${cls.label} Model Papers 2027 available on PaperWala?`,
      a: `Yes, teachers and students in ${board.districts} can generate ${board.name}-pattern ${cls.label} model papers and chapter-wise tests on PaperWala.`,
    },
    {
      q: `Do ${board.name} model papers include OMR bubble sheets and answer keys?`,
      a: `Yes. Every paper generated on PaperWala includes optional OMR bubble sheets, teacher answer keys, and shuffled Paper Codes A, B, C, and D.`,
    },
    {
      q: `Can I print ${board.name} papers in Urdu Nastaliq?`,
      a: `Yes, PaperWala supports English, Urdu Nastaliq (RTL), and Bilingual side-by-side formats.`,
    },
    {
      q: `${board.name} ke model papers 2027 kaise download karen?`,
      a: `PaperWala par apni class aur subject select karen, paper generate karen aur 1-page A4 PDF ya Word (.docx) mein download karen.`,
    },
  ];

  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Smart Syllabus 2027", url: "/punjab-smart-syllabus-2027" },
        { name: `${board.name} ${cls.label}`, url: `/model-papers-2027/${board.slug}/${cls.slug}` },
      ]}
      shareTitle={`${board.name} ${cls.label} Model Papers 2027 – PaperWala`}
      pagePath={`/model-papers-2027/${board.slug}/${cls.slug}`}
      hashtags={formatHashtags([...GENERAL_HASHTAGS.slice(0, 5), ...BOARD_HASHTAGS])}
    >
      <FAQPageJsonLd faqs={faqs} />

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
          {board.name} &bull; Districts: {board.districts}
        </span>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          {board.name} {cls.label} Model Papers 2027
        </h1>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Generate official-pattern <strong>{board.name} {cls.label} Model Papers 2027</strong> for schools and
          academies across {board.districts}. PaperWala formats every test paper with board-style objective MCQs,
          short questions, long questions, OMR bubble sheets, and automatic answer keys.
        </p>

        <div className="flex flex-wrap gap-3">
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
        <h2 className="text-xl font-black text-slate-900">
          {board.name} {cls.label} Subjects
        </h2>
        <div className="flex flex-wrap gap-2">
          {subjects.map((s) => (
            <Link
              key={s.slug}
              href={`/paper-generator/${cls.slug}/${s.slug}`}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-800 text-xs font-bold"
            >
              {cls.label} {s.name} Paper Generator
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

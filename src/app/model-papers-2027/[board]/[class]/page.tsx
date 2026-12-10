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
  const scienceSlugs = new Set(["physics", "chemistry", "biology", "mathematics", "computer-science"]);
  const scienceSubjects = subjects.filter((s) => scienceSlugs.has(s.slug));
  const compulsorySubjects = subjects.filter((s) => !scienceSlugs.has(s.slug));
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

  const renderSubjectGroup = (title: string, items: typeof subjects) => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg font-black text-slate-900">{title}</h2>
          <span className="text-xs font-bold text-slate-600 tabular-nums">
            {items.length} {items.length === 1 ? "subject" : "subjects"}
          </span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs divide-y divide-slate-200/80 overflow-hidden">
          {items.map((s, idx) => (
            <div
              key={s.slug}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-900 font-black text-xs flex items-center justify-center shrink-0 tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm sm:text-base font-black text-slate-900">
                    {cls.label} {s.name}
                  </div>
                  <div className="text-xs font-medium text-slate-600">
                    Chapter-Wise, Half-Book &amp; Full-Book &bull; OMR + Answer Key &bull; En/Ur
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 w-full sm:w-auto">
                <Link
                  href={`/paper-generator/${cls.slug}/${s.slug}`}
                  className="flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors whitespace-nowrap"
                >
                  Generate Paper
                </Link>
                <Link
                  href={`/guess-papers-2027/${cls.slug}/${s.slug}`}
                  className="flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-emerald-500 text-slate-800 text-xs font-bold transition-colors whitespace-nowrap"
                >
                  Guess Paper
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Model Papers 2027", url: "/model-papers-2027" },
        { name: `${board.name} ${cls.label}`, url: `/model-papers-2027/${board.slug}/${cls.slug}` },
      ]}
      shareTitle={`${board.name} ${cls.label} Model Papers 2027 – PaperWala`}
      pagePath={`/model-papers-2027/${board.slug}/${cls.slug}`}
      hashtags={formatHashtags([...GENERAL_HASHTAGS.slice(0, 5), ...BOARD_HASHTAGS])}
    >
      <FAQPageJsonLd faqs={faqs} />

      {/* Compact Hero + 4-Tile Unified Summary Strip */}
      <section className="space-y-4">
        <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
          {board.name} &bull; Districts: {board.districts}
        </span>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          {board.name} {cls.label} Model Papers 2027
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
          Generate official-pattern <strong>{board.name} {cls.label} Model Papers 2027</strong> with board-style MCQs, short &amp; long questions, OMR bubble sheets, and automatic answer keys.
        </p>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-4">
            <div className="text-xl font-black text-slate-900 tabular-nums">{subjects.length}</div>
            <div className="text-[11px] font-bold text-slate-600">Subjects</div>
          </div>
          <div className="p-4 bg-emerald-50/70">
            <div className="text-xl font-black text-emerald-800">2027 ALP</div>
            <div className="text-[11px] font-bold text-emerald-900">Board Pattern</div>
          </div>
          <div className="p-4">
            <div className="text-xl font-black text-slate-900">En &amp; Ur</div>
            <div className="text-[11px] font-bold text-slate-600">Bilingual Medium</div>
          </div>
          <div className="p-4">
            <div className="text-xl font-black text-slate-900">PDF / Word</div>
            <div className="text-[11px] font-bold text-slate-600">Editable Format</div>
          </div>
        </div>
      </section>

      {/* Sticky Section Jump Pills */}
      <nav
        aria-label="Page sections"
        className="sticky top-14 z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-2 bg-slate-50/90 backdrop-blur-md flex items-center gap-2 overflow-x-auto no-scrollbar"
      >
        <a
          href="#subjects-list"
          className="px-3.5 py-2 rounded-full bg-slate-900 text-white text-xs font-bold shrink-0"
        >
          Subjects ({subjects.length})
        </a>
        <a
          href="#bulk-generator"
          className="px-3.5 py-2 rounded-full bg-white border border-slate-200 hover:border-emerald-400 text-slate-800 text-xs font-bold shrink-0"
        >
          Full Generator
        </a>
        <a
          href="#faqs"
          className="px-3.5 py-2 rounded-full bg-white border border-slate-200 hover:border-emerald-400 text-slate-800 text-xs font-bold shrink-0"
        >
          FAQs
        </a>
      </nav>

      {/* Action-First Grouped Subject Lists */}
      <section id="subjects-list" className="space-y-6 scroll-mt-28">
        {renderSubjectGroup("Science & Technical", scienceSubjects)}
        {renderSubjectGroup("Compulsory", compulsorySubjects)}
      </section>

      {/* High-Contrast Dark Bulk CTA Card */}
      <section
        id="bulk-generator"
        className="bg-slate-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-lg scroll-mt-28"
      >
        <div className="space-y-1.5">
          <div className="text-[11px] font-black uppercase tracking-wider text-emerald-400">
            Instant Board Paper Studio
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Generate Any {board.name} {cls.label} Test in 60 Seconds
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Pick chapters manually or apply the official {cls.label} Pairing Scheme 2027 with shuffled Paper Codes A–D.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            href={`/select-questions?class=${cls.number}`}
            className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm transition-colors whitespace-nowrap"
          >
            Open Paper Generator &rarr;
          </Link>
          <Link
            href={`/pairing-scheme-2027/${cls.slug}`}
            className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-colors whitespace-nowrap"
          >
            {cls.label} Pairing Scheme 2027
          </Link>
        </div>
      </section>

      <section id="faqs" className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 scroll-mt-28">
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

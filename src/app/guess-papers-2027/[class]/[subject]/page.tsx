import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LandingShell } from "@/components/seo/LandingShell";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";
import {
  GUESS_PAPER_BOARDS,
  GUESS_PAPER_SUBJECTS,
  getAllGuessPaperParams,
  getGuessPaperEntry,
} from "@/lib/seo/guess-papers-2027";
import {
  BOARD_HASHTAGS,
  CLASS_HASHTAGS,
  GENERAL_HASHTAGS,
  formatHashtags,
} from "@/lib/seo/hashtags";

export async function generateStaticParams() {
  return getAllGuessPaperParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ class: string; subject: string }>;
}): Promise<Metadata> {
  const { class: classSlug, subject: subjectSlug } = await params;
  const entry = getGuessPaperEntry(classSlug, subjectSlug);
  if (!entry) return { title: "Not Found" };

  return {
    title: {
      absolute: entry.title,
    },
    description: entry.description,
    alternates: { canonical: entry.links.canonical },
    openGraph: {
      type: "website",
      locale: "en_PK",
      siteName: "PaperWala",
      title: entry.title,
      description: entry.description,
      url: entry.links.canonical,
      images: ["/opengraph-image"],
    },
    twitter: {
      card: "summary_large_image",
      title: entry.title,
      description: entry.description,
      images: ["/twitter-image"],
    },
  };
}

export default async function SubjectGuessPaper2027Page({
  params,
}: {
  params: Promise<{ class: string; subject: string }>;
}) {
  const { class: classSlug, subject: subjectSlug } = await params;
  const entry = getGuessPaperEntry(classSlug, subjectSlug);
  if (!entry) notFound();

  const { cls, subject, marks, highYieldChapters, examTips, faqs, links } = entry;
  const relatedSubjects = GUESS_PAPER_SUBJECTS.filter(
    (s) => s.slug !== subject.slug && s.classes.includes(cls.number)
  );

  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Guess Papers 2027", url: "/guess-papers-2027" },
        { name: `${cls.label} ${subject.name}`, url: links.canonical },
      ]}
      shareTitle={entry.title}
      pagePath={links.canonical}
      hashtags={formatHashtags([
        ...GENERAL_HASHTAGS.slice(0, 5),
        ...CLASS_HASHTAGS.slice(0, 4),
        ...BOARD_HASHTAGS.slice(0, 3),
      ])}
    >
      <FAQPageJsonLd faqs={faqs} />

      {/* Compact Hero + 4-Tile Unified Marks Strip */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
            {cls.label} &bull; {subject.name} &bull; {marks.totalMarks} Marks ({marks.timeAllowed})
          </span>
          <span className="inline-block px-3 py-1 rounded-full bg-white text-slate-700 border border-slate-200 text-xs font-bold">
            All 9 Punjab BISE Boards &amp; FBISE
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          {cls.label} {subject.name} Guess Paper 2027 – Punjab Board &amp; FBISE
        </h1>

        <p
          dir="rtl"
          lang="ur"
          className="font-urdu text-lg sm:text-xl font-bold text-emerald-900 bg-emerald-50/70 border border-emerald-200 rounded-2xl px-4 py-2.5 leading-loose"
        >
          {cls.urduLabel} {subject.urduName} گیس پیپر 2027 — پنجاب بورڈز اور فیڈرل بورڈ کے اہم ترین سوالات
        </p>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
          Focused <strong>{cls.label} {subject.name} Guess Paper 2027</strong> for all 9 Punjab BISE boards and FBISE Islamabad. Review high-yield chapters and generate a printable guess paper with answer key in seconds.
        </p>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-4">
            <div className="text-xl font-black text-slate-900 tabular-nums">{marks.totalMarks}</div>
            <div className="text-[11px] font-bold text-slate-600">Total Marks ({marks.timeAllowed})</div>
          </div>
          <div className="p-4 bg-emerald-50/70">
            <div className="text-xl font-black text-emerald-800 tabular-nums">{marks.mcqMarks}</div>
            <div className="text-[11px] font-bold text-emerald-900">Objective MCQs</div>
          </div>
          <div className="p-4">
            <div className="text-xl font-black text-slate-900 tabular-nums">{marks.shortMarks}</div>
            <div className="text-[11px] font-bold text-slate-600">Short Questions</div>
          </div>
          <div className="p-4">
            <div className="text-xl font-black text-slate-900 tabular-nums">{marks.longMarks}</div>
            <div className="text-[11px] font-bold text-slate-600">Long / Subjective</div>
          </div>
        </div>
      </section>

      {/* Sticky Section Jump Pills */}
      <nav
        aria-label="Page sections"
        className="sticky top-14 z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-2 bg-slate-50/90 backdrop-blur-md flex items-center gap-2 overflow-x-auto no-scrollbar"
      >
        <a
          href="#high-yield"
          className="px-3.5 py-2 rounded-full bg-slate-900 text-white text-xs font-bold shrink-0"
        >
          High-Yield Chapters ({highYieldChapters.length})
        </a>
        <a
          href="#generate-cta"
          className="px-3.5 py-2 rounded-full bg-white border border-slate-200 hover:border-emerald-400 text-slate-800 text-xs font-bold shrink-0"
        >
          Generate Guess Paper
        </a>
        <a
          href="#strategy"
          className="px-3.5 py-2 rounded-full bg-white border border-slate-200 hover:border-emerald-400 text-slate-800 text-xs font-bold shrink-0"
        >
          Exam Strategy
        </a>
        <a
          href="#faqs"
          className="px-3.5 py-2 rounded-full bg-white border border-slate-200 hover:border-emerald-400 text-slate-800 text-xs font-bold shrink-0"
        >
          FAQs
        </a>
      </nav>

      {/* Action-First Grouped High-Yield Chapters List */}
      <section id="high-yield" className="space-y-3 scroll-mt-28">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            High-Yield {cls.label} {subject.name} Chapters
          </h2>
          <span className="text-xs font-bold text-slate-600 tabular-nums">
            {highYieldChapters.length} priority chapters
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs divide-y divide-slate-200/80 overflow-hidden">
          {highYieldChapters.map((ch) => (
            <div
              key={`${ch.number}-${ch.title}`}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wide text-slate-600">
                    {ch.number}
                  </span>
                  <span
                    className={
                      ch.priority === "Very High"
                        ? "px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-extrabold"
                        : "px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold"
                    }
                  >
                    {ch.priority} Priority
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-slate-900">{ch.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{ch.focus}</p>
                <div className="text-xs font-bold text-emerald-800">
                  Expected: {ch.expectedQuestions}
                </div>
              </div>
              <Link
                href={links.selectQuestions}
                className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0 transition-colors whitespace-nowrap"
              >
                Generate Test &rarr;
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* High-Contrast Dark Bulk CTA Card */}
      <section
        id="generate-cta"
        className="bg-slate-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-lg scroll-mt-28"
      >
        <div className="space-y-1.5">
          <div className="text-[11px] font-black uppercase tracking-wider text-emerald-400">
            1-Click Top 20 Important &amp; Full Guess Paper
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Generate Complete {cls.label} {subject.name} 2027 Guess Paper
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Filter by Most Repeated BISE past paper questions, read solved chapter notes, or export A4 PDF &amp; Word (.docx).
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            href={links.selectQuestions}
            className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm transition-colors whitespace-nowrap"
          >
            Generate Guess Paper Now &rarr;
          </Link>
          <Link
            href={links.notes}
            className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-colors whitespace-nowrap"
          >
            Read Chapter Notes
          </Link>
          <Link
            href={links.pairingScheme}
            className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-colors whitespace-nowrap"
          >
            Pairing Scheme
          </Link>
        </div>
      </section>

      <section id="strategy" className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 scroll-mt-28">
        <h2 className="text-xl font-black text-slate-900">
          2027 Board Exam Preparation Strategy ({cls.label} {subject.name})
        </h2>
        <ul className="space-y-2.5 text-sm text-slate-700 list-disc pl-5">
          {examTips.map((tip) => (
            <li key={tip} className="leading-relaxed">
              {tip}
            </li>
          ))}
        </ul>

        <div className="pt-2 flex flex-wrap gap-2">
          {GUESS_PAPER_BOARDS.map((board) => (
            <span
              key={board.slug}
              className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
            >
              {board.name}
            </span>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          More {cls.label} Guess Papers 2027
        </h2>
        <div className="flex flex-wrap gap-2">
          {relatedSubjects.map((rel) => (
            <Link
              key={rel.slug}
              href={`/guess-papers-2027/${cls.slug}/${rel.slug}`}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-800 hover:text-emerald-900 text-xs font-bold transition-colors"
            >
              {cls.label} {rel.name} Guess Paper 2027
            </Link>
          ))}
          {links.paperGenerator && (
            <Link
              href={links.paperGenerator}
              className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold transition-colors"
            >
              {cls.label} {subject.name} Paper Generator &rarr;
            </Link>
          )}
        </div>
      </section>

      <section id="faqs" className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 scroll-mt-28">
        <h2 className="text-xl font-black text-slate-900">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <div
              key={faq.q}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1"
            >
              <h3 className="text-sm font-black text-slate-900">{faq.q}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </LandingShell>
  );
}

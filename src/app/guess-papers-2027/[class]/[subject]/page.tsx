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

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
            {cls.label} &bull; {subject.name} &bull; {marks.totalMarks} Marks ({marks.timeAllowed})
          </span>
          <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold">
            All 9 Punjab BISE Boards &amp; FBISE
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          {cls.label} {subject.name} Guess Paper 2027 – Punjab Board &amp; FBISE
        </h1>

        <p
          dir="rtl"
          lang="ur"
          className="font-urdu text-lg sm:text-xl font-bold text-emerald-900 bg-emerald-50/70 border border-emerald-200 rounded-2xl px-4 py-3 leading-loose"
        >
          {cls.urduLabel} {subject.urduName} گیس پیپر 2027 — پنجاب بورڈز اور فیڈرل بورڈ کے اہم ترین سوالات
        </p>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Focused <strong>{cls.label} {subject.name} Guess Paper 2027</strong> for students and
          teachers preparing for all 9 Punjab BISE boards and FBISE Islamabad. Review the most
          repeated chapters, expected {marks.totalMarks}-mark MCQ/Short/Long weightage, and generate
          a printable board-pattern guess paper with answer key in seconds.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={links.selectQuestions}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-sm transition-colors"
          >
            Generate Guess Paper Now &rarr;
          </Link>
          <Link
            href={links.notes}
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors"
          >
            Read Chapter Notes
          </Link>
          <Link
            href={links.modelPapers}
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm transition-colors"
          >
            Model Papers 2027
          </Link>
          <Link
            href={links.pairingScheme}
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm transition-colors"
          >
            {cls.label} Pairing Scheme 2027
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
          <div className="text-xs font-bold uppercase text-slate-500">Total Marks</div>
          <div className="text-2xl font-black text-slate-900">{marks.totalMarks}</div>
          <div className="text-xs text-slate-500">{marks.timeAllowed}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
          <div className="text-xs font-bold uppercase text-emerald-700">Objective MCQs</div>
          <div className="text-2xl font-black text-emerald-700">{marks.mcqMarks}</div>
          <div className="text-xs text-slate-500">Bubble sheet / OMR</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
          <div className="text-xs font-bold uppercase text-indigo-700">Short Questions</div>
          <div className="text-2xl font-black text-indigo-700">{marks.shortMarks}</div>
          <div className="text-xs text-slate-500">2 marks each (standard)</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
          <div className="text-xs font-bold uppercase text-amber-700">Long / Subjective</div>
          <div className="text-2xl font-black text-amber-700">{marks.longMarks}</div>
          <div className="text-xs text-slate-500">High-weightage section</div>
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            High-Yield {cls.label} {subject.name} Chapters &amp; Topics for 2027
          </h2>
          <p className="text-sm text-slate-600">
            Priority topics selected from recurring Punjab BISE &amp; FBISE past papers and official pairing trends:
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          {highYieldChapters.map((ch) => (
            <div
              key={`${ch.number}-${ch.title}`}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                  {ch.number}
                </span>
                <span
                  className={
                    ch.priority === "Very High"
                      ? "px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold"
                      : "px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold"
                  }
                >
                  {ch.priority} Priority
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-slate-900">{ch.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{ch.focus}</p>
              <div className="text-xs font-bold text-emerald-800 pt-1">
                Expected: {ch.expectedQuestions}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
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

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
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

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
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

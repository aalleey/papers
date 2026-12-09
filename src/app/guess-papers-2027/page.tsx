import type { Metadata } from "next";
import Link from "next/link";
import { LandingShell } from "@/components/seo/LandingShell";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";
import {
  GUESS_PAPER_BOARDS,
  GUESS_PAPER_CLASSES,
  GUESS_PAPER_SUBJECTS,
  GUESS_PAPERS_HUB_FAQS,
} from "@/lib/seo/guess-papers-2027";
import {
  BOARD_HASHTAGS,
  CLASS_HASHTAGS,
  GENERAL_HASHTAGS,
  formatHashtags,
} from "@/lib/seo/hashtags";

const HUB_TITLE = "Guess Papers 2027 – 9th to 12th Punjab Board | PaperWala";
const HUB_DESCRIPTION =
  "Access 2027 Guess Papers for 9th, 10th, 11th & 12th class across all 9 Punjab BISE boards & FBISE. High-yield chapters, MCQs & paper maker.";

export const metadata: Metadata = {
  title: {
    absolute: HUB_TITLE,
  },
  description: HUB_DESCRIPTION,
  alternates: { canonical: "/guess-papers-2027" },
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "PaperWala",
    title: HUB_TITLE,
    description: HUB_DESCRIPTION,
    url: "/guess-papers-2027",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: HUB_TITLE,
    description: HUB_DESCRIPTION,
    images: ["/twitter-image"],
  },
};

export default function GuessPapers2027HubPage() {
  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Guess Papers 2027", url: "/guess-papers-2027" },
      ]}
      shareTitle={HUB_TITLE}
      pagePath="/guess-papers-2027"
      hashtags={formatHashtags([
        ...GENERAL_HASHTAGS.slice(0, 5),
        ...CLASS_HASHTAGS.slice(0, 4),
        ...BOARD_HASHTAGS.slice(0, 3),
      ])}
    >
      <FAQPageJsonLd faqs={GUESS_PAPERS_HUB_FAQS} />

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
          All 9 Punjab BISE Boards &amp; FBISE &bull; Matric &amp; Inter 2027
        </span>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          Punjab Board &amp; FBISE Guess Papers 2027 – 9th, 10th, 11th &amp; 12th Class
        </h1>

        <p
          dir="rtl"
          lang="ur"
          className="font-urdu text-lg sm:text-xl font-bold text-emerald-900 bg-emerald-50/70 border border-emerald-200 rounded-2xl px-4 py-3 leading-loose"
        >
          پنجاب کے تمام 9 تعلیمی بورڈز اور فیڈرل بورڈ کے گیس پیپرز 2027 — نہم، دہم، فرسٹ ایئر اور سیکنڈ ایئر
        </p>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Prepare smarter for annual board exams with PaperWala&apos;s{" "}
          <strong>Guess Papers 2027</strong> for 9th, 10th, 11th, and 12th class.
          Every subject guide includes high-yield board chapters, expected MCQ,
          Short, and Long question weightage, chapter notes, and 1-click board-pattern
          paper generation for teachers and students.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/select-questions"
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-sm transition-colors"
          >
            Generate Guess Paper Now &rarr;
          </Link>
          <Link
            href="/notes"
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors"
          >
            Read Chapter Notes
          </Link>
          <Link
            href="/model-papers-2027"
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm transition-colors"
          >
            Model Papers 2027
          </Link>
          <Link
            href="/pairing-scheme-2027"
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm transition-colors"
          >
            Pairing Scheme 2027
          </Link>
        </div>
      </section>

      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            Browse Guess Papers 2027 by Class &amp; Subject
          </h2>
          <p className="text-sm text-slate-600">
            Select your class and subject to view high-yield chapters, expected marks weightage, and board exam tips.
          </p>
        </div>

        <div className="grid gap-5">
          {GUESS_PAPER_CLASSES.map((cls) => (
            <div
              key={cls.slug}
              className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">
                    {cls.streamLabel}
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900">
                    {cls.label} Guess Papers 2027
                  </h3>
                </div>
                <div className="flex items-center gap-3">
                  <span dir="rtl" lang="ur" className="font-urdu text-sm font-bold text-slate-600">
                    {cls.urduLabel}
                  </span>
                  <Link
                    href={`/pairing-scheme-2027/${cls.slug}`}
                    className="text-xs font-bold text-emerald-700 hover:underline"
                  >
                    Pairing Scheme &rarr;
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {GUESS_PAPER_SUBJECTS.filter((s) => s.classes.includes(cls.number)).map(
                  (sub) => (
                    <Link
                      key={`${cls.slug}-${sub.slug}`}
                      href={`/guess-papers-2027/${cls.slug}/${sub.slug}`}
                      className="group p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition-colors flex flex-col justify-between gap-1"
                    >
                      <span className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-emerald-800">
                        {sub.name}
                      </span>
                      <span
                        dir="rtl"
                        lang="ur"
                        className="font-urdu text-xs text-slate-500 group-hover:text-emerald-700"
                      >
                        {sub.urduName}
                      </span>
                    </Link>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          Covered Boards: All 9 Punjab BISE Boards &amp; FBISE Islamabad
        </h2>
        <p className="text-sm text-slate-600">
          These 2027 Guess Papers align with the unified Punjab Curriculum &amp; Textbook Board (PCTB / PECTAA) syllabus
          and Federal Board (FBISE) SLO exam framework:
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {GUESS_PAPER_BOARDS.map((board) => (
            <div
              key={board.slug}
              className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-0.5"
            >
              <div className="text-xs font-black text-slate-900">{board.name}</div>
              <div dir="rtl" lang="ur" className="font-urdu text-xs text-emerald-800">
                {board.urduName}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {GUESS_PAPERS_HUB_FAQS.map((faq) => (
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

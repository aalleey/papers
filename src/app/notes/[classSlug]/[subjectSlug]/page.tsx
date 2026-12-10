import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { getNotesSubject } from "@/lib/notes";
import { SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

const siteUrl = SITE_URL;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ classSlug: string; subjectSlug: string }>;
}): Promise<Metadata> {
  const { classSlug, subjectSlug } = await params;
  const data = await getNotesSubject(classSlug, subjectSlug);
  if (!data) return {};

  const { cls, subject } = data;
  const path = `/notes/${cls.slug}/${subject.slug}`;
  const fullTitle = `${cls.name} ${subject.name} Notes & Solved MCQs | PaperWala`;
  const description = `Study ${cls.name} ${subject.name} chapter-wise solved MCQs (${subject.mcqCount}), short (${subject.shortCount}) & long questions (${subject.longCount}) in English & Urdu.`;

  return {
    title: { absolute: fullTitle },
    description,
    keywords: [
      `${cls.name.toLowerCase()} ${subject.name.toLowerCase()} notes`,
      `${cls.name.toLowerCase()} ${subject.name.toLowerCase()} solved mcqs`,
      `${cls.name.toLowerCase()} ${subject.name.toLowerCase()} short questions`,
      `${cls.name.toLowerCase()} ${subject.name.toLowerCase()} chapter wise questions`,
      `${subject.name.toLowerCase()} 2026-27 syllabus notes`,
    ],
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      locale: "en_PK",
      alternateLocale: ["ur_PK", "en_US"],
      siteName: "PaperWala",
      title: fullTitle,
      description,
      url: path,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/twitter-image"],
    },
  };
}

export default async function SubjectNotesPage({
  params,
}: {
  params: Promise<{ classSlug: string; subjectSlug: string }>;
}) {
  const { classSlug, subjectSlug } = await params;
  const data = await getNotesSubject(classSlug, subjectSlug);
  if (!data) notFound();

  const { cls, subject } = data;
  const pageUrl = `${siteUrl}/notes/${cls.slug}/${subject.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        url: pageUrl,
        name: `${cls.name} ${subject.name} Chapter-Wise Notes & Solved MCQs`,
        description: `Complete chapter-wise solved MCQs, short questions, and long questions for ${cls.displayName} ${subject.name}.`,
        inLanguage: ["en-PK", "ur-PK"],
      },
      {
        "@type": "ItemList",
        name: `${cls.name} ${subject.name} Units`,
        numberOfItems: subject.chapters.length,
        itemListElement: subject.chapters.map((ch, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: `Unit ${ch.number}: ${ch.title}`,
          url: `${pageUrl}/${ch.slug}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Study Notes", item: `${siteUrl}/notes` },
          { "@type": "ListItem", position: 3, name: `${cls.name} ${subject.name}`, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteNavbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        <nav
          aria-label="Breadcrumb"
          className="text-xs font-medium text-slate-600 flex flex-wrap items-center gap-1.5"
        >
          <Link href="/" className="hover:text-emerald-700 hover:underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/notes" className="hover:text-emerald-700 hover:underline">
            Study Notes
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 font-semibold">
            {cls.name} {subject.name}
          </span>
        </nav>

        {/* Compact Subject Hero */}
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>{cls.displayName} &bull; Chapter-Wise Notes &amp; Tests</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
              {cls.name} {subject.name} Notes &amp; Test Series
            </h1>
            {subject.nameUr && (
              <span className="font-urdu text-xl font-bold text-emerald-800" dir="rtl">
                ({subject.nameUr})
              </span>
            )}
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Open any unit for solved MCQs, short &amp; long answers in English and Urdu Nastaliq, practice interactive MCQ quizzes, or generate a printable BISE/FBISE test.
          </p>

          {/* 4-Tile Unified Summary Strip */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            <div className="p-4">
              <div className="text-xl font-black text-slate-900 tabular-nums">{subject.chapters.length}</div>
              <div className="text-[11px] font-bold text-slate-600">Published Units</div>
            </div>
            <div className="p-4 bg-emerald-50/70">
              <div className="text-xl font-black text-emerald-800 tabular-nums">{subject.mcqCount}</div>
              <div className="text-[11px] font-bold text-emerald-900">Solved MCQs</div>
            </div>
            <div className="p-4">
              <div className="text-xl font-black text-slate-900 tabular-nums">{subject.shortCount}</div>
              <div className="text-[11px] font-bold text-slate-600">Short Questions</div>
            </div>
            <div className="p-4">
              <div className="text-xl font-black text-slate-900 tabular-nums">{subject.longCount}</div>
              <div className="text-[11px] font-bold text-slate-600">Long Questions</div>
            </div>
          </div>
        </section>

        {/* Sticky Section Jump Pills */}
        <nav
          aria-label="Page sections"
          className="sticky top-14 z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-2 bg-slate-50/90 backdrop-blur-md flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          <a
            href="#chapter-list"
            className="px-3.5 py-2 rounded-full bg-slate-900 text-white text-xs font-bold shrink-0"
          >
            Chapter-Wise Notes ({subject.chapters.length})
          </a>
          <a
            href="#full-book-cta"
            className="px-3.5 py-2 rounded-full bg-white border border-slate-200 hover:border-emerald-400 text-slate-800 text-xs font-bold shrink-0"
          >
            Full-Book Test
          </a>
          <a
            href="#study-guide"
            className="px-3.5 py-2 rounded-full bg-white border border-slate-200 hover:border-emerald-400 text-slate-800 text-xs font-bold shrink-0"
          >
            How to Use
          </a>
        </nav>

        {/* Action-First Grouped Chapter Row List */}
        <section id="chapter-list" className="space-y-3 scroll-mt-28" aria-labelledby="units-heading">
          <div className="flex items-center justify-between gap-2 px-1">
            <h2 id="units-heading" className="text-lg sm:text-xl font-black tracking-tight text-slate-900">
              Chapter-Wise Notes &amp; Tests
            </h2>
            <span className="text-xs font-bold text-slate-600 tabular-nums">
              {subject.chapters.length} {subject.chapters.length === 1 ? "unit" : "units"}
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs divide-y divide-slate-200/80 overflow-hidden">
            {subject.chapters.map((ch) => (
              <article
                key={ch.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-900 font-black text-xs flex items-center justify-center shrink-0 tabular-nums">
                    {String(ch.number).padStart(2, "0")}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <Link
                        href={`/notes/${cls.slug}/${subject.slug}/${ch.slug}`}
                        className="text-sm sm:text-base font-black text-slate-900 hover:text-emerald-700 transition-colors"
                      >
                        {ch.title}
                      </Link>
                      {ch.titleUr && (
                        <span
                          dir="rtl"
                          className="font-urdu text-xs sm:text-sm font-bold text-emerald-900/85"
                        >
                          ({ch.titleUr})
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-medium text-slate-600 tabular-nums">
                      Unit {ch.number} &bull; {ch.mcqCount} MCQs, {ch.shortCount} Short, {ch.longCount} Long &bull; Bilingual + Answer Key
                    </div>
                  </div>
                </div>

                {/* Mobile-friendly stacked/wrapped action buttons (>=44px touch height) */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 w-full sm:w-auto">
                  <Link
                    href={`/notes/${cls.slug}/${subject.slug}/${ch.slug}`}
                    className="flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition-colors whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Open Notes</span>
                  </Link>
                  {ch.mcqCount > 0 && (
                    <Link
                      href={`/notes/${cls.slug}/${subject.slug}/${ch.slug}/quiz`}
                      className="flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-emerald-500 text-slate-800 font-bold text-xs transition-colors whitespace-nowrap"
                    >
                      <span>MCQ Quiz</span>
                    </Link>
                  )}
                  <Link
                    href={`/select-questions?subject_id=${encodeURIComponent(
                      ch.subjectId
                    )}&chapter_id=${encodeURIComponent(ch.id)}`}
                    className="flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors whitespace-nowrap"
                  >
                    <span>Make Test</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* High-Contrast Dark Bulk CTA Card */}
        <section
          id="full-book-cta"
          className="bg-slate-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-lg scroll-mt-28"
        >
          <div className="space-y-1.5">
            <div className="text-[11px] font-black uppercase tracking-wider text-emerald-400">
              Full-Book &amp; Half-Book Paper Generator
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Generate Half-Book or Full-Book {cls.name} {subject.name} Paper
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Includes Bilingual Urdu Nastaliq, OMR Bubble Sheet &amp; Solved Answer Key — ready for 1-click A4 PDF or Word (.docx).
            </p>
          </div>
          <Link
            href={`/select-questions?subject_id=${encodeURIComponent(subject.primarySubjectId)}`}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shrink-0 transition-colors whitespace-nowrap"
          >
            <span>Generate Full Paper</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        {/* Supporting Study Guide Below Action Lists */}
        <section
          id="study-guide"
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 scroll-mt-28"
        >
          <h2 className="text-lg font-black text-slate-900">
            How to Use {cls.name} {subject.name} Notes &amp; Test Series
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Students can open any chapter to read solved exercise &amp; conceptual questions, download chapter PDFs, or take timed MCQ quizzes. Teachers can click <strong>Make Test</strong> on any unit or use the Full-Book Paper Generator above to assemble custom BISE/FBISE tests in under a minute.
          </p>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>&copy; {new Date().getFullYear()} PaperWala PK. Study Notes &amp; Exam Studio.</div>
          <div className="flex flex-wrap items-center gap-4 font-semibold text-slate-600">
            <Link href="/" className="hover:text-emerald-700">Home</Link>
            <Link href="/notes" className="hover:text-emerald-700">All Notes</Link>
            <Link href="/paper-maker" className="hover:text-emerald-700">Paper Makers</Link>
            <Link href="/pricing" className="hover:text-emerald-700">Pricing</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

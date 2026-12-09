import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, FileText, Sparkles } from "lucide-react";
import { ChapterMcqQuiz } from "@/components/ChapterMcqQuiz";
import { SiteNavbar } from "@/components/SiteNavbar";
import { BreadcrumbListJsonLd } from "@/components/seo/JsonLd";
import { getCurrentClient, isCurrentUserAdmin } from "@/lib/auth";
import { getNotesChapter } from "@/lib/notes";
import { SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

function buildQuizTitle(className: string, subjectName: string, chapterNumber: number): string {
  const candidates = [
    `${className} ${subjectName} Unit ${chapterNumber} Online MCQ Quiz | PaperWala`,
    `${className} ${subjectName} Ch ${chapterNumber} Online MCQ Quiz | PaperWala`,
    `${className} ${subjectName} Ch ${chapterNumber} MCQ Quiz | PaperWala`,
    `${className} ${subjectName} Unit ${chapterNumber} MCQs | PaperWala`,
  ];

  for (const candidate of candidates) {
    if (candidate.length >= 48 && candidate.length <= 62) {
      return candidate;
    }
  }

  const underLimit = candidates.find((c) => c.length <= 62);
  if (underLimit) return underLimit;

  return `${className} ${subjectName} Ch ${chapterNumber} Quiz | PaperWala`.slice(0, 62);
}

function buildQuizDescription(
  className: string,
  subjectName: string,
  chapterNumber: number,
  chapterTitle: string,
  mcqCount: number
): string {
  if (mcqCount > 0) {
    const withTitle = `Practice ${mcqCount} solved MCQs for ${className} ${subjectName} Unit ${chapterNumber} (${chapterTitle}) in English & Urdu. Instant score, timer & result card.`;
    if (withTitle.length >= 130 && withTitle.length <= 155) {
      return withTitle;
    }

    const concise = `Practice ${mcqCount} solved MCQs for ${className} ${subjectName} Unit ${chapterNumber} in English & Urdu with live timer, instant feedback & shareable score card.`;
    if (concise.length <= 155) {
      return concise;
    }
    return concise.slice(0, 152).trimEnd() + "...";
  }

  const emptyDesc = `Interactive online MCQ practice quiz for ${className} ${subjectName} Unit ${chapterNumber} in English & Urdu with instant feedback and shareable score cards.`;
  return emptyDesc.length <= 155 ? emptyDesc : emptyDesc.slice(0, 152).trimEnd() + "...";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ classSlug: string; subjectSlug: string; chapterSlug: string }>;
}): Promise<Metadata> {
  const { classSlug, subjectSlug, chapterSlug } = await params;
  const data = await getNotesChapter(classSlug, subjectSlug, chapterSlug);
  if (!data) return {};

  const { cls, subject, chapter } = data;
  const quizPath = `/notes/${cls.slug}/${subject.slug}/${chapter.slug}/quiz`;
  const canonicalUrl = `${SITE_URL}${quizPath}`;
  const fullTitle = buildQuizTitle(cls.name, subject.name, chapter.number);
  const description = buildQuizDescription(
    cls.name,
    subject.name,
    chapter.number,
    chapter.title,
    chapter.mcqCount
  );

  return {
    title: { absolute: fullTitle },
    description,
    keywords: [
      `${cls.name.toLowerCase()} ${subject.name.toLowerCase()} chapter ${chapter.number} mcq quiz`,
      `${cls.name.toLowerCase()} ${subject.name.toLowerCase()} unit ${chapter.number} online test`,
      `${chapter.title.toLowerCase()} mcqs online quiz`,
      `${cls.name.toLowerCase()} ${subject.name.toLowerCase()} solved mcqs`,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: "en_PK",
      alternateLocale: ["ur_PK", "en_US"],
      siteName: "PaperWala",
      title: fullTitle,
      description,
      url: canonicalUrl,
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

export default async function ChapterMcqQuizPage({
  params,
}: {
  params: Promise<{ classSlug: string; subjectSlug: string; chapterSlug: string }>;
}) {
  const { classSlug, subjectSlug, chapterSlug } = await params;
  const [data, clientUser, isAdmin] = await Promise.all([
    getNotesChapter(classSlug, subjectSlug, chapterSlug),
    getCurrentClient(),
    isCurrentUserAdmin(),
  ]);

  if (!data) notFound();

  const { cls, subject, chapter } = data;
  const mcqQuestions = chapter.questions.filter((q) => q.type === "mcq");

  const notesPath = `/notes/${cls.slug}/${subject.slug}/${chapter.slug}`;
  const subjectPath = `/notes/${cls.slug}/${subject.slug}`;
  const quizPath = `${notesPath}/quiz`;
  const quizUrl = `${SITE_URL}${quizPath}`;
  const generatorUrl = `/select-questions?subject_id=${encodeURIComponent(
    chapter.subjectId
  )}&chapter_id=${encodeURIComponent(chapter.id)}`;

  const { questions: _unusedQuestions, ...chapterSummary } = chapter;
  void _unusedQuestions;

  const otherChapters = subject.chapters
    .filter((c) => c.slug !== chapter.slug && c.mcqCount > 0)
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <BreadcrumbListJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Study Notes", url: "/notes" },
          { name: `${cls.name} ${subject.name}`, url: subjectPath },
          { name: `Unit ${chapter.number}: ${chapter.title}`, url: notesPath },
          { name: "MCQ Quiz", url: quizPath },
        ]}
      />

      <SiteNavbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Visual Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-1.5"
        >
          <Link href="/" className="hover:text-emerald-700 hover:underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/notes" className="hover:text-emerald-700 hover:underline">
            Study Notes
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={subjectPath} className="hover:text-emerald-700 hover:underline">
            {cls.name} {subject.name}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={notesPath} className="hover:text-emerald-700 hover:underline">
            Unit {chapter.number}: {chapter.title}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-800 font-semibold">MCQ Quiz</span>
        </nav>

        {/* Compact Quiz Hero */}
        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {cls.displayName} &bull; {subject.name} &bull; Unit {chapter.number}
                </span>
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                {mcqQuestions.length} Interactive MCQs
              </span>
            </div>

            <Link
              href={notesPath}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Chapter Notes</span>
            </Link>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 leading-tight">
            {cls.name} {subject.name} Unit {chapter.number}: {chapter.title} — Online MCQ Quiz
          </h1>

          {chapter.titleUr && (
            <p
              dir="rtl"
              lang="ur"
              className="font-urdu text-right text-lg sm:text-xl font-bold text-emerald-900 leading-loose bg-emerald-50/60 border border-emerald-100 rounded-2xl px-4 py-2"
              style={{ fontFamily: "var(--font-urdu), 'Noto Nastaliq Urdu', serif" }}
            >
              باب {chapter.number}: {chapter.titleUr} — آن لائن معروضی کوئز
            </p>
          )}
        </section>

        {/* Interactive Quiz Component */}
        <ChapterMcqQuiz
          chapter={chapterSummary}
          questions={mcqQuestions}
          backToNotesUrl={notesPath}
          generatorUrl={generatorUrl}
          quizUrl={quizUrl}
          client={clientUser}
          isAdmin={isAdmin}
        />

        {/* Other Chapter Quizzes */}
        {otherChapters.length > 0 && (
          <section
            className="pt-6 border-t border-slate-200 space-y-4"
            aria-labelledby="other-quizzes-heading"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="other-quizzes-heading"
                className="text-lg font-black tracking-tight text-slate-900"
              >
                More {cls.name} {subject.name} Chapter MCQ Quizzes
              </h2>
              <div className="flex items-center gap-3 text-xs font-bold">
                <Link
                  href={subjectPath}
                  className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>All {subject.name} Units</span>
                </Link>
                <Link
                  href={generatorUrl}
                  className="inline-flex items-center gap-1 text-slate-700 hover:text-emerald-700 hover:underline"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Paper Maker</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {otherChapters.map((och) => (
                <Link
                  key={och.id}
                  href={`/notes/${cls.slug}/${subject.slug}/${och.slug}/quiz`}
                  className="p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-emerald-300 hover:shadow-xs transition-all space-y-1"
                >
                  <div className="text-[11px] font-bold text-emerald-700 uppercase">
                    Unit {och.number} &bull; {och.mcqCount} MCQs
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">{och.title}</div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            &copy; {new Date().getFullYear()} PaperWala PK. Online MCQ Quizzes &amp; Board Exam
            Generator.
          </div>
          <div className="flex flex-wrap items-center gap-4 font-semibold text-slate-600">
            <Link href="/" className="hover:text-emerald-700">
              Home
            </Link>
            <Link href="/notes" className="hover:text-emerald-700">
              Study Notes
            </Link>
            <Link href="/select-questions" className="hover:text-emerald-700">
              Paper Maker
            </Link>
            <Link href="/pricing" className="hover:text-emerald-700">
              Pricing
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Layers,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import {
  SMART_SYLLABUS_NOTIFICATION,
  SMART_SYLLABUS_SUBJECTS,
  getNotificationForSubject,
  getSmartSyllabusBySlug,
} from "@/lib/smart-syllabus";
import { SITE_URL } from "@/lib/site-url";

const siteUrl = SITE_URL;

export function generateStaticParams() {
  return SMART_SYLLABUS_SUBJECTS.map((sub) => ({ slug: sub.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sub = getSmartSyllabusBySlug(slug);
  if (!sub) return {};

  const canonical = `/smart-syllabus/${sub.slug}`;
  const metaTitle = `${sub.classLabel} ${sub.subjectName} Smart Syllabus ${sub.session} | PaperWala`;
  const metaDescription = `Download ${sub.classLabel} ${sub.subjectName} Smart Syllabus ${sub.session} (ALP) PDF for Punjab Boards. View deleted topics, pairing scheme & model paper.`;
  return {
    title: { absolute: metaTitle },
    description: metaDescription,
    keywords: [
      ...sub.keywords,
      "smart syllabus 2026-27 punjab board",
      "pectaa alp 2026-27",
      "PaperWala",
    ],
    alternates: {
      canonical,
    },
    openGraph: {
      type: "article",
      locale: "en_PK",
      alternateLocale: ["ur_PK", "en_US"],
      siteName: "PaperWala",
      title: metaTitle,
      description: metaDescription,
      url: canonical,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: metaTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      images: ["/twitter-image"],
    },
  };
}

export default async function SmartSyllabusSubjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sub = getSmartSyllabusBySlug(slug);
  if (!sub) notFound();

  const notif = getNotificationForSubject(sub);
  const pageUrl = `${siteUrl}/smart-syllabus/${sub.slug}`;
  const otherSubjects = SMART_SYLLABUS_SUBJECTS.filter((s) => s.slug !== sub.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${pageUrl}#article`,
        headline: sub.seoTitle,
        description: sub.seoDescription,
        datePublished: "2026-11-06",
        dateModified: "2026-11-06",
        inLanguage: ["en-PK", "ur-PK"],
        author: { "@type": "Organization", name: "PaperWala" },
        publisher: {
          "@type": "Organization",
          name: "PaperWala",
          url: siteUrl,
        },
        mainEntityOfPage: pageUrl,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Smart Syllabus 2026-27",
            item: `${siteUrl}/smart-syllabus`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `${sub.classLabel} ${sub.subjectName}`,
            item: pageUrl,
          },
        ],
      },
      ...(sub.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: sub.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteNavbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-1.5"
        >
          <Link href="/" className="hover:text-emerald-700 hover:underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/smart-syllabus" className="hover:text-emerald-700 hover:underline">
            Smart Syllabus 2026–27
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-800 font-semibold">
            {sub.classLabel} {sub.subjectName}
          </span>
        </nav>

        {/* Hero Card */}
        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/smart-syllabus"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Smart Syllabus Subjects</span>
            </Link>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
              {notif.notificationNo}
            </span>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {sub.classLabel} &bull; PECTAA Smart Syllabus (ALP {sub.session})
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 leading-tight">
              {sub.classLabel} {sub.subjectName} Smart Syllabus {sub.session} — Deleted Topics &amp; Pairing Scheme {sub.examYear}
            </h1>
            <p className="font-urdu text-lg font-bold text-emerald-800">
              {sub.subjectNameUr} — سمارٹ سلیبس 2026-27، حذف شدہ عنوانات اور پیئرنگ سکیم
            </p>
          </div>

          {/* Official Note */}
          <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200/80 text-xs sm:text-sm text-rose-950 font-semibold leading-relaxed">
            <strong className="text-rose-800">Official PECTAA Note:</strong> {sub.officialNote}
          </div>

          {/* Summary Telemetry */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">
                Total Marks
              </span>
              <strong className="text-lg font-black text-slate-900">{sub.totalMarks}</strong>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">
                Objective / Subjective
              </span>
              <strong className="text-base font-black text-emerald-700">
                {sub.objectiveMarks} + {sub.subjectiveMarks}
              </strong>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 col-span-2">
              <span className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Exam Duration</span>
              </span>
              <strong className="text-xs sm:text-sm font-black text-slate-900">
                {sub.duration}
              </strong>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href={`${notif.pdfUrl}#page=${sub.pdfStartPage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-sm"
            >
              <FileText className="w-4 h-4" />
              <span>View Official PDF (Page {sub.pdfStartPage})</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={`${notif.pdfUrl}#page=${sub.pdfModelPaperPage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-extrabold"
            >
              <BookOpen className="w-4 h-4" />
              <span>Model Paper PDF (Page {sub.pdfModelPaperPage})</span>
            </a>
            <a
              href={notif.pdfUrl}
              download={notif.pdfFilename}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold"
            >
              <Download className="w-4 h-4 text-emerald-600" />
              <span>Download Full PDF</span>
            </a>
          </div>
        </section>

        {/* Chapter-Wise Deleted Topics Table */}
        <section className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-rose-600" />
                <span>Chapter-Wise Deleted / Excluded Topics &amp; Exercises</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                All topics and exercise questions listed below are excluded from BISE Annual Examination {sub.examYear}.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 text-[11px] font-black">
              {sub.exclusions.length} Chapters / Units Listed
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {sub.exclusions.map((ex) => (
              <div
                key={ex.chapterNo}
                className={`p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 ${
                  ex.fullChapterDeleted ? "bg-rose-50/40" : "hover:bg-slate-50/70"
                }`}
              >
                <div className="md:col-span-4 space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-black ${
                        ex.fullChapterDeleted
                          ? "bg-rose-600 text-white"
                          : "bg-slate-900 text-white"
                      }`}
                    >
                      Ch / Unit {ex.chapterNo}
                    </span>
                    {ex.fullChapterDeleted && (
                      <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 text-[10px] font-black uppercase">
                        Full Unit Deleted
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-black text-slate-900">{ex.chapterName}</h3>
                  {ex.pageNos && (
                    <span className="text-[11px] font-semibold text-slate-500 block">
                      Book Pages: {ex.pageNos}
                    </span>
                  )}
                </div>

                <div className="md:col-span-8 space-y-2 text-xs">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-rose-700 block mb-1">
                      Excluded Topics
                    </span>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 font-medium">
                      {ex.deletedTopics.map((topic, idx) => (
                        <li key={idx}>{topic}</li>
                      ))}
                    </ul>
                  </div>

                  {ex.deletedExercises && ex.deletedExercises.length > 0 && (
                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 block mb-1">
                        Excluded Exercise Questions
                      </span>
                      <ul className="space-y-1 text-slate-600 font-medium">
                        {ex.deletedExercises.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Official 2027 Pairing Scheme */}
        <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-600" />
                <span>
                  Official Pairing Scheme — {sub.classLabel} {sub.subjectName} (Annual Exam {sub.examYear})
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Marks distribution &amp; paper setter instructions notified by PECTAA for all 9 Punjab Boards.
              </p>
            </div>
            <a
              href={`${notif.pdfUrl}#page=${sub.pdfPairingPage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-extrabold text-indigo-700 hover:underline inline-flex items-center gap-1"
            >
              <span>Official Pairing Page (p.{sub.pdfPairingPage})</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {sub.pairingScheme.map((row, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase">
                    {row.section}
                  </span>
                  <h3 className="text-sm font-black text-slate-900">{row.title}</h3>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {row.details.map((d, dIdx) => (
                      <li key={dIdx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-black shrink-0 self-start">
                  {row.marks}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Generate Paper CTA */}
        <section className="rounded-3xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-md">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-emerald-300 text-xs font-black uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>PaperWala Smart Syllabus Paper Maker</span>
            </div>
            <h2 className="text-xl font-black">
              Generate {sub.classLabel} {sub.subjectName} Paper Following 2026–27 Smart Syllabus
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-xl">
              Use PaperWala&apos;s online board paper generator with 1-click Skip ALP, academy crest branding, Urdu Nastaliq &amp; English bilingual layout, and instant PDF/DOCX export.
            </p>
          </div>
          <Link
            href="/select-questions"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs sm:text-sm shrink-0 shadow-lg"
          >
            <span>Generate {sub.subjectName} Paper</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        {/* FAQs */}
        {sub.faqs.length > 0 && (
          <section className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4 shadow-xs">
            <h2 className="text-lg font-black text-slate-900">
              FAQs — {sub.classLabel} {sub.subjectName} Smart Syllabus {sub.session}
            </h2>
            <div className="space-y-3">
              {sub.faqs.map((faq) => (
                <div
                  key={faq.q}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1"
                >
                  <h3 className="text-sm font-black text-slate-900">{faq.q}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Internal SEO Cross-Links to Other Subjects */}
        <section className="space-y-3">
          <h2 className="text-base font-black text-slate-900">
            Other Grade-9 Smart Syllabus 2026–27 Subjects
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {otherSubjects.map((other) => (
              <Link
                key={other.slug}
                href={`/smart-syllabus/${other.slug}`}
                className="p-4 rounded-2xl bg-white hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 transition-all flex items-center justify-between gap-2 shadow-2xs"
              >
                <div className="min-w-0">
                  <div className="text-xs font-black text-slate-900 truncate">
                    {other.classLabel} {other.subjectName}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {other.totalMarks} Marks &bull; {other.exclusions.length} Reduced Units
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

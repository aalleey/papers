import type { Metadata } from "next";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Calendar,
  Download,
  FileCheck2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SmartSyllabusExplorer } from "@/components/SmartSyllabusExplorer";
import { AdSlot } from "@/components/AdSlot";
import {
  SMART_SYLLABUS_NOTIFICATION,
  SMART_SYLLABUS_SUBJECTS,
} from "@/lib/smart-syllabus";
import { SITE_URL } from "@/lib/site-url";

const siteUrl = SITE_URL;
const hubUrl = `${siteUrl}/smart-syllabus`;

const pageTitle =
  "Smart Syllabus 2026-27 Punjab Board (ALP PDF) | PaperWala";
const pageDescription =
  "Download official PECTAA Smart Syllabus 2026-27 (ALP) PDFs for 9th, 10th, 11th & 12th class with deleted topics, 2027 pairing schemes & model papers.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  keywords: [
    "smart syllabus 2026-27",
    "9th class smart syllabus 2026-27 punjab board",
    "pectaa smart syllabus 2026-27 pdf download",
    "alp 2026-27 9th class notification",
    "bise lahore smart syllabus 2026-27",
    "9th class pairing scheme 2027 punjab board",
    "9th class deleted topics 2026-27",
    "9th class physics smart syllabus 2026-27",
    "9th class chemistry smart syllabus 2026-27",
    "9th class math smart syllabus 2026-27",
    "9th class biology smart syllabus 2026-27",
    "9th class english smart syllabus 2026-27",
    "9th class urdu smart syllabus 2026-27",
    "9th class islamiyat smart syllabus 2026-27",
    "سمارٹ سلیبس 2026-27 جماعت نہم",
    "PaperWala smart syllabus",
  ],
  alternates: {
    canonical: "/smart-syllabus",
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    alternateLocale: ["ur_PK", "en_US"],
    siteName: "PaperWala",
    title: pageTitle,
    description: pageDescription,
    url: "/smart-syllabus",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: pageTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: ["/twitter-image"],
  },
};

const HUB_FAQS = [
  {
    q: "Which boards follow the PECTAA Smart Syllabus 2026-27 (ALP)?",
    a: "All 9 Punjab Boards — BISE Lahore, Gujranwala, Rawalpindi, Sargodha, Faisalabad, Sahiwal, Multan, Dera Ghazi Khan, and Bahawalpur — follow the official PECTAA Notification No. PECTAA/C&C Unit/2026/1238 dated 06.11.2026 for Annual Examination 2027.",
  },
  {
    q: "Which Grade-9 subjects are included in the Smart Syllabus 2026-27 PDF?",
    a: "The official 58-page PECTAA notification covers 7 compulsory and science subjects for Class 9th: Physics, Chemistry, Mathematics, Biology, Urdu (Compulsory), English (Compulsory), and Islamiyat (Compulsory), complete with deleted topics, 2027 pairing schemes, and official model papers.",
  },
  {
    q: "Can teachers generate Smart Syllabus (ALP) exam papers on PaperWala?",
    a: "Yes. PaperWala's Online Paper Generator includes a built-in Skip ALP filter and board pairing schemes so schools and academies can generate Smart Syllabus 2026-27 compliant tests in English, Urdu Nastaliq, and Bilingual PDF/Word formats.",
  },
  {
    q: "Where can I download the official PECTAA Smart Syllabus 2026-27 PDF?",
    a: "You can preview the official 58-page PECTAA Notification (No: PECTAA/C&C Unit/2026/1238) directly on this page or click the Download Full PDF button to save it free for offline use.",
  },
];

export default function SmartSyllabusHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${hubUrl}#collection`,
        url: hubUrl,
        name: pageTitle,
        description: pageDescription,
        inLanguage: ["en-PK", "ur-PK"],
        isPartOf: { "@type": "WebSite", name: "PaperWala", url: siteUrl },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: SMART_SYLLABUS_SUBJECTS.map((sub, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: `${sub.classLabel} ${sub.subjectName} Smart Syllabus ${sub.session}`,
            url: `${siteUrl}/smart-syllabus/${sub.slug}`,
          })),
        },
      },
      {
        "@type": "DigitalDocument",
        name: "PECTAA Grade-9 Smart Syllabus (ALP), Pairing Schemes & Model Papers 2026-27",
        identifier: SMART_SYLLABUS_NOTIFICATION.notificationNo,
        datePublished: "2026-11-06",
        encodingFormat: "application/pdf",
        url: `${siteUrl}${SMART_SYLLABUS_NOTIFICATION.pdfUrl}`,
        publisher: {
          "@type": "Organization",
          name: SMART_SYLLABUS_NOTIFICATION.authority,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Smart Syllabus 2026-27 (ALP)",
            item: hubUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: HUB_FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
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

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-xs font-medium text-slate-500 flex items-center gap-1.5"
        >
          <Link href="/" className="hover:text-emerald-700 hover:underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-800 font-semibold">
            Smart Syllabus 2026–27 (ALP)
          </span>
        </nav>

        {/* Hero Section */}
        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Official PECTAA Notification &bull; Session 2026–27</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              <span>Dated: {SMART_SYLLABUS_NOTIFICATION.dated}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
              <FileCheck2 className="w-3.5 h-3.5 text-slate-600" />
              <span>{SMART_SYLLABUS_NOTIFICATION.notificationNo}</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-slate-900 leading-[1.15]">
            Smart Syllabus 2026–27 (ALP) — Grade-9, Grade-10, Grade-11 &amp; Grade-12 Deleted Topics, Pairing Schemes &amp; Model Papers
          </h1>

          <p
            dir="rtl"
            className="font-urdu text-lg sm:text-xl font-bold text-emerald-900 leading-loose bg-emerald-50/60 border border-emerald-100 rounded-2xl px-4 py-2.5"
          >
            پنجاب ایجوکیشن، کریکولم، ٹریننگ اینڈ اسیسمنٹ اتھارٹی (PECTAA) کا جاری کردہ سمارٹ سلیبس 2026-27 (ALP)، پیئرنگ سکیم اور ماڈل پیپرز برائے جماعت نہم — تمام 9 پنجاب بورڈز کے لیے!
          </p>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            Browse the official <strong>Accelerated Learning Programme (ALP)</strong> notified by{" "}
            <strong>{SMART_SYLLABUS_NOTIFICATION.authority}</strong> for{" "}
            <strong>{SMART_SYLLABUS_NOTIFICATION.examTitle}</strong>. View exact chapter-wise
            deleted topics, excluded exercises, 2027 annual exam pairing schemes, and download the
            official 58-page notification PDF for Physics, Chemistry, Mathematics, Biology, English,
            Urdu, and Islamiyat.
          </p>

          {/* Applicable Punjab Boards Badges */}
          <div className="pt-2 space-y-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Officially Implemented Across All 9 Punjab Boards:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SMART_SYLLABUS_NOTIFICATION.boards.map((board) => (
                <span
                  key={board}
                  className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-700"
                >
                  {board}
                </span>
              ))}
            </div>
          </div>

          {/* Quick Download & Jump Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={SMART_SYLLABUS_NOTIFICATION.pdfUrl}
              download={SMART_SYLLABUS_NOTIFICATION.pdfFilename}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs sm:text-sm font-black shadow-md transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download Grade-9 PDF</span>
            </a>
            <a
              href={SMART_SYLLABUS_NOTIFICATION.grade10PdfUrl}
              download={SMART_SYLLABUS_NOTIFICATION.grade10PdfFilename}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-black shadow-md transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download Grade-10 PDF</span>
            </a>
            <a
              href={SMART_SYLLABUS_NOTIFICATION.grade11PdfUrl}
              download={SMART_SYLLABUS_NOTIFICATION.grade11PdfFilename}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs sm:text-sm font-black shadow-md transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download Grade-11 (1st Year) PDF</span>
            </a>
            <a
              href={SMART_SYLLABUS_NOTIFICATION.grade12PdfUrl}
              download={SMART_SYLLABUS_NOTIFICATION.grade12PdfFilename}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs sm:text-sm font-black shadow-md transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download Grade-12 (2nd Year) PDF</span>
            </a>
            <Link
              href="/select-questions"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-black shadow-sm transition-all"
            >
              <Award className="w-4 h-4 text-emerald-400" />
              <span>Generate Smart Syllabus Paper</span>
            </Link>
            <Link
              href="/notes"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-all"
            >
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <span>Study Notes &amp; MCQs</span>
            </Link>
          </div>
        </section>

        {/* Interactive Explorer */}
        <SmartSyllabusExplorer />

        {/* Related 2027 Exam & Paper Maker Hubs */}
        <section
          aria-labelledby="related-exam-hubs"
          className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-4 shadow-xs"
        >
          <h2
            id="related-exam-hubs"
            className="text-lg sm:text-xl font-black text-slate-900 tracking-tight"
          >
            Explore Related 2027 Board Exam &amp; Paper Maker Hubs
          </h2>
          <div className="flex flex-wrap gap-2.5 text-xs font-bold">
            <Link href="/punjab-smart-syllabus-2027" className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors">
              Punjab Smart Syllabus 2027 (All Classes)
            </Link>
            <Link href="/pairing-scheme-2027" className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-800 transition-colors">
              2027 Board Pairing Schemes
            </Link>
            <Link href="/model-papers-2027" className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-800 transition-colors">
              2027 BISE Model Papers
            </Link>
            <Link href="/paper-generator" className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-800 transition-colors">
              Online Paper Generator
            </Link>
            <Link href="/paper-maker" className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-800 transition-colors">
              Board &amp; Subject Paper Makers
            </Link>
            <Link href="/quick-paper" className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-800 transition-colors">
              AI Quick Paper Maker &amp; OCR
            </Link>
            <Link href="/notes" className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-800 transition-colors">
              Chapter-Wise Study Notes &amp; MCQs
            </Link>
          </div>
        </section>

        {/* SEO FAQ Section */}
        <section
          aria-labelledby="smart-syllabus-faq"
          className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-5 shadow-xs"
        >
          <h2
            id="smart-syllabus-faq"
            className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight"
          >
            Frequently Asked Questions — Smart Syllabus 2026–27 (ALP)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HUB_FAQS.map((faq) => (
              <div
                key={faq.q}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-1.5"
              >
                <h3 className="text-sm font-black text-slate-900">{faq.q}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 w-full">
          <AdSlot slotKey="inArticle" format="fluid" />
        </div>
      </main>
    </div>
  );
}

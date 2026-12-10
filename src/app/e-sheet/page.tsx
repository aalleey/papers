import type { Metadata } from "next";
import Link from "next/link";
import { SiteNavbar } from "@/components/SiteNavbar";
import { ESheetHubClient } from "@/components/esheet/ESheetHubClient";
import { SITE_URL } from "@/lib/site-url";

const siteUrl = SITE_URL;
const hubUrl = `${siteUrl}/e-sheet`;

const pageTitle =
  "Punjab Board E-Sheet 2027 PDF & Custom Institute Maker | PaperWala";
const pageDescription =
  "Download the free 34-page Punjab Board E-Sheet 2027 (Matric & Inter) for On-Screen Marking (OSM), view all 34 pages online, or brand it with your institute's name, logo, and theme.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  keywords: [
    "punjab board e-sheet 2027",
    "e-sheet pdf download",
    "bise lahore e-sheet 34 pages",
    "bise multan e-sheet pdf",
    "bise dg khan e-sheet osm",
    "on screen marking answer sheet punjab board",
    "institute e-sheet maker pakistan",
    "practice e-sheet matric inter 2027",
    "omr bubble sheet answer booklet punjab board",
    "PaperWala e-sheet",
  ],
  alternates: {
    canonical: "/e-sheet",
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    alternateLocale: ["ur_PK", "en_US"],
    siteName: "PaperWala",
    title: pageTitle,
    description: pageDescription,
    url: "/e-sheet",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: pageTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: ["/twitter-image"],
  },
};

const FAQ_SCHEMA_ITEMS = [
  {
    q: "What is the Punjab Board E-Sheet 2027?",
    a: "The E-Sheet is a standardized 34-page OMR-enabled answer booklet introduced by Punjab Boards (PBCC) for On-Screen Marking (OSM). Every short question and long question has its own pre-numbered lined space so scanned answer clips can be marked digitally.",
  },
  {
    q: "Which classes and boards will use the E-Sheet pattern?",
    a: "All 9 Punjab Boards (BISE Lahore, Gujranwala, Rawalpindi, Faisalabad, Multan, Sargodha, Bahawalpur, DG Khan, and Sahiwal) are rolling out the E-Sheet & On-Screen Marking system for Matric (9th & 10th) and Intermediate (11th & 12th) examinations, starting with science subjects in Annual 2027.",
  },
  {
    q: "How many pages and question spaces are in the 34-page E-Sheet?",
    a: "It contains 34 A4 pages: Page 1 (Title & Roll No./Paper Code OMR), Page 2 (blank back), Page 3 (24-MCQ Bubble Sheet & Sub-Examiner Award Sheet), Page 4 (blank back), Pages 5–18 (27 Short Question blocks: Q.2–Q.4 parts i–ix, 10 lines each), Pages 19–33 (5 Long Questions: Q.5–Q.9, 3 full pages each), and Page 34 (Rough Work).",
  },
  {
    q: "Can schools and academies put their own name and logo on the E-Sheet?",
    a: "Yes! Use PaperWala's free Institute E-Sheet Maker (/e-sheet/institute) to add your school or academy name (English or Urdu), address, phone numbers, transparent logo, and choose from 8 colour themes plus Black & White — 100% free and generated right in your browser.",
  },
  {
    q: "Are extra continuation sheets allowed with the E-Sheet?",
    a: "No. Under the On-Screen Marking (OSM) system, extra sheets are not provided. Students must plan and fit each short answer inside its 10-line block and each long answer inside its allotted 3-page section.",
  },
  {
    q: "Which pen should students use on the E-Sheet and OMR bubbles?",
    a: "Students must use only a BLUE or BLACK ballpoint pen or marker. Fill each OMR bubble completely without ink spilling outside, and never use whitener or correction fluid anywhere on the sheet.",
  },
];

export default function ESheetHubPage() {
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
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Institute E-Sheet Maker (Custom Name, Logo & Colours)",
              url: `${siteUrl}/e-sheet/institute`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Students' 34-Page Practice E-Sheet (All Punjab Boards)",
              url: hubUrl,
            },
          ],
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Punjab Board E-Sheet 2027",
            item: hubUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_SCHEMA_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-slate-100 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <SiteNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-xs font-medium text-slate-500 dark:text-zinc-400 flex items-center gap-1.5"
        >
          <Link
            href="/"
            className="hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline"
          >
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-800 dark:text-zinc-200 font-semibold">
            E-Sheet 2027
          </span>
        </nav>

        <ESheetHubClient />
      </main>
    </div>
  );
}

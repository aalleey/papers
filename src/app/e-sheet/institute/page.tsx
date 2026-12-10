import type { Metadata } from "next";
import { SiteNavbar } from "@/components/SiteNavbar";
import { InstituteESheetMakerClient } from "@/components/esheet/InstituteESheetMakerClient";
import { SITE_URL } from "@/lib/site-url";

const siteUrl = SITE_URL;
const pageUrl = `${siteUrl}/e-sheet/institute`;

const pageTitle =
  "Institute E-Sheet Maker 2027 — Custom 34-Page PDF | PaperWala";
const pageDescription =
  "Create a free 34-page Punjab Board 2027 practice E-Sheet PDF branded with your school or academy's name (English or Urdu), address, phone numbers, logo, and colour theme.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  keywords: [
    "institute e-sheet maker",
    "custom e-sheet pdf punjab board",
    "school academy e-sheet generator 2027",
    "branded 34 page e-sheet pakistan",
    "bise lahore practice e-sheet academy logo",
    "PaperWala institute e-sheet",
  ],
  alternates: {
    canonical: "/e-sheet/institute",
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    alternateLocale: ["ur_PK", "en_US"],
    siteName: "PaperWala",
    title: pageTitle,
    description: pageDescription,
    url: "/e-sheet/institute",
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

export default function InstituteESheetMakerPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${pageUrl}#app`,
        name: "PaperWala Institute E-Sheet Maker 2027",
        url: pageUrl,
        applicationCategory: "EducationalApplication",
        operatingSystem: "All",
        isAccessibleForFree: true,
        inLanguage: ["en-PK", "ur-PK"],
        description: pageDescription,
        isPartOf: { "@type": "WebSite", name: "PaperWala", url: siteUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "E-Sheet 2027",
            item: `${siteUrl}/e-sheet`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Institute E-Sheet Maker",
            item: pageUrl,
          },
        ],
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

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <InstituteESheetMakerClient />
      </main>
    </div>
  );
}

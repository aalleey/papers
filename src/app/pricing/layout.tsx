import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site-url";

const siteUrl = SITE_URL;

export const metadata: Metadata = {
  title: "School & Academy Subscription Plans – Rs. 500/Subject & Rs. 1,000/Month Unlimited",
  description:
    "Subscribe to PaperWala starting at Rs. 500/month per subject or Rs. 1,000/month for all papers & classes. Generate unlimited BISE & FBISE board-pattern exam papers with Urdu Nastaliq, PDF & Word export.",
  keywords: [
    "online paper maker pricing Pakistan",
    "school exam software price",
    "academy test generator subscription",
    "unlimited paper generator Pakistan",
    "PaperWala subscription plans",
  ],
  alternates: {
    canonical: "/pricing",
    languages: {
      "en-PK": "/pricing",
      "ur-PK": "/pricing",
    },
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "PaperWala",
    title: "PaperWala Pricing – Rs. 500/Subject & Rs. 1,000/Month All Papers",
    description:
      "Unlimited board-pattern exam paper generation for Pakistani schools, academies & subject teachers starting at Rs. 500/subject or Rs. 1,000/month all papers.",
    url: "/pricing",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "PaperWala School & Academy Subscription Plans",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PaperWala Pricing – Rs. 500/Subject & Rs. 1,000/Month All Papers",
    description:
      "Get unlimited exam paper generation for Rs. 500/subject/month or Rs. 1,000/month for all classes & subjects with PDF and Word (.docx) export.",
    images: ["/twitter-image"],
  },
};

const pricingJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${siteUrl}/pricing#webpage`,
      "url": `${siteUrl}/pricing`,
      "name": "School & Academy Subscription Plans – PaperWala Online Paper Maker",
      "description":
        "Unlimited online paper making plans: Rs. 500/month per subject unlimited or Rs. 1,000/month for all classes and subjects.",
      "mainEntity": {
        "@type": "OfferCatalog",
        "name": "PaperWala Educator & School Subscription Plans",
        "itemListElement": [
          {
            "@type": "Offer",
            "name": "Per Subject Unlimited Plan",
            "description":
              "Unlimited board-pattern paper generation for any chosen subject with custom school branding, Word (.docx) & 1-page A4 PDF export for 30 days.",
            "price": "500",
            "priceCurrency": "PKR",
            "availability": "https://schema.org/InStock",
            "url": `${siteUrl}/pricing?plan=per_subject`,
          },
          {
            "@type": "Offer",
            "name": "All Papers Monthly Unlimited Plan",
            "description":
              "Unlimited board-pattern exam papers across all classes & subjects, AI Quick Paper Maker, Bilingual translator, custom school header & Word/PDF export for 30 days.",
            "price": "1000",
            "priceCurrency": "PKR",
            "availability": "https://schema.org/InStock",
            "url": `${siteUrl}/pricing?plan=monthly`,
          },
        ],
      },
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": siteUrl,
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Pricing Plans",
          "item": `${siteUrl}/pricing`,
        },
      ],
    },
  ],
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingJsonLd) }}
      />
      {children}
    </>
  );
}

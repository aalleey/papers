import React from "react";
import { SITE_URL } from "@/lib/site-url";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function OrganizationJsonLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "PaperWala",
        url: SITE_URL,
        logo: `${SITE_URL}/icons/icon-512.png`,
        sameAs: [
          process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL ||
            "https://whatsapp.com/channel/0029Vb9jwUeISTkTx0Vj5Z3d",
        ],
      }}
    />
  );
}

export function WebSiteJsonLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "PaperWala",
        url: SITE_URL,
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/select-questions?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      }}
    />
  );
}

export function SoftwareApplicationJsonLd({
  name = "PaperWala Online Paper Maker",
  description = "Online paper maker for Punjab (Pakistan) school and board exams with Smart Syllabus 2027, pairing schemes, and bilingual Urdu/English export.",
  url = SITE_URL,
}: {
  name?: string;
  description?: string;
  url?: string;
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name,
        description,
        url,
        applicationCategory: "EducationalApplication",
        operatingSystem: "All (Web, Android, iOS, Windows, macOS)",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "PKR",
        },
      }}
    />
  );
}

export function BreadcrumbListJsonLd({
  items,
}: {
  items: Array<{ name: string; url: string }>;
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: item.name,
          item: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
        })),
      }}
    />
  );
}

export function FAQPageJsonLd({
  faqs,
}: {
  faqs: Array<{ q: string; a: string }>;
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      }}
    />
  );
}

export function ArticleJsonLd({
  headline,
  description,
  url,
  datePublished,
  dateModified,
  authorName = "PaperWala Editorial Team",
}: {
  headline: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
  authorName?: string;
}) {
  const fullUrl = url.startsWith("http") ? url : `${SITE_URL}${url}`;
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline,
        description,
        mainEntityOfPage: fullUrl,
        datePublished,
        dateModified,
        author: {
          "@type": "Organization",
          name: authorName,
          url: SITE_URL,
        },
        publisher: {
          "@type": "Organization",
          name: "PaperWala",
          logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}/icons/icon-512.png`,
          },
        },
        image: `${SITE_URL}/opengraph-image`,
      }}
    />
  );
}

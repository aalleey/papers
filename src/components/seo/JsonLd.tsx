import React from "react";
import { SITE_URL } from "@/lib/site-url";

/**
 * Normalizes any relative path or paperwala.world URL to the canonical
 * https://www.paperwala.world origin so structured data never emits apex,
 * http, or relative URLs.
 */
export function toCanonicalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed || trimmed === "/") {
    return SITE_URL;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (
        parsed.hostname === "paperwala.world" ||
        parsed.hostname === "www.paperwala.world"
      ) {
        parsed.protocol = "https:";
        parsed.hostname = "www.paperwala.world";
        const normalized = parsed.toString();
        return parsed.pathname === "/" && !parsed.search && !parsed.hash
          ? SITE_URL
          : normalized;
      }
      return parsed.toString();
    } catch {
      return SITE_URL;
    }
  }

  const path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function OrganizationJsonLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "EducationalOrganization",
        "@id": `${SITE_URL}/#organization`,
        name: "PaperWala Education Systems",
        alternateName: ["PaperWala", "PaperWala PK"],
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icons/icon-512.png`,
          width: 512,
          height: 512,
        },
        sameAs: [
          process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL?.trim() ||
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
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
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
  const canonicalUrl = toCanonicalUrl(url);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name,
        description,
        url: canonicalUrl,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Web, Android, iOS, Windows, macOS",
        isAccessibleForFree: true,
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "PKR",
          availability: "https://schema.org/InStock",
          url: canonicalUrl,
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
  const validItems = items.filter((item) => item.name.trim().length > 0);
  if (validItems.length === 0) return null;

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: validItems.map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: item.name,
          item: toCanonicalUrl(item.url),
        })),
      }}
    />
  );
}

export function ItemListJsonLd({
  name,
  items,
}: {
  name: string;
  items: Array<{ name: string; url: string }>;
}) {
  const validItems = items.filter((item) => item.name.trim().length > 0);
  if (validItems.length === 0) return null;

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name,
        numberOfItems: validItems.length,
        itemListElement: validItems.map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: item.name,
          url: toCanonicalUrl(item.url),
        })),
      }}
    />
  );
}

export function WebPageJsonLd({
  name,
  description,
  url,
}: {
  name: string;
  description: string;
  url: string;
}) {
  const canonicalUrl = toCanonicalUrl(url);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name,
        description,
        isPartOf: {
          "@id": `${SITE_URL}/#website`,
        },
        inLanguage: "en-PK",
      }}
    />
  );
}

export function FAQPageJsonLd({
  faqs,
}: {
  faqs: Array<{ q: string; a: string }>;
}) {
  const validFaqs = faqs.filter(
    (faq) => faq.q.trim().length > 0 && faq.a.trim().length > 0
  );
  if (validFaqs.length === 0) return null;

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: validFaqs.map((faq) => ({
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
  const fullUrl = toCanonicalUrl(url);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline,
        description,
        url: fullUrl,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": fullUrl,
        },
        inLanguage: "en-PK",
        datePublished,
        dateModified,
        author: {
          "@type": "Organization",
          name: authorName,
          url: SITE_URL,
        },
        publisher: {
          "@type": "EducationalOrganization",
          "@id": `${SITE_URL}/#organization`,
          name: "PaperWala Education Systems",
          url: SITE_URL,
          logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}/icons/icon-512.png`,
            width: 512,
            height: 512,
          },
        },
        image: {
          "@type": "ImageObject",
          url: `${SITE_URL}/opengraph-image`,
          width: 1200,
          height: 630,
        },
      }}
    />
  );
}

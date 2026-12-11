import type { Metadata, Viewport } from "next";
import { Noto_Nastaliq_Urdu, Geist } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site-url";
import { SupportChatWidget } from "@/components/SupportChatWidget";
import { SessionGuard } from "@/components/SessionGuard";
import { AttributionTracker } from "@/components/AttributionTracker";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { PwaProvider } from "@/components/PwaProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { GlassStyles } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const notoNastaliqUrdu = Noto_Nastaliq_Urdu({
  variable: "--font-urdu",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});

const siteUrl = SITE_URL;

function getValidGoogleVerificationToken(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  if (!raw) return undefined;
  // Never emit URLs (e.g. accidental sitemap URL) or malformed strings as a verification token.
  if (/^https?:\/\//i.test(raw) || raw.includes("/") || raw.includes(".")) {
    return undefined;
  }
  return /^[A-Za-z0-9_-]{16,128}$/.test(raw) ? raw : undefined;
}

const googleSiteVerification = getValidGoogleVerificationToken();
const yandexVerification = process.env.YANDEX_VERIFICATION?.trim() || undefined;
const bingSiteVerification = process.env.BING_SITE_VERIFICATION?.trim() || undefined;
const whatsappChannelUrl =
  process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL?.trim() ||
  "https://whatsapp.com/channel/0029Vb9jwUeISTkTx0Vj5Z3d";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2350c8" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1527" },
  ],
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PaperWala – #1 Online Paper Maker & Board Exam Studio",
    template: "%s | PaperWala – Online Paper Maker",
  },
  description:
    "Create BISE & FBISE board-pattern exam papers online in 60 seconds. #1 paper maker for 9th, 10th, FSc & ICS with Bilingual Urdu Nastaliq, PDF & Word export.",
  keywords: [
    "online paper maker",
    "online paper generator",
    "paper making website",
    "board pattern paper maker",
    "online test maker Pakistan",
    "PaperWala",
    "Paper Wala",
    "paperwala.world",
    "پیپر والا",
    "آن لائن پیپر بنانے والی ویب سائٹ",
    "Pakistani exam generator",
    "matric paper maker online",
    "9th class online paper maker",
    "10th class board pattern paper generator",
    "1st year 2nd year test generator",
    "FSc ICS online paper maker",
    "Punjab board exam paper maker",
    "BISE Lahore paper generator",
    "BISE Gujranwala paper maker",
    "BISE Rawalpindi test maker",
    "BISE Faisalabad paper generator",
    "BISE Multan paper maker",
    "BISE Sargodha paper generator",
    "BISE Bahawalpur paper maker",
    "BISE DG Khan test generator",
    "BISE Sahiwal paper maker",
    "FBISE paper generator",
    "Federal board online paper maker",
    "SLO based paper generator FBISE",
    "Urdu Nastaliq test maker without InPage",
    "bilingual English Urdu exam paper generator",
    "AI English to Urdu exam paper translator",
    "download exam paper in Word docx",
    "1 page exam paper maker PDF",
    "school exam software Pakistan",
    "OMR bubble sheet generator",
    "Pakistani academy test generator",
    "chapter wise test maker 9th 10th",
    "smart syllabus 2026-27 punjab board",
    "9th class smart syllabus 2026-27 alp pdf",
    "pectaa smart syllabus 2026-27",
    "9th class pairing scheme 2027 punjab board",
  ],
  authors: [{ name: "PaperWala Education Systems", url: siteUrl }],
  creator: "PaperWala Education Systems",
  publisher: "PaperWala",
  applicationName: "PaperWala – Online Paper Maker",
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  category: "education",
  classification: "Educational Software & Online Exam Generator",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  alternates: {
    canonical: "/",
  },
  appleWebApp: {
    capable: true,
    title: "PaperWala",
    statusBarStyle: "default",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    alternateLocale: ["ur_PK"],
    url: siteUrl,
    siteName: "PaperWala",
    title: "PaperWala – #1 Online Paper Maker & Board Exam Studio",
    description:
      "Create BISE & FBISE board-pattern exam papers online in 60 seconds. #1 paper maker for 9th, 10th, FSc & ICS with Bilingual Urdu Nastaliq, PDF & Word export.",
    images: [
      {
        url: `${siteUrl}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "PaperWala – #1 Online Paper Maker & Board Pattern Exam Generator for 9th, 10th, 1st Year & 2nd Year",
        type: "image/png",
      },
    ],
  },
  verification:
    googleSiteVerification || yandexVerification || bingSiteVerification
      ? {
          ...(googleSiteVerification ? { google: googleSiteVerification } : {}),
          ...(yandexVerification ? { yandex: yandexVerification } : {}),
          ...(bingSiteVerification
            ? { other: { "msvalidate.01": bingSiteVerification } }
            : {}),
        }
      : undefined,
  twitter: {
    card: "summary_large_image",
    site: "@PaperWalaPK",
    creator: "@PaperWalaPK",
    title: "PaperWala – #1 Online Paper Maker & Board Exam Studio",
    description:
      "Create BISE & FBISE board-pattern exam papers online in 60 seconds. #1 paper maker for 9th, 10th, FSc & ICS with Bilingual Urdu Nastaliq, PDF & Word export.",
    images: [
      {
        url: `${siteUrl}/twitter-image`,
        width: 1200,
        height: 630,
        alt: "PaperWala – #1 Online Paper Maker & Board Exam Studio",
      },
    ],
  },
};

const rootJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      "url": siteUrl,
      "name": "PaperWala",
      "alternateName": [
        "PaperWala – Online Paper Maker & Board Exam Studio",
        "Paper Wala",
        "پیپر والا",
        "PaperWala Pakistan",
        "Online Paper Maker Pakistan",
      ],
      "description":
        "Create BISE & FBISE board-pattern exam papers online in 60 seconds. #1 paper maker for 9th, 10th, FSc & ICS with Bilingual Urdu Nastaliq, PDF & Word export.",
      "publisher": {
        "@id": `${siteUrl}/#organization`,
      },
      "inLanguage": ["en-PK", "ur-PK"],
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": `${siteUrl}/select-questions?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "EducationalOrganization",
      "@id": `${siteUrl}/#organization`,
      "name": "PaperWala Education Systems",
      "alternateName": ["PaperWala", "PaperWala PK", "پیپر والا"],
      "url": siteUrl,
      "telephone": "+92-347-3576122",
      "contactPoint": [
        {
          "@type": "ContactPoint",
          "telephone": "+92-347-3576122",
          "contactType": "customer support",
          "areaServed": "PK",
          "availableLanguage": ["en", "ur"],
        },
      ],
      "logo": {
        "@type": "ImageObject",
        "@id": `${siteUrl}/#logo`,
        "url": `${siteUrl}/icons/icon-512.png`,
        "contentUrl": `${siteUrl}/icons/icon-512.png`,
        "width": 512,
        "height": 512,
        "caption": "PaperWala",
      },
      "image": `${siteUrl}/opengraph-image`,
      "sameAs": [whatsappChannelUrl],
      "knowsLanguage": ["en", "ur"],
      "areaServed": {
        "@type": "Country",
        "name": "Pakistan",
      },
    },
    {
      "@type": "WebApplication",
      "@id": `${siteUrl}/#webapp`,
      "name": "PaperWala – Online Paper Maker & Board Pattern Exam Generator",
      "url": siteUrl,
      "applicationCategory": "EducationalApplication",
      "applicationSubCategory": "Assessment & Exam Paper Generator",
      "operatingSystem": "All",
      "browserRequirements": "Requires JavaScript. Works on Chrome, Edge, Safari, Firefox, Android & iOS.",
      "inLanguage": ["en-PK", "ur-PK"],
      "isAccessibleForFree": true,
      "publisher": {
        "@id": `${siteUrl}/#organization`,
      },
      "image": `${siteUrl}/opengraph-image`,
      "screenshot": `${siteUrl}/opengraph-image`,
      "description":
        "Online paper making application for schools, colleges, and coaching academies in Pakistan. Generate board-pattern MCQs, Short Questions, and Long Questions in English, Urdu Nastaliq, and Bilingual formats with 1-page PDF print and editable Microsoft Word (.docx) export.",
      "featureList": [
        "All 9 Punjab Boards (BISE Lahore, Gujranwala, Rawalpindi, Faisalabad, Multan, Sargodha, Bahawalpur, DG Khan, Sahiwal) & FBISE Islamabad Official Board Pattern",
        "Complete 9th, 10th, 1st Year (11th), and 2nd Year (12th) Syllabus Question Bank",
        "AI Topic Search, AI Quick Paper Maker, Vision OCR Scanner, and 1-Click Bilingual English-Urdu Converter",
        "Editable Microsoft Word (.docx) Download & 1-Page Auto-Fit A4 PDF Print",
        "Anti-Cheating Shuffled Paper Versions A, B, C, D with OMR Bubble Sheets and Automatic Teacher Answer Keys",
      ],
      "offers": {
        "@type": "AggregateOffer",
        "lowPrice": "0",
        "highPrice": "1000",
        "priceCurrency": "PKR",
        "offerCount": 3,
        "offers": [
          {
            "@type": "Offer",
            "name": "Free Online Paper Maker (Ad-Supported)",
            "price": "0",
            "priceCurrency": "PKR",
            "availability": "https://schema.org/InStock",
            "url": `${siteUrl}/select-questions`,
          },
          {
            "@type": "Offer",
            "name": "Per Subject Unlimited Plan (Ad-Free)",
            "price": "500",
            "priceCurrency": "PKR",
            "availability": "https://schema.org/InStock",
            "url": `${siteUrl}/pricing?plan=per_subject`,
          },
          {
            "@type": "Offer",
            "name": "All Papers Monthly Unlimited Plan (Ad-Free)",
            "price": "1000",
            "priceCurrency": "PKR",
            "availability": "https://schema.org/InStock",
            "url": `${siteUrl}/pricing?plan=monthly`,
          },
        ],
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseClient =
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || "ca-pub-3193082620179473";
  const gaMeasurementId =
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "";

  return (
    <html lang="en" suppressHydrationWarning className={cn("h-full", "antialiased", notoNastaliqUrdu.variable, "font-sans", geist.variable)}>
      <head>
        {adsenseClient && (
          <>
            <meta name="google-adsense-account" content={adsenseClient} />
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
                adsenseClient
              )}`}
              crossOrigin="anonymous"
            />
          </>
        )}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('pw-theme');var r=document.documentElement;var isA=t==='amoled';r.setAttribute('data-theme',isA?'amoled':'light');if(isA){r.classList.add('dark','amoled');r.style.colorScheme='dark';}else{r.classList.remove('dark','amoled');r.style.colorScheme='light';}var c=isA?'#0e1527':'#2350c8';var ms=document.querySelectorAll('meta[name="theme-color"]');if(ms.length){ms.forEach(function(m){m.removeAttribute('media');m.setAttribute('content',c);});}else{var m=document.createElement('meta');m.name='theme-color';m.content=c;document.head.appendChild(m);}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(rootJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__pwDeferredInstallPrompt=e;},{once:true});`,
          }}
        />
        <script
          src="https://quge5.com/88/tag.min.js"
          data-zone="321889"
          async
          data-cfasync="false"
        />
        <script
          src="https://quge5.com/88/tag.min.js"
          data-zone="321888"
          async
          data-cfasync="false"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#f4f6fb] dark:bg-[#0e1527] text-[#13213f] dark:text-[#e8ecf5] font-sans selection:bg-[#d5e0fa] selection:text-[#12224a] dark:selection:bg-[#5179ea]/35 dark:selection:text-[#e8ecf5]"
      >
        <GlassStyles />
        <MotionProvider>
          <ThemeProvider>
            <PwaProvider>
              {gaMeasurementId && (
                <GoogleAnalytics measurementId={gaMeasurementId} />
              )}
              <AttributionTracker />
              <SessionGuard />
              {children}
              <SupportChatWidget />
            </PwaProvider>
          </ThemeProvider>
        </MotionProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}


import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PaperWala – #1 Online Paper Maker & Board Exam Studio",
    short_name: "PaperWala",
    description:
      "Create BISE & FBISE board-pattern exam papers online in 60 seconds. #1 paper maker for 9th, 10th, FSc & ICS with Bilingual Urdu Nastaliq, PDF & Word export.",
    start_url: "/",
    scope: "/",
    id: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#f8fafc",
    theme_color: "#059669",
    lang: "en-PK",
    dir: "ltr",
    categories: ["education", "productivity", "utilities"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    screenshots: [
      {
        src: "/opengraph-image",
        sizes: "1200x630",
        type: "image/png",
        form_factor: "wide",
        label: "PaperWala Desktop Board Exam Studio",
      },
      {
        src: "/icons/screenshot-mobile.png",
        sizes: "540x960",
        type: "image/png",
        form_factor: "narrow",
        label: "PaperWala Mobile Paper Maker",
      },
    ],
    shortcuts: [
      {
        name: "Board Question Bank",
        short_name: "Question Bank",
        description: "Select chapter-wise MCQs, Short & Long questions for 9th, 10th, 11th & 12th.",
        url: "/select-questions",
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
      {
        name: "AI Quick Paper Maker",
        short_name: "AI Quick Paper",
        description: "Generate, OCR scan, or translate exam papers into Urdu & English.",
        url: "/quick-paper",
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
      {
        name: "Live Paper Editor & Print",
        short_name: "Paper Studio",
        description: "Customize school header, Paper Codes A/B/C/D, OMR bubbles & Word (.docx) export.",
        url: "/paper-editor",
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
      {
        name: "School & Academy Pricing",
        short_name: "Pricing",
        description: "View Rs. 500/subject & Rs. 1,000/month unlimited educator subscription plans.",
        url: "/pricing",
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
    ],
  };
}

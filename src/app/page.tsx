// src/app/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  ShieldCheck,
  FileSpreadsheet,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Printer,
  Shuffle,
  FileCheck2,
  GraduationCap,
  Layers,
  ChevronDown,
  ChevronUp,
  School,
  Check,
  SlidersHorizontal,
  HelpCircle,
  Award,
  Zap,
  Crown,
  LogIn,
  LogOut,
  User,
  Phone,
  Search,
  FileText,
  Menu,
  X,
  Brain,
  Loader2,
} from "lucide-react";
import dynamic from "next/dynamic";
import { UrduText } from "@/components/UrduText";
import { BrandLogo, BrandEmblem } from "@/components/BrandLogo";
import { SiteNavbar } from "@/components/SiteNavbar";
import { GlassBadge, GlassButton, GlassTabs } from "@/components/liquid-glass";
import { sanitizeTagValue } from "@/lib/utils";
import { ClientUser, isPaidSubscriber, Question } from "@/lib/types";
import { fetchClientMe, invalidateClientMeCache } from "@/lib/client-auth-cache";

const MathRenderer = dynamic(
  () => import("@/components/MathRenderer").then((mod) => mod.MathRenderer),
  { ssr: false }
);
const ClientAuthModal = dynamic(
  () => import("@/components/ClientAuthModal").then((mod) => mod.ClientAuthModal),
  { ssr: false }
);
import { AdSlot } from "@/components/AdSlot";
import { useMonetizationMode } from "@/lib/monetization-client";

export default function Home() {
  const { paywallEnabled } = useMonetizationMode();
  const [clientUser, setClientUser] = useState<ClientUser | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive preview state for the Hero Mock Paper
  const [heroLang, setHeroLang] = useState<"Bilingual" | "English" | "Urdu">("Bilingual");
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  // Interactive AI Topic Search state on Homepage
  const [homeTopicQuery, setHomeTopicQuery] = useState("");
  const [homeSubject, setHomeSubject] = useState("Computer Science");
  const [homeAiLoading, setHomeAiLoading] = useState(false);
  const [homeAiResult, setHomeAiResult] = useState<{
    query: string;
    topicTitleEn: string;
    topicTitleUr: string;
    summaryEn: string;
    boardImportance: string;
    keyConcepts: string[];
    questions: Question[];
  } | null>(null);

  async function handleHomeAiSearch(overrideTopic?: string, overrideSubject?: string) {
    const q = (overrideTopic !== undefined ? overrideTopic : homeTopicQuery).trim();
    if (!q) return;
    try {
      setHomeAiLoading(true);
      const res = await fetch("/api/ai-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: q,
          className: "10th",
          subjectName: overrideSubject || homeSubject,
          questionType: "all",
          difficulty: "all",
          mcqCount: 4,
          shortCount: 3,
          longCount: 2,
          includeDbMatches: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.questions) {
        setHomeAiResult(data);
      }
    } catch (e) {
      console.error("Homepage AI topic search failed:", e);
    } finally {
      setHomeAiLoading(false);
    }
  }

  // Comprehensive SEO Structured Data (SoftwareApplication + HowTo + FAQPage)
  const jsonLdSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "name": "PaperWala – Online Paper Maker & Board Pattern Exam Generator",
        "alternateName": ["PaperWala", "Paper Wala", "پیپر والا", "Online Paper Maker Pakistan"],
        "applicationCategory": "EducationalApplication",
        "operatingSystem": "All (Web Browser, Windows, macOS, Android, iOS)",
        "description":
          "Pakistan's #1 online paper maker and board pattern exam generator for schools, colleges, and academies. Create 9th, 10th, 1st Year & 2nd Year test papers with Urdu Nastaliq, KaTeX Math, 1-page A4 PDF print, and editable Word (.docx) download.",
        "offers": {
          "@type": "AggregateOffer",
          "lowPrice": "500",
          "highPrice": "1000",
          "priceCurrency": "PKR",
          "offerCount": "2",
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.9",
          "ratingCount": "1480",
          "bestRating": "5",
          "worstRating": "1",
        },
      },
      {
        "@type": "HowTo",
        "name": "How to Make a Board Pattern Exam Paper Online in 60 Seconds",
        "description":
          "Step-by-step guide for teachers and academies to create, customize, and download official BISE & FBISE board-pattern question papers online.",
        "totalTime": "PT1M",
        "step": [
          {
            "@type": "HowToStep",
            "position": 1,
            "name": "Select Chapter Questions or Use AI Quick Paper Maker",
            "text": "Choose your class (9th, 10th, 1st Year, 2nd Year), board (Punjab BISE or Federal FBISE), and chapter from the Question Bank, or paste/scan any topic in the AI Quick Paper Maker.",
            "url": "https://www.paperwala.world/select-questions",
          },
          {
            "@type": "HowToStep",
            "position": 2,
            "name": "Customize School Header, Crest & Board Pattern",
            "text": "Enter your school or academy name, upload your crest/logo, select Bilingual (English + Urdu Nastaliq), and pick Paper Code A/B/C/D.",
            "url": "https://www.paperwala.world/paper-editor",
          },
          {
            "@type": "HowToStep",
            "position": 3,
            "name": "Download Editable Word (.docx) or Print 1-Page A4 PDF",
            "text": "Export a formatted Microsoft Word (.docx) document or print an exact 1-page A4 PDF complete with OMR bubble sheets and teacher answer keys.",
            "url": "https://www.paperwala.world/quick-paper",
          },
        ],
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Which is the best online paper maker with official board pattern in Pakistan?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "PaperWala (paperwala.world) is Pakistan's #1 online paper maker and board-pattern test generator for 9th, 10th, 1st Year (11th), and 2nd Year (12th) across all 9 Punjab Boards (BISE Lahore, Gujranwala, Rawalpindi, Faisalabad, Multan, Sargodha, Bahawalpur, DG Khan, Sahiwal) and Federal Board (FBISE Islamabad).",
            },
          },
          {
            "@type": "Question",
            "name": "Do I need InPage or special Urdu software installed on my computer?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No! PaperWala runs 100% online in your web browser. Authentic Noto Nastaliq Urdu and KaTeX mathematical equations render natively without InPage or extra font installations.",
            },
          },
          {
            "@type": "Question",
            "name": "Can I convert an English paper to Urdu or an Urdu paper to English using AI?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes! In both the Live Paper Editor (/paper-editor) and AI Quick Paper Studio (/quick-paper), if your paper only contains English or only Urdu, you can click the AI Bilingual Converter to automatically generate accurate Urdu Nastaliq or English translations for every MCQ, Short Question, and Long Question.",
            },
          },
          {
            "@type": "Question",
            "name": "Can I search any syllabus topic with AI to get board-pattern questions?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. PaperWala includes an AI Topic Search engine on the Question Bank (/select-questions) and homepage. Enter any chapter concept or SLO topic to immediately retrieve verified database matches plus AI-generated bilingual MCQs, Short Questions, and Long Questions.",
            },
          },
          {
            "@type": "Question",
            "name": "Can I download the exam paper in editable Microsoft Word (.docx) and 1-page PDF?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. Both the AI Quick Paper Studio and Live Paper Editor let you download a fully editable Microsoft Word (.docx) file with aligned Urdu/English columns and 4-column MCQ grids, or print a 1-page auto-fit A4 PDF.",
            },
          },
          {
            "@type": "Question",
            "name": "Does PaperWala match official Punjab Board (BISE) and FBISE exam formats?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. PaperWala strictly follows official BISE and FBISE board pairing schemes, including 1-mark MCQs with 4-column option tables, 2-mark Short Questions (attempt any 5 of 8), and Long Questions with exact marks tags.",
            },
          },
          {
            "@type": "Question",
            "name": "Does PaperWala automatically generate Answer Keys and OMR Bubble Sheets?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. Every generated paper can include a 4-circle OMR bubble sheet for students and an automated grading answer key across 4 anti-cheating shuffled Paper Codes (A, B, C, D).",
            },
          },
          {
            "@type": "Question",
            "name": "Which classes and subjects does PaperWala support?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "PaperWala supports 9th Class (Matric Part-I), 10th Class (Matric Part-II), 1st Year (11th / FSc & ICS Part-I), and 2nd Year (12th / FSc & ICS Part-II), covering Computer Science, Mathematics, Physics, Chemistry, Biology, English, Urdu, Islamiat, and Pakistan Studies on the Punjab and FBISE 2026-27 syllabus.",
            },
          },
          {
            "@type": "Question",
            "name": "How long does it take to create one exam paper with PaperWala?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Most teachers finish a complete paper in under a minute using the 1-Click Auto Pattern, which fills a balanced MCQ, short-question, and long-question layout automatically. Formatting, school headers, and marks are applied without manual editing.",
            },
          },
          {
            "@type": "Question",
            "name": "Is PaperWala useful for academies that run weekly tests?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. Academies reuse the same school header and switch the chapter each week. Shuffled Paper Codes A-D and automatic answer keys make weekly testing practical for several batches without repeating formatting work.",
            },
          },
          {
            "@type": "Question",
            "name": "Can I edit a generated paper after downloading it?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. The .docx download is a fully editable Microsoft Word file, so teachers can reword questions, change marks, or add academy instructions before printing. PDFs are best for immediate printing.",
            },
          },
        ],
      },
    ],
  };

  useEffect(() => {
    let cancelled = false;
    async function loadClient() {
      const data = await fetchClientMe();
      if (!cancelled) {
        setClientUser(data.client);
      }
    }
    loadClient();
    const onAuthChanged = () => {
      loadClient();
    };
    window.addEventListener("pw-auth-changed", onAuthChanged);
    return () => {
      cancelled = true;
      window.removeEventListener("pw-auth-changed", onAuthChanged);
    };
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/client/logout", { method: "POST" });
      invalidateClientMeCache();
      setClientUser(null);
      setMobileMenuOpen(false);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("pw-auth-changed"));
      }
    } catch (e) {
      console.error(e);
    }
  }

  const openAuth = () => {
    setMobileMenuOpen(false);
    setShowAuthModal(true);
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0e1527] text-[#13213f] dark:text-[#e8ecf5] flex flex-col selection:bg-[#2350c8] selection:text-white font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
      />

      {/* =========================================================================
          TOP STICKY NAVBAR
          ========================================================================= */}
      <SiteNavbar
        clientUser={clientUser}
        onLogout={handleLogout}
        onOpenAuth={() => openAuth()}
      />

      {/* =========================================================================
          HERO SECTION: Clean, Welcoming, User-Friendly with 1-Click Generator
          ========================================================================= */}
      <main className="flex-1">
        <section className="relative overflow-hidden pt-10 pb-16 lg:pt-16 lg:pb-24 bg-[#12224a] dark:bg-[#1b2950] text-white border-b border-white/10" style={{ backgroundImage: "radial-gradient(circle at 88% 20%, rgba(81, 121, 234, 0.28) 0%, transparent 45%), radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)", backgroundSize: "100% 100%, 22px 22px" }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-4xl mx-auto space-y-6">
              {/* Badge Announcement */}
              <div className="inline-flex flex-wrap items-center justify-center gap-2">
                <GlassBadge className="bg-[#a87416] text-white text-[11px] font-bold">
                  New
                </GlassBadge>
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-white/12 text-white border border-white/20">
                  <Sparkles className="w-3.5 h-3.5 text-[#e9b453] animate-pulse" />
                  <span>Punjab Boards &amp; Federal Board (FBISE) New 2026-27 Syllabus</span>
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.18]">
                PaperWala – #1 Online Paper Maker &amp;{" "}
                <span className="text-[#a8c0ff]">
                  Board Pattern Exam Generator
                </span>
              </h1>

              {/* Urdu Subtitle */}
              <div className="font-urdu text-xl sm:text-2xl text-white/90 font-bold leading-relaxed max-w-2xl mx-auto" dir="rtl">
                پیپر والا (PaperWala) — سکول اور اکیڈمی کے بورڈ پیٹرن امتحانی پرچے آن لائن منٹوں میں تیار کریں!
              </div>

              {/* Simple description */}
              <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl mx-auto font-normal">
                <strong>PaperWala (paperwala.world)</strong> lets Pakistani schools, colleges, and academies create official <strong>Punjab Board (BISE) &amp; Federal Board (FBISE)</strong> pattern test papers online for <strong>9th, 10th, 1st Year &amp; 2nd Year</strong>. Select from our verified question bank or use our <strong>AI Quick Paper Maker</strong> to export <strong>1-Page A4 PDF</strong> &amp; editable <strong>Microsoft Word (.docx)</strong> papers in <strong>Urdu Nastaliq</strong> and <strong>English</strong>.
              </p>

              {/* =================================================================
                  PORTAL SHOWCASE & SUBSCRIPTION ACCESS
                  ================================================================= */}
              <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#151e35] dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] shadow-[0_12px_30px_rgba(8,14,32,0.28)] max-w-3xl mx-auto text-left mt-8 space-y-5 text-[#13213f] dark:text-[#e8ecf5]">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-[#dfe4ed] dark:border-[#2a3450] gap-2">
                  <div className="flex items-center gap-3">
                    <BrandEmblem size="sm" />
                    <div>
                      <h2 className="text-sm sm:text-base font-black text-[#13213f] dark:text-[#e8ecf5]">
                        Official BISE Examination Generation System
                      </h2>
                      <span className="text-[11px] text-[#66708a] dark:text-[#949db3] font-medium">
                        For Registered Schools, Academies &amp; Tuition Centers
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-black px-3 py-1 rounded-full border ${
                      paywallEnabled
                        ? "text-[#a87416] bg-[#fbf0db] border-[#a87416]/25"
                        : "text-[#0b7a55] bg-[#e1f2ea] border-[#0b7a55]/25"
                    }`}
                  >
                    {paywallEnabled ? "Paid Subscription Required" : "100% Free • Ad-Supported"}
                  </span>
                </div>

                {/* Core Feature Pillars */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450] space-y-1">
                    <div className="text-xs font-black text-[#13213f] dark:text-[#e8ecf5] flex items-center gap-1.5">
                      <span className="text-[#2350c8] dark:text-[#a8c0ff] font-bold">✓</span> 785+ Verified Qs
                    </div>
                    <p className="text-[11px] text-[#66708a] dark:text-[#949db3] leading-relaxed">
                      Punjab Board 2026-27 updated syllabus with authentic Urdu Nastaliq &amp; KaTeX Math formulas.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450] space-y-1">
                    <div className="text-xs font-black text-[#13213f] dark:text-[#e8ecf5] flex items-center gap-1.5">
                      <span className="text-[#2350c8] dark:text-[#a8c0ff] font-bold">✓</span> 4 Shuffled Codes
                    </div>
                    <p className="text-[11px] text-[#66708a] dark:text-[#949db3] leading-relaxed">
                      Version A, B, C, D anti-cheating shuffled papers with automatic grading keys &amp; bubble sheets.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450] space-y-1">
                    <div className="text-xs font-black text-[#13213f] dark:text-[#e8ecf5] flex items-center gap-1.5">
                      <span className="text-[#2350c8] dark:text-[#a8c0ff] font-bold">✓</span> Academy Crest
                    </div>
                    <p className="text-[11px] text-[#66708a] dark:text-[#949db3] leading-relaxed">
                      Your customized academy/school name, exam heading, time duration, and watermark.
                    </p>
                  </div>
                </div>

                {/* Conditional CTAs based on login & subscription status */}
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#dfe4ed] dark:border-[#2a3450]">
                  <div className="flex items-center gap-2 text-xs text-[#3a4766] dark:text-[#c3cadb]">
                    <Crown className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      {!paywallEnabled
                        ? clientUser && isPaidSubscriber(clientUser)
                          ? `Active Plan: ${clientUser.subscription.planName} (Ad-Free)`
                          : "100% Free Paper Generation • Unlimited PDF & Word (.docx)"
                        : clientUser
                        ? isPaidSubscriber(clientUser)
                          ? `Active Plan: ${clientUser.subscription.planName}`
                          : `Current: ${clientUser.subscription.planName} (Paid subscription required to generate)`
                        : "Rs. 500/mo Per Subject • Rs. 1,000/mo All Papers (Unlimited)"}
                    </span>
                  </div>

                  {!paywallEnabled || (clientUser && isPaidSubscriber(clientUser)) ? (
                    <GlassButton
                      asChild
                      material="tinted"
                      size="md"
                      icon={<ArrowRight className="w-4 h-4" />}
                      className="rounded-xl bg-[#2350c8] hover:bg-[#1a3c9c] text-white font-black text-xs sm:text-sm px-6 shadow-md"
                    >
                      <Link href="/select-questions" id="hero-generate-paper-btn">
                        <Zap className="w-4 h-4 fill-white" />
                        <span>Open Paper Generator</span>
                      </Link>
                    </GlassButton>
                  ) : clientUser ? (
                    <GlassButton
                      asChild
                      material="tinted"
                      size="md"
                      icon={<ArrowRight className="w-4 h-4" />}
                      className="rounded-xl bg-[#a87416] hover:bg-[#8f6212] text-white font-black text-xs sm:text-sm px-6 shadow-md"
                    >
                      <Link href="/pricing" id="hero-upgrade-plan-btn">
                        <Crown className="w-4 h-4 fill-white" />
                        <span>Subscribe (From Rs. 500/mo)</span>
                      </Link>
                    </GlassButton>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <GlassButton
                        asChild
                        material="tinted"
                        size="md"
                        icon={<ArrowRight className="w-3.5 h-3.5" />}
                        className="rounded-xl bg-[#2350c8] hover:bg-[#1a3c9c] text-white font-black text-xs px-5 shadow-md"
                      >
                        <Link href="/pricing" id="hero-pricing-btn">
                          <Crown className="w-3.5 h-3.5 fill-white" />
                          <span>View Plans (From Rs. 500)</span>
                        </Link>
                      </GlassButton>
                      <GlassButton
                        onClick={() => openAuth()}
                        id="hero-login-btn"
                        material="clear"
                        size="md"
                        icon={<LogIn className="w-3.5 h-3.5" />}
                        iconPosition="start"
                        className="rounded-xl text-[#13213f] dark:text-[#e8ecf5] font-bold text-xs px-4"
                      >
                        <span>Sign In</span>
                      </GlassButton>
                    </div>
                  )}
                </div>
              </div>

              {/* Trust Ribbon */}
              <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto text-center">
                <div className="bg-white dark:bg-[#151e35] p-3 rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] shadow-[0_2px_10px_rgba(19,33,63,0.04)]">
                  <div className="text-xl sm:text-2xl font-black text-[#2350c8] dark:text-[#a8c0ff]">785+</div>
                  <div className="text-[11px] text-[#66708a] dark:text-[#949db3] font-medium">Verified Questions</div>
                </div>
                <div className="bg-white dark:bg-[#151e35] p-3 rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] shadow-[0_2px_10px_rgba(19,33,63,0.04)]">
                  <div className="text-xl sm:text-2xl font-black text-[#2350c8] dark:text-[#a8c0ff]">9 Boards</div>
                  <div className="text-[11px] text-[#66708a] dark:text-[#949db3] font-medium">Punjab &amp; FBISE</div>
                </div>
                <div className="bg-white dark:bg-[#151e35] p-3 rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] shadow-[0_2px_10px_rgba(19,33,63,0.04)]">
                  <div className="text-xl sm:text-2xl font-black text-[#2350c8] dark:text-[#a8c0ff]">4 Versions</div>
                  <div className="text-[11px] text-[#66708a] dark:text-[#949db3] font-medium">A, B, C, D Shuffled</div>
                </div>
                <div className="bg-white dark:bg-[#151e35] p-3 rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] shadow-[0_2px_10px_rgba(19,33,63,0.04)]">
                  <div className="text-xl sm:text-2xl font-black text-[#2350c8] dark:text-[#a8c0ff]">Rs. 500–1,000</div>
                  <div className="text-[11px] text-[#66708a] dark:text-[#949db3] font-medium">Subject or All Papers / mo</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            E-SHEET 2027 PROMOTIONAL HIGHLIGHT BANNER
            ========================================================================= */}
        <section
          id="e-sheet-2027"
          className="py-10"
          aria-labelledby="e-sheet-promo-heading"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] bg-white dark:bg-[#151e35] dark:bg-[#151e35] shadow-[0_2px_10px_rgba(19,33,63,0.04)] p-6 sm:p-8 lg:p-10">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-10">
                <div className="space-y-4 max-w-2xl">
                  <div className="inline-flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-[#a87416] text-white">
                      <Sparkles className="w-3 h-3" />
                      <span>New 2027 Feature</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#e1f2ea] dark:bg-[#34b583]/15 text-[#0b7a55] dark:text-[#34b583] border border-[#0b7a55]/20 dark:border-[#34b583]/30">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-[#2350c8] dark:text-[#a8c0ff]" />
                      <span>All 9 Punjab Boards &bull; Matric &amp; Inter OSM</span>
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2
                      id="e-sheet-promo-heading"
                      className="text-xl sm:text-3xl font-black text-[#13213f] dark:text-[#e8ecf5] tracking-tight leading-tight"
                    >
                      34-Page Punjab Board E-Sheet &amp;{" "}
                      <span className="text-[#2350c8] dark:text-[#a8c0ff]">
                        Custom Institute E-Sheet Maker
                      </span>
                    </h2>
                    <p className="text-xs sm:text-sm text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">
                      Prepare students for Punjab Boards&apos; 2027 On-Screen Marking (OSM) exams. Download or preview the free <strong>34-page Practice E-Sheet</strong>, or generate a custom <strong>branded E-Sheet PDF</strong> with your school/academy name, logo, address, phone number, and 9 colour themes.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#3a4766] dark:text-[#c3cadb]">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#2350c8] dark:text-[#a8c0ff] shrink-0" />
                      <span>34-Page Exact Board Layout</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#2350c8] dark:text-[#a8c0ff] shrink-0" />
                      <span>Your Logo, Address &amp; 9 Themes</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#2350c8] dark:text-[#a8c0ff] shrink-0" />
                      <span>Instant A4 PDF &amp; Online Viewer</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-stretch gap-3 shrink-0 lg:min-w-[250px]">
                  <Link
                    href="/e-sheet/institute"
                    id="home-esheet-institute-btn"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[10px] bg-[#2350c8] hover:bg-[#1a3c9c] text-white font-black text-xs sm:text-sm transition-colors"
                  >
                    <School className="w-4 h-4 shrink-0" />
                    <span>Make Institute E-Sheet</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                  <Link
                    href="/e-sheet"
                    id="home-esheet-hub-btn"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[10px] bg-[#f4f6fb] hover:bg-[#e9eefc] dark:bg-[#0e1527] dark:hover:bg-[#1a2852] border border-[#dfe4ed] dark:border-[#2a3450] hover:border-[#2350c8] text-[#13213f] dark:text-[#e8ecf5] font-bold text-xs sm:text-sm transition-colors"
                  >
                    <FileText className="w-4 h-4 text-[#2350c8] dark:text-[#a8c0ff] shrink-0" />
                    <span>Free 34-Page Practice E-Sheet</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            AI TOPIC SEARCH & LIVE QUESTION DISCOVERY ENGINE
            ========================================================================= */}
        <section id="ai-topic-search" className="py-14 bg-[#12224a] dark:bg-[#1b2950] text-white relative overflow-hidden border-y border-white/10" style={{ backgroundImage: "radial-gradient(circle at 88% 20%, rgba(81, 121, 234, 0.28) 0%, transparent 45%), radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)", backgroundSize: "100% 100%, 22px 22px" }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md text-xs font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>AI Topic Search &amp; Question Finder</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                Search Any Topic &amp; View Board Pattern Questions Instantly
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Type any chapter topic, scientific law, mathematical formula, or concept below. Our AI Topic Search instantly displays bilingual <strong>MCQs, Short Questions, and Long Questions</strong> for that exact topic.
              </p>
            </div>

            {/* Search Input Card */}
            <div className="max-w-4xl mx-auto bg-white/10 border border-white/20 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-4">
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={homeTopicQuery}
                    onChange={(e) => setHomeTopicQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleHomeAiSearch();
                      }
                    }}
                    placeholder="Enter any topic (e.g., 'Flowcharts & Algorithms', 'Ohm's Law', 'Quadratic Formula', 'Cell Division')..."
                    className="w-full pl-10 pr-9 py-3 rounded-2xl bg-slate-900/80 border border-white/20 focus:border-emerald-400 text-xs sm:text-sm font-bold text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
                  />
                  {homeTopicQuery && (
                    <button
                      onClick={() => {
                        setHomeTopicQuery("");
                        setHomeAiResult(null);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#66708a] dark:text-[#949db3] hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <select
                  value={homeSubject}
                  onChange={(e) => setHomeSubject(e.target.value)}
                  aria-label="Select subject for AI topic search"
                  className="px-3.5 py-3 rounded-2xl bg-slate-900/80 border border-white/20 text-white text-xs sm:text-sm font-bold focus:outline-none focus:border-emerald-400 cursor-pointer"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Physics">Physics</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                  <option value="English">English</option>
                </select>

                <button
                  onClick={() => handleHomeAiSearch()}
                  disabled={homeAiLoading || !homeTopicQuery.trim()}
                  className="px-6 py-3 rounded-[10px] bg-[#2350c8] hover:bg-[#1a3c9c] border border-white/15 disabled:opacity-50 text-white font-black text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  {homeAiLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Searching...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Search Topic Questions</span>
                    </>
                  )}
                </button>
              </div>

              {/* Popular Topic Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="text-emerald-300 font-bold flex items-center gap-1">
                  <Brain className="w-3.5 h-3.5" />
                  <span>Try Topic:</span>
                </span>
                {[
                  { topic: "Problem Solving & Flowcharts", subject: "Computer Science" },
                  { topic: "Operating System Kernel", subject: "Computer Science" },
                  { topic: "Ohm's Law & Resistance", subject: "Physics" },
                  { topic: "Quadratic Formula", subject: "Mathematics" },
                  { topic: "Chemical Equilibrium", subject: "Chemistry" },
                  { topic: "Mitosis & Meiosis", subject: "Biology" },
                ].map((chip) => (
                  <button
                    key={chip.topic}
                    onClick={() => {
                      setHomeTopicQuery(chip.topic);
                      setHomeSubject(chip.subject);
                      handleHomeAiSearch(chip.topic, chip.subject);
                    }}
                    className="px-3 py-1 rounded-xl bg-white/10 hover:bg-emerald-500/30 border border-white/15 text-slate-200 hover:text-white font-bold transition-all cursor-pointer"
                  >
                    {chip.topic}
                  </button>
                ))}
              </div>
            </div>

            {/* Live AI Topic Search Results Display */}
            {homeAiResult && (
              <div className="max-w-6xl mx-auto bg-white dark:bg-[#151e35] dark:bg-[#151e35] text-[#13213f] dark:text-[#e8ecf5] rounded-2xl p-5 sm:p-8 shadow-[0_12px_30px_rgba(8,14,32,0.28)] border border-[#dfe4ed] dark:border-[#2a3450] space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#dfe4ed] dark:border-[#2a3450]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#e9eefc] dark:bg-[#1a2852] text-[#2350c8] dark:text-[#a8c0ff] text-[11px] font-black uppercase">
                        {homeAiResult.boardImportance}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[11px] font-black">
                        {homeAiResult.questions.length} Questions Found
                      </span>
                    </div>
                    <div className="flex flex-wrap items-baseline gap-3">
                      <h3 className="text-xl sm:text-2xl font-black text-[#13213f] dark:text-[#e8ecf5]">
                        {homeAiResult.topicTitleEn}
                      </h3>
                      {homeAiResult.topicTitleUr && (
                        <span className="font-urdu text-lg text-[#2350c8] dark:text-[#a8c0ff] font-bold">
                          {homeAiResult.topicTitleUr}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#66708a] dark:text-[#949db3] mt-1">{homeAiResult.summaryEn}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      href={`/select-questions?ai_topic=${encodeURIComponent(homeAiResult.query)}`}
                      className="px-4 py-2.5 rounded-xl bg-[#2350c8] hover:bg-[#1a3c9c] text-white font-black text-xs flex items-center gap-1.5"
                    >
                      <span>Open Topic in Paper Maker</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Questions Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {homeAiResult.questions.map((q, idx) => {
                    const enT = q.translations?.find((t) => t.language === "en");
                    const urT = q.translations?.find((t) => t.language === "ur");
                    const optsEn = Array.isArray(enT?.options) ? enT.options : [];
                    return (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] p-4 bg-[#f4f6fb] dark:bg-[#0e1527] hover:bg-white hover:border-[#2350c8] hover:-translate-y-0.5 transition-all flex flex-col justify-between space-y-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                                q.type === "mcq"
                                  ? "bg-blue-100 text-blue-800"
                                  : q.type === "short"
                                  ? "bg-[#e9eefc] dark:bg-[#1a2852] text-[#2350c8] dark:text-[#a8c0ff]"
                                  : "bg-purple-100 text-purple-800"
                              }`}
                            >
                              Q.{idx + 1} &bull; {q.type.toUpperCase()} ({q.marks} Marks)
                            </span>
                            {(() => {
                              const sourceRef = sanitizeTagValue(q.source_ref);
                              return sourceRef ? (
                                <span className="text-[10px] font-bold text-[#66708a] dark:text-[#949db3] bg-white dark:bg-[#151e35] px-2 py-0.5 rounded border border-[#dfe4ed] dark:border-[#2a3450]">
                                  {sourceRef}
                                </span>
                              ) : null;
                            })()}
                          </div>

                          <div className="text-xs font-bold text-[#13213f] dark:text-[#e8ecf5] leading-relaxed">
                            <MathRenderer content={enT?.text || ""} />
                          </div>

                          {urT?.text && (
                            <div className="font-urdu text-sm text-indigo-950 text-right leading-loose" dir="rtl">
                              <MathRenderer content={urT.text} />
                            </div>
                          )}
                        </div>

                        {q.type === "mcq" && optsEn.length > 0 && (
                          <div className="pt-2 border-t border-[#dfe4ed] dark:border-[#2a3450] grid grid-cols-2 gap-1.5 text-[11px]">
                            {optsEn.map((opt, oIdx) => {
                              const isCorrect = q.correct_option === oIdx + 1;
                              return (
                                <div
                                  key={oIdx}
                                  className={`px-2 py-1 rounded-lg border truncate ${
                                    isCorrect
                                      ? "bg-[#e9eefc] dark:bg-[#1a2852] border-emerald-400 text-[#2350c8] dark:text-[#a8c0ff] font-bold"
                                      : "bg-white dark:bg-[#151e35] border-[#dfe4ed] dark:border-[#2a3450] text-[#3a4766] dark:text-[#c3cadb]"
                                  }`}
                                >
                                  <span className="font-black mr-1">
                                    {String.fromCharCode(65 + oIdx)}.
                                  </span>
                                  {opt}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* =========================================================================
             SIMPLE 3-STEP GUIDE: How It Works
            ========================================================================= */}
        <section id="how-it-works" className="py-16 bg-white dark:bg-[#151e35] border-y border-[#dfe4ed] dark:border-[#2a3450]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-black text-[#2350c8] dark:text-[#a8c0ff] uppercase tracking-wider bg-[#e9eefc] dark:bg-[#1a2852] px-3 py-1 rounded-full border border-[#2350c8]/20">
                Simple &amp; Fast
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-[#13213f] dark:text-[#e8ecf5] tracking-tight">
                How to Generate an Exam Paper in 3 Steps
              </h2>
              <p className="text-xs sm:text-sm text-[#66708a] dark:text-[#949db3]">
                Designed for busy school teachers, principals, and academy owners.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#f4f6fb] dark:bg-[#0e1527] p-6 rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] space-y-3 relative hover:border-[#2350c8] hover:-translate-y-0.5 transition-all">
                <div className="w-10 h-10 rounded-2xl bg-[#2350c8] text-white font-black flex items-center justify-center text-base shadow-sm">
                  1
                </div>
                <h3 className="text-lg font-bold text-[#13213f] dark:text-[#e8ecf5]">Choose Questions</h3>
                <p className="text-xs text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">
                  Select your chapter and tick the MCQs, Short Questions, and Long Questions you want, or click <strong>1-Click Auto Pattern</strong> to pick balanced board questions automatically.
                </p>
              </div>

              <div className="bg-[#f4f6fb] dark:bg-[#0e1527] p-6 rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] space-y-3 relative hover:border-[#2350c8] hover:-translate-y-0.5 transition-all">
                <div className="w-10 h-10 rounded-2xl bg-[#2350c8] text-white font-black flex items-center justify-center text-base shadow-sm">
                  2
                </div>
                <h3 className="text-lg font-bold text-[#13213f] dark:text-[#e8ecf5]">Add School Name &amp; Crest</h3>
                <p className="text-xs text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">
                  Customize the paper header with your Academy or School name, term exam title, time allowed (e.g. 2 hours), and total marks.
                </p>
              </div>

              <div className="bg-[#f4f6fb] dark:bg-[#0e1527] p-6 rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] space-y-3 relative hover:border-[#2350c8] hover:-translate-y-0.5 transition-all">
                <div className="w-10 h-10 rounded-2xl bg-[#2350c8] text-white font-black flex items-center justify-center text-base shadow-sm">
                  3
                </div>
                <h3 className="text-lg font-bold text-[#13213f] dark:text-[#e8ecf5]">Print or Download PDF</h3>
                <p className="text-xs text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">
                  Instantly print clean photocopy-ready papers on A4 or Legal, with automatic teacher answer keys and student bubble sheets.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            LONG-FORM SEO INTRO: WHAT IS AN ONLINE PAPER MAKER
            ========================================================================= */}
        <section id="what-is-paper-maker" className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6" aria-labelledby="what-is-heading">
          <h2 id="what-is-heading" className="text-2xl sm:text-3xl font-black text-[#13213f] dark:text-[#e8ecf5] tracking-tight">
            What Is an Online Paper Maker for Pakistani Schools?
          </h2>

          <div className="space-y-4 text-sm sm:text-[15px] text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">
            <p>
              An <strong>online paper maker</strong> is a web-based tool that builds a complete examination paper — header, instructions, MCQs, short questions, long questions, marks, and answer key — from a ready question bank instead of typing everything from scratch in InPage or Microsoft Word. Teachers choose a class, a board, a subject, and a chapter; the software arranges the questions into the official <strong>board pattern</strong> format and lets them download the final paper as a PDF or an editable Word file.
            </p>
            <p>
              <strong>PaperWala</strong> is built specifically for the Pakistani examination system. Instead of a generic quiz builder, it follows the structures used by the <strong>Punjab Boards of Intermediate and Secondary Education (BISE)</strong> — Lahore, Gujranwala, Rawalpindi, Faisalabad, Multan, Sargodha, Bahawalpur, DG Khan and Sahiwal — and the <strong>Federal Board (FBISE Islamabad)</strong>. That means papers already carry the sections, marks distribution, MCQ option grids, and attempt-any instructions that examiners, principals, and students expect to see on a real board paper.
            </p>
            <p>
              Most schools in Pakistan currently produce test papers in one of three ways: typing each question manually into InPage and exporting to PDF, editing a reused Word template from a previous year, or paying a typist to assemble the paper a few days before the exam. Each of these approaches costs hours per paper, and a single formatting mistake can shift marks, misalign Urdu text, or leave a question repeated twice. PaperWala replaces that cycle with a <strong>chapter-wise verified question bank</strong>, a <strong>1-click auto pattern</strong> that balances MCQ, short, and long questions, and a <strong>live paper editor</strong> where the school name, crest, exam title, and time duration can be changed in seconds. The same paper can then be printed on A4, exported to Word for further editing, or duplicated into <strong>Paper Codes A, B, C, and D</strong> to reduce copying in adjacent rows during the exam.
            </p>
            <p>
              Because everything runs in the browser, there is nothing to install and no <strong>InPage</strong> license or Nastaliq font setup to worry about. Urdu text is rendered with the <strong>Noto Nastaliq Urdu</strong> font, mathematical expressions are typeset with <strong>KaTeX</strong>, and the final output is optimised for black-and-white photocopying — the way papers are actually reproduced in Pakistani schools.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
            <div className="p-4 rounded-2xl bg-[#e9eefc] dark:bg-[#1a2852] border border-[#2350c8]/20">
              <a href="#how-it-works" className="font-extrabold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                3-Step Paper Generation
              </a>
              <p className="text-[#3a4766] dark:text-[#c3cadb] mt-1 leading-relaxed">
                Choose questions, add your school header, then print or download the paper.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/70">
              <a href="#board-comparison" className="font-extrabold text-indigo-800 hover:underline">
                Board Pattern vs InPage
              </a>
              <p className="text-[#3a4766] dark:text-[#c3cadb] mt-1 leading-relaxed">
                See why teachers are moving from manual Urdu typesetting to an online generator.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70">
              <a href="#classes-subjects" className="font-extrabold text-amber-800 hover:underline">
                Classes &amp; Subjects Covered
              </a>
              <p className="text-[#3a4766] dark:text-[#c3cadb] mt-1 leading-relaxed">
                9th, 10th, 1st Year &amp; 2nd Year across science, computer, and general subjects.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            QUESTION BANK CHAPTER LAUNCHERS
            ========================================================================= */}
        <section id="active-chapters" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-black text-[#2350c8] dark:text-[#a8c0ff] uppercase tracking-wider bg-[#e9eefc] dark:bg-[#1a2852] px-3 py-1 rounded-full border border-[#2350c8]/20">
              Active Question Bank
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-[#13213f] dark:text-[#e8ecf5] tracking-tight">
              Class 10th Computer Science (New 2026-27)
            </h2>
            <p className="text-xs sm:text-sm text-[#3a4766] dark:text-[#c3cadb]">
              Explore board-aligned units. Active paid subscribers can generate complete papers directly from any unit.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Unit 3 (New) */}
            <div className="bg-white dark:bg-[#151e35] p-5 rounded-2xl border border-[#2350c8] shadow-[0_2px_10px_rgba(19,33,63,0.04)] space-y-4 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(35,80,200,0.1)] transition-all relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 bg-[#a87416] text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-bl-xl tracking-wider">
                New Unit
              </div>
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#2350c8] dark:text-[#a8c0ff]">Unit 3</span>
                <h3 className="text-base font-extrabold text-[#13213f] dark:text-[#e8ecf5]">
                  Introduction to Python Programming
                </h3>
                <span className="font-urdu text-[#3a4766] dark:text-[#c3cadb] text-xs block">
                  پائتھن پروگرامنگ کا تعارف
                </span>
                <div className="text-[11px] text-[#3a4766] dark:text-[#c3cadb] pt-2 border-t border-[#dfe4ed] dark:border-[#2a3450]">
                  <strong>147 Questions</strong> &bull; 70 MCQs, 69 Short, 8 Long
                </div>
              </div>
              <div className="space-y-2">
                <Link
                  href="/notes/10th-class/computer-science/unit-3-introduction-to-python-programming"
                  aria-label="View Study Notes & MCQs for Unit 3: Introduction to Python Programming"
                  className="w-full py-2 rounded-xl bg-[#e9eefc] dark:bg-[#1a2852] hover:bg-[#e9eefc] dark:hover:bg-[#1a2852] border border-[#2350c8]/20 text-[#2350c8] dark:text-[#a8c0ff] text-xs font-bold text-center block transition-colors"
                >
                  View Study Notes &amp; MCQs →
                </Link>
                <Link
                  href={clientUser && isPaidSubscriber(clientUser) ? "/select-questions?chapter=3" : "/pricing"}
                  className={`w-full py-2.5 rounded-xl text-white text-xs font-bold text-center block transition-colors ${
                    clientUser && isPaidSubscriber(clientUser)
                      ? "bg-[#2350c8] hover:bg-[#1a3c9c]"
                      : "bg-[#12224a] hover:bg-[#1b2950] dark:bg-[#5179ea] dark:hover:bg-[#3d66db]"
                  }`}
                >
                  {clientUser && isPaidSubscriber(clientUser) ? "Generate Unit Paper →" : "Subscribe to Generate →"}
                </Link>
              </div>
            </div>

            {/* Unit 2 */}
            <div className="bg-white dark:bg-[#151e35] p-5 rounded-2xl border border-[#dfe4ed] shadow-[0_2px_10px_rgba(19,33,63,0.04)] space-y-4 hover:border-[#2350c8] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(35,80,200,0.1)] transition-all flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#66708a] dark:text-[#949db3]">Unit 2</span>
                <h3 className="text-base font-extrabold text-[#13213f] dark:text-[#e8ecf5]">
                  System Recovery &amp; Maintenance
                </h3>
                <span className="font-urdu text-[#66708a] dark:text-[#949db3] text-xs block">
                  سسٹم ریکوری اور مینٹیننس
                </span>
                <div className="text-[11px] text-[#3a4766] dark:text-[#c3cadb] pt-2 border-t border-[#dfe4ed] dark:border-[#2a3450]">
                  <strong>210 Questions</strong> &bull; 103 MCQs, 102 Short, 5 Long
                </div>
              </div>
              <div className="space-y-2">
                <Link
                  href="/notes/10th-class/computer-science/unit-2-system-recovery-and-advanced-maintenance"
                  aria-label="View Study Notes & MCQs for Unit 2: System Recovery & Maintenance"
                  className="w-full py-2 rounded-xl bg-[#f4f6fb] dark:bg-[#0e1527] hover:bg-[#e9eefc] dark:hover:bg-[#1a2852] border border-[#dfe4ed] dark:border-[#2a3450] hover:border-[#2350c8]/40 text-[#3a4766] dark:text-[#c3cadb] hover:text-[#2350c8] dark:hover:text-[#a8c0ff] text-xs font-bold text-center block transition-colors"
                >
                  View Study Notes &amp; MCQs →
                </Link>
                <Link
                  href={clientUser && isPaidSubscriber(clientUser) ? "/select-questions?chapter=2" : "/pricing"}
                  className={`w-full py-2.5 rounded-xl text-white text-xs font-bold text-center block transition-colors ${
                    clientUser && isPaidSubscriber(clientUser)
                      ? "bg-[#2350c8] hover:bg-[#1a3c9c]"
                      : "bg-[#12224a] hover:bg-[#1b2950] dark:bg-[#5179ea] dark:hover:bg-[#3d66db]"
                  }`}
                >
                  {clientUser && isPaidSubscriber(clientUser) ? "Generate Unit Paper →" : "Subscribe to Generate →"}
                </Link>
              </div>
            </div>

            {/* Unit 1 */}
            <div className="bg-white dark:bg-[#151e35] p-5 rounded-2xl border border-[#dfe4ed] shadow-[0_2px_10px_rgba(19,33,63,0.04)] space-y-4 hover:border-[#2350c8] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(35,80,200,0.1)] transition-all flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#66708a] dark:text-[#949db3]">Unit 1</span>
                <h3 className="text-base font-extrabold text-[#13213f] dark:text-[#e8ecf5]">
                  Operating Systems: Structure &amp; Services
                </h3>
                <span className="font-urdu text-[#66708a] dark:text-[#949db3] text-xs block">
                  آپریٹنگ سسٹمز: ساخت اور خدمات
                </span>
                <div className="text-[11px] text-[#3a4766] dark:text-[#c3cadb] pt-2 border-t border-[#dfe4ed] dark:border-[#2a3450]">
                  <strong>223 Questions</strong> &bull; 108 MCQs, 110 Short, 5 Long
                </div>
              </div>
              <div className="space-y-2">
                <Link
                  href="/notes/10th-class/computer-science/unit-1-operating-systems-structure-and-services"
                  aria-label="View Study Notes & MCQs for Unit 1: Operating Systems: Structure & Services"
                  className="w-full py-2 rounded-xl bg-[#f4f6fb] dark:bg-[#0e1527] hover:bg-[#e9eefc] dark:hover:bg-[#1a2852] border border-[#dfe4ed] dark:border-[#2a3450] hover:border-[#2350c8]/40 text-[#3a4766] dark:text-[#c3cadb] hover:text-[#2350c8] dark:hover:text-[#a8c0ff] text-xs font-bold text-center block transition-colors"
                >
                  View Study Notes &amp; MCQs →
                </Link>
                <Link
                  href={clientUser && isPaidSubscriber(clientUser) ? "/select-questions?chapter=1" : "/pricing"}
                  className={`w-full py-2.5 rounded-xl text-white text-xs font-bold text-center block transition-colors ${
                    clientUser && isPaidSubscriber(clientUser)
                      ? "bg-[#2350c8] hover:bg-[#1a3c9c]"
                      : "bg-[#12224a] hover:bg-[#1b2950] dark:bg-[#5179ea] dark:hover:bg-[#3d66db]"
                  }`}
                >
                  {clientUser && isPaidSubscriber(clientUser) ? "Generate Unit Paper →" : "Subscribe to Generate →"}
                </Link>
              </div>
            </div>

            {/* Unit 8 */}
            <div className="bg-white dark:bg-[#151e35] p-5 rounded-2xl border border-[#dfe4ed] shadow-[0_2px_10px_rgba(19,33,63,0.04)] space-y-4 hover:border-[#2350c8] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(35,80,200,0.1)] transition-all flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#66708a] dark:text-[#949db3]">Unit 8</span>
                <h3 className="text-base font-extrabold text-[#13213f] dark:text-[#e8ecf5]">
                  Digital Entrepreneurship
                </h3>
                <span className="font-urdu text-[#66708a] dark:text-[#949db3] text-xs block">
                  ڈیجیٹل انٹرپرینیورشپ
                </span>
                <div className="text-[11px] text-[#3a4766] dark:text-[#c3cadb] pt-2 border-t border-[#dfe4ed] dark:border-[#2a3450]">
                  <strong>180 Questions</strong> &bull; 80 MCQs, 85 Short, 15 Long
                </div>
              </div>
              <div className="space-y-2">
                <Link
                  href="/notes/10th-class/computer-science/unit-8-digital-entrepreneurship"
                  aria-label="View Study Notes & MCQs for Unit 8: Digital Entrepreneurship"
                  className="w-full py-2 rounded-xl bg-[#f4f6fb] dark:bg-[#0e1527] hover:bg-[#e9eefc] dark:hover:bg-[#1a2852] border border-[#dfe4ed] dark:border-[#2a3450] hover:border-[#2350c8]/40 text-[#3a4766] dark:text-[#c3cadb] hover:text-[#2350c8] dark:hover:text-[#a8c0ff] text-xs font-bold text-center block transition-colors"
                >
                  View Study Notes &amp; MCQs →
                </Link>
                <Link
                  href={clientUser && isPaidSubscriber(clientUser) ? "/select-questions?chapter=8" : "/pricing"}
                  className={`w-full py-2.5 rounded-xl text-white text-xs font-bold text-center block transition-colors ${
                    clientUser && isPaidSubscriber(clientUser)
                      ? "bg-[#2350c8] hover:bg-[#1a3c9c]"
                      : "bg-[#12224a] hover:bg-[#1b2950] dark:bg-[#5179ea] dark:hover:bg-[#3d66db]"
                  }`}
                >
                  {clientUser && isPaidSubscriber(clientUser) ? "Generate Unit Paper →" : "Subscribe to Generate →"}
                </Link>
              </div>
            </div>
          </div>

          <div className="text-center pt-1">
            <Link
              href="/notes"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white dark:bg-[#151e35] hover:bg-[#e9eefc] dark:hover:bg-[#1a2852] border border-[#dfe4ed] dark:border-[#2a3450] hover:border-[#2350c8] hover:-translate-y-0.5 text-[#13213f] dark:text-[#e8ecf5] hover:text-[#2350c8] dark:hover:text-[#a8c0ff] text-xs font-extrabold shadow-[0_2px_10px_rgba(19,33,63,0.04)] transition-all"
            >
              <span>Browse All Chapter-Wise Study Notes &amp; Solved MCQs</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#2350c8] dark:text-[#a8c0ff]" />
            </Link>
          </div>
        </section>

        {/* =========================================================================
            SAMPLE PAPER SHOWCASE (Light & Realistic)
            ========================================================================= */}
        <section id="sample-paper" className="py-16 bg-[#e3e8f0]/50 dark:bg-[#0a101f] border-t border-[#dfe4ed] dark:border-[#2a3450]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-3xl font-black text-[#13213f] dark:text-[#e8ecf5] tracking-tight">
                Authentic Board Paper Layout
              </h2>
              <p className="text-xs sm:text-sm text-[#3a4766] dark:text-[#c3cadb]">
                Every generated paper matches official Pakistani examination standards. Toggle language mode to see how authentic Urdu Nastaliq and English typeset side-by-side.
              </p>

              {/* Language Switcher Buttons */}
              <div className="flex justify-center mt-4">
                <GlassTabs
                  aria-label="Sample Paper Language Mode"
                  value={heroLang}
                  onValueChange={setHeroLang}
                  size="sm"
                  highlightClassName="bg-[#2350c8] text-white"
                  options={[
                    { value: "Bilingual", label: "Bilingual (Both)" },
                    { value: "English", label: "English Only" },
                    { value: "Urdu", label: "Urdu Nastaliq" },
                  ]}
                />
              </div>
            </div>

            {/* Simulated Paper Sheet */}
            <div className="max-w-4xl mx-auto bg-white text-slate-900 rounded-3xl shadow-xl p-6 sm:p-10 border border-slate-200 font-sans relative overflow-hidden">
              {/* Paper Code Watermark */}
              <div className="absolute right-6 top-6 px-3 py-1 rounded-md bg-slate-100 text-slate-600 font-mono text-[10px] uppercase font-bold border border-slate-200">
                Paper Code: 3041 &bull; Version A
              </div>

              {/* Institutional Header */}
              <div className="text-center pb-4 border-b-2 border-slate-900 space-y-1">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  YOUR INSTITUTION / ACADEMY NAME
                </h3>
                <div className="text-xs font-extrabold uppercase tracking-widest text-slate-700">
                  FIRST TERM EXAMINATION 2026-27 &bull; CLASS 10TH
                </div>
                <div className="flex flex-wrap items-center justify-between text-xs font-bold text-slate-800 pt-2 border-t border-slate-200">
                  <span>Subject: Computer Science (کمپیوٹر)</span>
                  <span>Unit 3: Python Programming</span>
                  <span>Time: 2:30 Hours</span>
                  <span>Total Marks: 75</span>
                </div>
              </div>

              {/* Student Roll No Banner */}
              <div className="flex flex-wrap items-center justify-between text-xs py-2 bg-slate-50 border-b border-slate-200 px-2 mt-2 font-medium">
                <div>Roll No: ____________________</div>
                <div>Name: ______________________</div>
                <div>Section: _______</div>
                <div>Signature: _______</div>
              </div>

              {/* SECTION A: MCQs */}
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-extrabold">
                  <span>SECTION-A (Multiple Choice Questions)</span>
                  <span>Marks: 10</span>
                </div>

                <div className="space-y-4 text-xs">
                  {/* Sample Question 1 */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-bold flex items-start justify-between gap-4">
                      {heroLang !== "Urdu" && (
                        <span>Q.1 Which of the following steps is NOT part of the programming process?</span>
                      )}
                      {heroLang !== "English" && (
                        <span className="font-urdu text-sm text-right leading-relaxed flex-1 text-slate-900" dir="rtl">
                          ۱۔ درج ذیل میں سے کون سا مرحلہ بنیادی پروگرامنگ کے عمل کا حصہ نہیں ہے؟
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 pt-2 border-t border-slate-200 text-slate-700">
                      <div className="font-medium">A) Write Code</div>
                      <div className="font-medium">B) Compile</div>
                      <div className="font-medium">C) Execute</div>
                      <div className="font-bold text-emerald-800 bg-emerald-50 px-1 py-0.5 rounded">
                        D) Ignore Errors (✓)
                      </div>
                    </div>
                  </div>

                  {/* Sample Question 2 (with Math formula) */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-bold flex items-start justify-between gap-4">
                      {heroLang !== "Urdu" && (
                        <div>
                          <span>Q.2 What will be the output of: </span>
                          <span className="text-blue-700 font-mono ml-1">print($10 // 3$)</span>?
                        </div>
                      )}
                      {heroLang !== "English" && (
                        <div className="font-urdu text-sm text-right leading-relaxed flex-1 text-slate-900" dir="rtl">
                          ۲۔ کمانڈ print($10 // 3$) کا آؤٹ پٹ کیا ہوگا؟
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 pt-2 border-t border-slate-200 text-slate-700">
                      <div className="font-medium">A) 3.333</div>
                      <div className="font-bold text-emerald-800 bg-emerald-50 px-1 py-0.5 rounded">
                        B) 3 (✓)
                      </div>
                      <div className="font-medium">C) 1</div>
                      <div className="font-medium">D) 4</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-8 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Ready for Photocopier &bull; Clean Single or Double Column Printing</span>
                </div>
                <Link
                  href={clientUser && isPaidSubscriber(clientUser) ? "/select-questions?chapter=3" : "/pricing"}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition-colors flex items-center gap-2"
                >
                  <span>{clientUser && isPaidSubscriber(clientUser) ? "Select Questions for this Unit" : "Subscribe to Generate Papers"}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            FEATURE DEEP DIVE (SEO CONTENT)
            ========================================================================= */}
        <section id="features" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10" aria-labelledby="features-heading">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-black text-[#2350c8] dark:text-[#a8c0ff] uppercase tracking-wider bg-[#e9eefc] dark:bg-[#1a2852] px-3 py-1 rounded-full border border-[#2350c8]/20">
              Features
            </span>
            <h2 id="features-heading" className="text-2xl sm:text-4xl font-black text-[#13213f] dark:text-[#e8ecf5] tracking-tight">
              Everything a Pakistani Teacher Needs in One Paper Maker
            </h2>
            <p className="text-xs sm:text-sm text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">
              From authentic Urdu Nastaliq typography to editable Word export, every part of PaperWala is designed around the way exam papers are actually prepared, printed, and marked in Pakistan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: <FileText className="w-5 h-5" />,
                tint: "bg-[#e9eefc] dark:bg-[#1a2852] text-[#2350c8] dark:text-[#a8c0ff] border-[#2350c8]/20",
                title: "Urdu Nastaliq Without InPage",
                body: "Urdu questions render in authentic Noto Nastaliq Urdu directly in the browser. No InPage license, no font installation, and no broken ligatures after copying text between computers.",
              },
              {
                icon: <BookOpen className="w-5 h-5" />,
                tint: "bg-indigo-50 text-indigo-700 border-indigo-200",
                title: "Verified Chapter-Wise Question Bank",
                body: "Every MCQ, short question, and long question is stored per unit for the current 2026-27 Punjab and FBISE syllabus, so teachers are never guessing whether a question still belongs on the paper.",
              },
              {
                icon: <Layers className="w-5 h-5" />,
                tint: "bg-teal-50 text-teal-700 border-teal-200",
                title: "1-Click Auto Board Pattern",
                body: "The auto pattern button picks a balanced mix of 1-mark MCQs, 2-mark short questions, and long questions, matching the section structure of a standard board paper instead of a random shuffle.",
              },
              {
                icon: <ShieldCheck className="w-5 h-5" />,
                tint: "bg-amber-50 text-amber-700 border-amber-200",
                title: "Paper Codes A, B, C & D",
                body: "Generate four shuffled versions of the same paper with matching answer keys. Useful for large halls where students sit close together and copying between rows is difficult to prevent.",
              },
              {
                icon: <FileSpreadsheet className="w-5 h-5" />,
                tint: "bg-blue-50 text-blue-700 border-blue-200",
                title: "Editable Word (.docx) & PDF",
                body: "Download an editable Microsoft Word document with aligned English and Urdu columns, or print a 1-page auto-fit A4 PDF that needs no manual margin or font-size adjustments before photocopying.",
              },
              {
                icon: <FileCheck2 className="w-5 h-5" />,
                tint: "bg-purple-50 text-purple-700 border-purple-200",
                title: "Answer Keys & OMR Bubble Sheets",
                body: "Each paper can ship with a teacher grading key and a standard four-circle OMR bubble sheet, so marking MCQs takes minutes and results are easy to tally for the whole class.",
              },
            ].map((f) => (
              <article key={f.title} className="bg-white dark:bg-[#151e35] p-6 rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] shadow-[0_2px_10px_rgba(19,33,63,0.04)] hover:shadow-md hover:border-[#2350c8] hover:-translate-y-0.5 transition-all space-y-3">
                <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center ${f.tint}`}>
                  {f.icon}
                </div>
                <h3 className="text-base font-extrabold text-[#13213f] dark:text-[#e8ecf5]">{f.title}</h3>
                <p className="text-xs text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">{f.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* =========================================================================
            COMPARISON TABLE (SEO CONTENT)
            ========================================================================= */}
        <section id="board-comparison" className="py-16 bg-[#e3e8f0]/50 dark:bg-[#0a101f] border-y border-[#dfe4ed] dark:border-[#2a3450]" aria-labelledby="comparison-heading">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center max-w-3xl mx-auto space-y-2">
              <span className="text-xs font-black text-[#2350c8] dark:text-[#a8c0ff] uppercase tracking-wider bg-[#e9eefc] dark:bg-[#1a2852] px-3 py-1 rounded-full border border-[#2350c8]/20">
                Comparison
              </span>
              <h2 id="comparison-heading" className="text-2xl sm:text-3xl font-black text-[#13213f] dark:text-[#e8ecf5] tracking-tight">
                Online Paper Maker vs. InPage, Word Templates &amp; Manual Typing
              </h2>
              <p className="text-xs sm:text-sm text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">
                A quick comparison of how most academies prepare papers today and what changes when the whole process runs online.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] bg-white dark:bg-[#151e35] shadow-[0_2px_10px_rgba(19,33,63,0.04)]">
              <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[640px]">
                <caption className="sr-only">
                  Comparison of InPage, Microsoft Word templates, manual typing, and PaperWala online paper maker
                </caption>
                <thead>
                  <tr className="bg-[#12224a] text-white text-xs">
                    <th scope="col" className="p-3.5 font-extrabold">Factor</th>
                    <th scope="col" className="p-3.5 font-extrabold">InPage</th>
                    <th scope="col" className="p-3.5 font-extrabold">Word Templates</th>
                    <th scope="col" className="p-3.5 font-extrabold">Outsourced Typing</th>
                    <th scope="col" className="p-3.5 font-extrabold text-[#a8c0ff]">PaperWala Online</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dfe4ed] dark:divide-[#2a3450] text-[#3a4766] dark:text-[#c3cadb]">
                  {[
                    ["Setup required", "InPage license & Nastaliq fonts", "Saved template per class", "None (but paid per paper)", "None — browser only"],
                    ["Urdu quality", "Manual formatting", "Depends on fonts installed", "Depends on typist", "Native Noto Nastaliq"],
                    ["Math formulas", "Manual symbols", "Limited equation editor", "Often flattened to images", "KaTeX typesetting"],
                    ["Board pattern", "Assembled by hand", "Reused from last year", "Typist's experience", "1-click auto pattern"],
                    ["Reuses questions", "Copy-paste each time", "Copy-paste each time", "Starts over", "Chapter-wise question bank"],
                    ["Paper versions A-D", "Manual duplication", "Manual duplication", "Extra charge", "Generated automatically"],
                    ["Answer key & OMR", "Usually skipped", "Usually skipped", "Usually skipped", "Included per paper"],
                    ["Time per paper", "2–4 hours", "1–2 hours", "1–3 days wait", "Under a minute"],
                  ].map((row) => (
                    <tr key={row[0]} className="hover:bg-slate-50/80">
                      <th scope="row" className="p-3.5 font-bold text-[#13213f] dark:text-[#e8ecf5] bg-[#f4f6fb] dark:bg-[#0e1527]">{row[0]}</th>
                      <td className="p-3.5">{row[1]}</td>
                      <td className="p-3.5">{row[2]}</td>
                      <td className="p-3.5">{row[3]}</td>
                      <td className="p-3.5 font-semibold text-[#2350c8] dark:text-[#a8c0ff] bg-[#e9eefc] dark:bg-[#1a2852]">{row[4]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* =========================================================================
            CLASSES & SUBJECTS COVERAGE (SEO CONTENT)
            ========================================================================= */}
        <section id="classes-subjects" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10" aria-labelledby="classes-heading">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-black text-[#2350c8] dark:text-[#a8c0ff] uppercase tracking-wider bg-[#e9eefc] dark:bg-[#1a2852] px-3 py-1 rounded-full border border-[#2350c8]/20">
              Syllabus Coverage
            </span>
            <h2 id="classes-heading" className="text-2xl sm:text-4xl font-black text-[#13213f] dark:text-[#e8ecf5] tracking-tight">
              Built for 9th, 10th, 1st Year &amp; 2nd Year — Punjab BISE and FBISE
            </h2>
            <p className="text-xs sm:text-sm text-[#66708a] dark:text-[#949db3] leading-relaxed">
              PaperWala is designed for the classes where test-paper preparation takes the most time: Matric (9th and 10th) and Intermediate (1st Year and 2nd Year), including FSc and ICS streams. The same school header can be reused across every class in an academy.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: "9th Class (Matric Part-I)",
                desc: "Chapter-wise papers for new-syllabus science and computer subjects, ideal for monthly tests and send-up practice.",
              },
              {
                title: "10th Class (Matric Part-II)",
                desc: "Board-pattern preparation papers with MCQs, short questions, and long questions for the final matric examination.",
              },
              {
                title: "1st Year (11th / FSc & ICS)",
                desc: "Inter part-I test papers that mirror the pairing scheme used by Punjab colleges and FBISE-affiliated institutions.",
              },
              {
                title: "2nd Year (12th / FSc & ICS)",
                desc: "Pre-board and annual exam papers with sectioned marks distribution, time allowed, and teacher answer keys.",
              },
            ].map((c) => (
              <article key={c.title} className="bg-white dark:bg-[#151e35] p-5 rounded-2xl border border-[#dfe4ed] dark:border-[#2a3450] shadow-[0_2px_10px_rgba(19,33,63,0.04)] space-y-2">
                <h3 className="text-sm font-extrabold text-[#13213f] dark:text-[#e8ecf5]">{c.title}</h3>
                <p className="text-xs text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">{c.desc}</p>
              </article>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
            <article className="p-5 rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450] space-y-2">
              <h3 className="font-extrabold text-[#13213f] dark:text-[#e8ecf5] text-sm">For School Principals</h3>
              <p className="text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">
                Standardise the paper format across every teacher and class. The same header, crest, and instructions can be used for first term, mid-term, send-up, and annual examinations, which keeps the school&apos;s printed papers visually consistent.
              </p>
            </article>
            <article className="p-5 rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450] space-y-2">
              <h3 className="font-extrabold text-[#13213f] dark:text-[#e8ecf5] text-sm">For Academy Owners</h3>
              <p className="text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">
                Run weekly tests for multiple batches without asking a typist each time. Auto-generated shuffled paper codes and answer keys let an academy handle large batches with the same staff that already manage admissions and fees.
              </p>
            </article>
            <article className="p-5 rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450] space-y-2">
              <h3 className="font-extrabold text-[#13213f] dark:text-[#e8ecf5] text-sm">For Individual Teachers</h3>
              <p className="text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">
                Prepare class tests in the gaps between lectures instead of late at night. Choose questions from the unit you are teaching, download the Word file, and adjust any wording your students need.
              </p>
            </article>
          </div>
        </section>

        {/* =========================================================================
            AD-SUPPORTED BANNER (PRINT-HIDDEN)
            ========================================================================= */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <AdSlot slotKey="banner" client={clientUser} />
        </div>

        {/* =========================================================================
            FAQ ACCORDION
            ========================================================================= */}
        <section id="faq" className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-black text-[#2350c8] dark:text-[#a8c0ff] uppercase tracking-wider bg-[#e9eefc] dark:bg-[#1a2852] px-3 py-1 rounded-full border border-[#2350c8]/20">
              FAQs
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#13213f] dark:text-[#e8ecf5] tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#66708a] dark:text-[#949db3]">
              Clear answers to common questions asked by Pakistani teachers.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "Which is the best online paper maker with official board pattern in Pakistan?",
                a: "PaperWala (paperwala.world) is Pakistan's #1 online paper maker and board-pattern exam generator for 9th, 10th, 1st Year (11th), and 2nd Year (12th). It supports all 9 Punjab Boards (BISE Lahore, Gujranwala, Rawalpindi, Faisalabad, Multan, Sargodha, Bahawalpur, DG Khan, Sahiwal) and Federal Board (FBISE Islamabad).",
              },
              {
                q: "Do I need InPage or special Urdu software installed on my computer?",
                a: "No! PaperWala runs completely in your web browser. You do not need InPage, Arabic fonts, or any extra software. Authentic Noto Nastaliq Urdu and KaTeX Math formulas render natively with one click.",
              },
              {
                q: "Can I convert an English paper to Urdu or an Urdu paper to English using AI?",
                a: "Yes! In both the Live Paper Editor (/paper-editor) and AI Quick Paper Studio (/quick-paper), if your paper only contains English or only Urdu, you can click the AI Bilingual Converter to automatically generate accurate Urdu Nastaliq or English translations for every MCQ, Short Question, and Long Question.",
              },
              {
                q: "Can I search any syllabus topic with AI to get board-pattern questions?",
                a: "Yes. PaperWala includes an AI Topic Search engine on the Question Bank (/select-questions) and homepage. Enter any chapter concept or SLO topic to immediately retrieve verified database matches plus AI-generated bilingual MCQs, Short Questions, and Long Questions.",
              },
              {
                q: "Can I download the exam paper in editable Microsoft Word (.docx) and 1-page PDF?",
                a: "Yes! Both the AI Quick Paper Maker (/quick-paper) and Live Paper Editor (/paper-editor) let you download an editable Microsoft Word (.docx) file with properly aligned Bilingual Urdu/English columns and 4-column MCQ grids, or print a 1-page auto-fit A4 PDF.",
              },
              {
                q: "Does PaperWala match official Punjab Board (BISE) and FBISE exam formats?",
                a: "Yes. PaperWala strictly adheres to official pairing schemes and weightage distributions set by Punjab Boards and FBISE. Questions include 1-mark MCQs, 2-mark Short Questions, and 4/5-mark Long Questions with exact marks tags.",
              },
              {
                q: "Can I add my School / Academy name and logo on top of the paper?",
                a: "Yes, 100%! In the Paper Editor & Print studio, you can customize your institution name, upload your school crest/logo, set the exam title (Send-Up Exam, Class Test, Monthly Assessment), date, time duration, and custom student instructions.",
              },
              {
                q: "Does PaperWala automatically generate Answer Keys and Bubble Sheets?",
                a: "Yes. Every generated paper automatically includes teacher grading keys and standard 4-circle OMR bubble sheets for students across 4 shuffled anti-cheating Paper Codes (A, B, C, D).",
              },
              {
                q: "Which classes and subjects does PaperWala support?",
                a: "PaperWala is designed for 9th Class (Matric Part-I), 10th Class (Matric Part-II), 1st Year (11th / FSc & ICS Part-I), and 2nd Year (12th / FSc & ICS Part-II). Available subjects include Computer Science, Mathematics, Physics, Chemistry, Biology, English, Urdu, Islamiat, and Pakistan Studies, with the active question bank expanding unit by unit for the Punjab and FBISE 2026-27 syllabus.",
              },
              {
                q: "How long does it take to create one exam paper?",
                a: "Most teachers finish a complete paper in under a minute once questions are selected. Choosing questions from a chapter takes the longest, and the 1-Click Auto Pattern can fill a balanced MCQ, short-question, and long-question layout in a single click. Formatting, headers, and marks are applied automatically.",
              },
              {
                q: "Is PaperWala useful for academies that run weekly tests?",
                a: "Yes. Academies typically reuse the same school header and simply switch the chapter each week. Shuffled Paper Codes A-D and automatic answer keys make it practical to run weekly tests for several batches without repeating the same formatting work.",
              },
              {
                q: "Can I edit a generated paper after downloading it?",
                a: "Yes. The .docx download is a fully editable Microsoft Word file, so you can reword a question, change marks, or add your academy's instructions before printing. PDFs are intended for immediate printing, while the Word file is the better choice when further changes are needed.",
              },
            ].map((faq, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(19,33,63,0.04)] transition-colors"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-bold text-sm text-[#13213f] dark:text-[#e8ecf5] hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors"
                >
                  <span>{faq.q}</span>
                  {activeFaq === idx ? (
                    <ChevronUp className="w-4 h-4 text-[#2350c8] dark:text-[#a8c0ff] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#66708a] dark:text-[#949db3] shrink-0" />
                  )}
                </button>
                {activeFaq === idx && (
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-xs sm:text-sm text-[#3a4766] dark:text-[#c3cadb] leading-relaxed border-t border-[#dfe4ed] dark:border-[#2a3450] pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* =========================================================================
            SEO DIRECTORY: SUPPORTED BOARDS, CLASSES & ONLINE PAPER MAKING TOOLS
            ========================================================================= */}
        <section className="py-14 bg-white dark:bg-[#151e35] border-y border-[#dfe4ed] dark:border-[#2a3450]" aria-labelledby="seo-directory-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="max-w-3xl space-y-2">
              <span className="text-[11px] font-black text-[#2350c8] dark:text-[#a8c0ff] uppercase tracking-wider bg-[#e9eefc] dark:bg-[#1a2852] px-3 py-1 rounded-full border border-[#2350c8]/20">
                Complete Pakistan Board Coverage
              </span>
              <h2 id="seo-directory-heading" className="text-xl sm:text-2xl font-black text-[#13213f] dark:text-[#e8ecf5] tracking-tight">
                Online Paper Maker for All Punjab Boards (BISE), Federal Board (FBISE) &amp; Classes
              </h2>
              <p className="text-xs sm:text-sm text-[#3a4766] dark:text-[#c3cadb] leading-relaxed">
                PaperWala is built for Pakistani schools, colleges, and coaching academies searching for a fast, accurate <strong>online paper maker with board pattern</strong> (آن لائن پیپر بنانے والی ویب سائٹ). Generate bilingual English &amp; Urdu Nastaliq question papers for daily class tests, weekly quizzes, monthly assessments, send-up exams, and pre-board papers.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
              <article className="p-5 rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450] space-y-2.5">
                <h3 className="font-extrabold text-[#13213f] dark:text-[#e8ecf5] text-sm">
                  Punjab BISE &amp; FBISE Boards
                </h3>
                <ul className="space-y-1.5 text-[#3a4766] dark:text-[#c3cadb]">
                  <li>&bull; <Link href="/paper-maker/bise-lahore-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>BISE Lahore</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/bise-gujranwala-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>BISE Gujranwala</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/bise-rawalpindi-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>BISE Rawalpindi</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/bise-faisalabad-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>BISE Faisalabad</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/bise-multan-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>BISE Multan</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/bise-sargodha-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>BISE Sargodha</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/bise-bahawalpur-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>BISE Bahawalpur</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/bise-dg-khan-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>BISE DG Khan</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/bise-sahiwal-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>BISE Sahiwal</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/fbise-federal-board-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>FBISE Islamabad</strong> SLO Paper Maker</Link></li>
                </ul>
              </article>

              <article className="p-5 rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450] space-y-2.5">
                <h3 className="font-extrabold text-[#13213f] dark:text-[#e8ecf5] text-sm">
                  Classes &amp; Streams
                </h3>
                <ul className="space-y-1.5 text-[#3a4766] dark:text-[#c3cadb]">
                  <li>&bull; <Link href="/paper-maker/9th-class-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>9th Class (Matric Part-I)</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/10th-class-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>10th Class (Matric Part-II)</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/1st-year-11th-class-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>1st Year (11th Class)</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/2nd-year-12th-class-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>2nd Year (12th Class)</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/fsc-ics-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>FSc &amp; ICS Intermediate</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/bise-punjab-board-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>All 9 Punjab Boards</strong> Overview</Link></li>
                  <li>&bull; <Link href="/paper-maker/bilingual-urdu-english-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>Bilingual Urdu &amp; English</strong> Studio</Link></li>
                  <li>&bull; <Link href="/paper-maker/word-docx-exam-paper-generator" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>Word (.docx) &amp; 1-Page PDF</strong> Export</Link></li>
                </ul>
              </article>

              <article className="p-5 rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450] space-y-2.5">
                <h3 className="font-extrabold text-[#13213f] dark:text-[#e8ecf5] text-sm">
                  Subject-Wise Paper Makers
                </h3>
                <ul className="space-y-1.5 text-[#3a4766] dark:text-[#c3cadb]">
                  <li>&bull; <Link href="/paper-maker/10th-class-computer-science-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>10th Computer Science</strong> (Python &amp; OS)</Link></li>
                  <li>&bull; <Link href="/paper-maker/9th-class-computer-science-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>9th Computer Science</strong> Paper Maker</Link></li>
                  <li>&bull; <Link href="/paper-maker/mathematics-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>Mathematics</strong> (KaTeX Equations)</Link></li>
                  <li>&bull; <Link href="/paper-maker/physics-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>Physics</strong> (Theory &amp; Numericals)</Link></li>
                  <li>&bull; <Link href="/paper-maker/chemistry-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>Chemistry</strong> (Reactions &amp; Formulas)</Link></li>
                  <li>&bull; <Link href="/paper-maker/biology-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>Biology</strong> (Matric &amp; FSc Pre-Med)</Link></li>
                  <li>&bull; <Link href="/paper-maker/english-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>English</strong> (Grammar &amp; Translation)</Link></li>
                  <li>&bull; <Link href="/paper-maker/urdu-islamiat-pak-studies-paper-maker" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff]"><strong>Urdu, Islamiat &amp; Pak Studies</strong></Link></li>
                </ul>
              </article>

              <article className="p-5 rounded-2xl bg-[#f4f6fb] dark:bg-[#0e1527] border border-[#dfe4ed] dark:border-[#2a3450] space-y-2.5">
                <h3 className="font-extrabold text-[#13213f] dark:text-[#e8ecf5] text-sm">
                  Direct Online Paper Making Tools
                </h3>
                <ul className="space-y-2 text-[#3a4766] dark:text-[#c3cadb]">
                  <li>
                    <Link href="/quick-paper" className="font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                      AI Quick Paper Maker &amp; OCR Scanner →
                    </Link>{" "}
                    Paste raw text, upload book photos, or enter any topic to generate a formatted bilingual board paper.
                  </li>
                  <li>
                    <Link href="/select-questions" className="font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                      Chapter-Wise Question Bank &amp; AI Topic Search →
                    </Link>{" "}
                    Pick verified MCQs, Short Questions, and Long Questions or search any topic with AI.
                  </li>
                  <li>
                    <Link href="/paper-editor" className="font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                      Live Paper Studio, AI Bilingual &amp; Word/PDF →
                    </Link>{" "}
                    Convert English↔Urdu with AI, customize school header, and export Word (.docx) or 1-page PDF.
                  </li>
                  <li>
                    <Link href="/notes" className="font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                      Chapter-Wise Study Notes &amp; Solved MCQs →
                    </Link>{" "}
                    Preview solved bilingual English &amp; Urdu Nastaliq MCQs, Short Questions, and Long Questions online (full chapters unlocked for paid subscribers).
                  </li>
                  <li>
                    <Link href="/smart-syllabus" className="font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                      Smart Syllabus 2026–27 (ALP) PDFs →
                    </Link>{" "}
                    Official PECTAA deleted topics, 2027 annual exam pairing schemes, and model papers for Physics, Chemistry, Math, Biology, English, Urdu &amp; Islamiyat.
                  </li>
                  <li>
                    <Link href="/e-sheet" className="font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                      Punjab Board E-Sheet 2027 (34 Pages) →
                    </Link>{" "}
                    &amp;{" "}
                    <Link href="/e-sheet/institute" className="font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                      Custom Institute E-Sheet Maker →
                    </Link>{" "}
                    Free practice E-Sheet PDF + branded OSM answer booklet generator for schools &amp; academies.
                  </li>
                  <li>
                    <Link href="/punjab-smart-syllabus-2027" className="font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                      Punjab Smart Syllabus 2027 Hub (9th–12th) →
                    </Link>{" "}
                    Class-wise &amp; subject-wise PECTAA 2027 syllabus summaries with 1-click paper generation.
                  </li>
                  <li>
                    <Link href="/pairing-scheme-2027" className="font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                      2027 Board Pairing Schemes →
                    </Link>{" "}
                    &amp;{" "}
                    <Link href="/model-papers-2027" className="font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                      2027 BISE Model Papers →
                    </Link>
                  </li>
                  <li>
                    <Link href="/paper-generator" className="font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                      Online Paper Generator for Teachers →
                    </Link>{" "}
                    &bull;{" "}
                    <Link href="/paper-maker" className="font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">
                      All 27 Board &amp; Subject Paper Makers →
                    </Link>
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* =========================================================================
            BOTTOM CALL TO ACTION
            ========================================================================= */}
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#12224a] dark:bg-[#1b2950] border border-white/10 rounded-2xl p-8 sm:p-12 text-center text-white space-y-6" style={{ backgroundImage: "radial-gradient(circle at 88% 20%, rgba(81, 121, 234, 0.28) 0%, transparent 45%), radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)", backgroundSize: "100% 100%, 22px 22px" }}>
            <div className="max-w-2xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                Start Generating Exam Papers Today
              </h2>
              <p className="text-xs sm:text-sm text-white/80">
                Join thousands of Pakistani schools &amp; academies saving 10+ hours every examination cycle. Plans start at Rs. 500/subject/mo or Rs. 1,000/month for unlimited papers across all subjects.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              {clientUser && isPaidSubscriber(clientUser) ? (
                <Link
                  href="/select-questions"
                  className="px-8 py-3.5 rounded-[10px] bg-white text-[#12224a] hover:bg-[#e9eefc] font-black text-sm transition-colors flex items-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-[#12224a]" />
                  <span>Open Question Generator</span>
                </Link>
              ) : (
                <Link
                  href="/pricing"
                  className="px-8 py-3.5 rounded-[10px] bg-white text-[#12224a] hover:bg-[#e9eefc] font-black text-sm transition-colors flex items-center gap-2"
                >
                  <Crown className="w-4 h-4 text-[#12224a] fill-[#12224a]" />
                  <span>View Plans (From Rs. 500/mo)</span>
                </Link>
              )}
              {!clientUser && (
                <Link
                  href="/register"
                  className="px-6 py-3.5 rounded-[10px] bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/25 transition-colors inline-flex items-center justify-center"
                >
                  Register Educator Account
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* =========================================================================
          FOOTER
          ========================================================================= */}
      <footer className="border-t border-[#dfe4ed] dark:border-[#2a3450] bg-white dark:bg-[#151e35] py-12 text-xs text-[#66708a] dark:text-[#949db3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <BrandLogo size="sm" subtitle="Pakistani School Exam Paper Generator" />

            <div className="flex flex-wrap items-center justify-center gap-5 text-[#3a4766] dark:text-[#c3cadb] font-semibold text-xs">
              <Link href="/quick-paper" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">
                AI Quick Paper Maker
              </Link>
              <Link href="/select-questions" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">
                Board Question Bank
              </Link>
              <Link href="/notes" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">
                Study Notes
              </Link>
              <Link href="/smart-syllabus" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">
                Smart Syllabus 2026–27
              </Link>
              <Link href="/e-sheet" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">
                E-Sheet 2027
              </Link>
              <Link href="/paper-editor" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">
                Paper Editor &amp; Word Export
              </Link>
              <Link href="/pricing" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">
                Pricing
              </Link>
              <Link href="/login" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">
                Sign In
              </Link>
              <Link href="/register" className="hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">
                Register Account
              </Link>
            </div>
          </div>

          <nav aria-label="Paper makers" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-[#3a4766] dark:text-[#c3cadb] text-[11px] font-medium">
            <Link href="/paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">All Paper Makers</Link>
            <Link href="/paper-maker/9th-class-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">9th Class</Link>
            <Link href="/paper-maker/10th-class-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">10th Class</Link>
            <Link href="/paper-maker/1st-year-11th-class-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">1st Year</Link>
            <Link href="/paper-maker/2nd-year-12th-class-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">2nd Year</Link>
            <Link href="/paper-maker/fsc-ics-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">FSc &amp; ICS</Link>
            <Link href="/paper-maker/bise-lahore-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">BISE Lahore</Link>
            <Link href="/paper-maker/bise-gujranwala-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">BISE Gujranwala</Link>
            <Link href="/paper-maker/bise-rawalpindi-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">BISE Rawalpindi</Link>
            <Link href="/paper-maker/bise-faisalabad-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">BISE Faisalabad</Link>
            <Link href="/paper-maker/bise-multan-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">BISE Multan</Link>
            <Link href="/paper-maker/bise-sargodha-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">BISE Sargodha</Link>
            <Link href="/paper-maker/bise-bahawalpur-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">BISE Bahawalpur</Link>
            <Link href="/paper-maker/bise-dg-khan-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">BISE DG Khan</Link>
            <Link href="/paper-maker/bise-sahiwal-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">BISE Sahiwal</Link>
            <Link href="/paper-maker/fbise-federal-board-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">FBISE Islamabad</Link>
            <Link href="/paper-maker/10th-class-computer-science-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">10th Computer</Link>
            <Link href="/paper-maker/9th-class-computer-science-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">9th Computer</Link>
            <Link href="/paper-maker/mathematics-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">Mathematics</Link>
            <Link href="/paper-maker/physics-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">Physics</Link>
            <Link href="/paper-maker/chemistry-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">Chemistry</Link>
            <Link href="/paper-maker/biology-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">Biology</Link>
            <Link href="/paper-maker/english-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">English</Link>
            <Link href="/paper-maker/urdu-islamiat-pak-studies-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">Urdu &amp; Islamiat</Link>
            <Link href="/paper-maker/bilingual-urdu-english-paper-maker" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">Bilingual Urdu/English</Link>
            <Link href="/paper-maker/word-docx-exam-paper-generator" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">Word (.docx) &amp; PDF</Link>
            <Link href="/paper-maker/online-paper-maker-pakistan" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">Online Paper Maker PK</Link>
          </nav>

          <nav aria-label="Company and legal" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-[#3a4766] dark:text-[#c3cadb] text-[11px] font-semibold pt-2 border-t border-[#dfe4ed] dark:border-[#2a3450]">
            <Link href="/about" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">About Us</Link>
            <Link href="/contact" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">Contact Us</Link>
            <Link href="/privacy-policy" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors">Terms of Service</Link>
          </nav>

          <nav aria-label="Smart Syllabus 2026-27" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-[#3a4766] dark:text-[#c3cadb] text-[11px] font-medium pt-2 border-t border-[#dfe4ed] dark:border-[#2a3450]">
            <Link href="/smart-syllabus" className="inline-flex items-center px-2 py-1.5 rounded-md font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">Smart Syllabus 2026–27 (ALP)</Link>
            <Link href="/e-sheet" className="inline-flex items-center px-2 py-1.5 rounded-md font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">E-Sheet 2027</Link>
            <Link href="/e-sheet/institute" className="inline-flex items-center px-2 py-1.5 rounded-md font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">Institute E-Sheet Maker</Link>
            <Link href="/punjab-smart-syllabus-2027" className="inline-flex items-center px-2 py-1.5 rounded-md font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">Punjab Smart Syllabus 2027</Link>
            <Link href="/pairing-scheme-2027" className="inline-flex items-center px-2 py-1.5 rounded-md font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">Pairing Scheme 2027</Link>
            <Link href="/model-papers-2027" className="inline-flex items-center px-2 py-1.5 rounded-md font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">Model Papers 2027</Link>
            <Link href="/paper-generator" className="inline-flex items-center px-2 py-1.5 rounded-md font-bold text-[#2350c8] dark:text-[#a8c0ff] hover:underline">Online Paper Generator</Link>
            <Link href="/smart-syllabus/9th-class-physics-2026-27" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">9th Physics ALP</Link>
            <Link href="/smart-syllabus/9th-class-chemistry-2026-27" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">9th Chemistry ALP</Link>
            <Link href="/smart-syllabus/9th-class-mathematics-2026-27" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">9th Math ALP</Link>
            <Link href="/smart-syllabus/9th-class-biology-2026-27" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">9th Biology ALP</Link>
            <Link href="/smart-syllabus/9th-class-english-2026-27" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">9th English ALP</Link>
            <Link href="/smart-syllabus/9th-class-urdu-2026-27" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">9th Urdu ALP</Link>
            <Link href="/smart-syllabus/9th-class-islamiyat-2026-27" className="inline-flex items-center px-2 py-1.5 rounded-md hover:text-[#2350c8] dark:hover:text-[#a8c0ff]">9th Islamiyat ALP</Link>
          </nav>

          <div className="pt-6 border-t border-[#dfe4ed] dark:border-[#2a3450] flex flex-col sm:flex-row items-center justify-between gap-3 text-[#3a4766] dark:text-[#c3cadb] text-[11px]">
            <div>
              &copy; {new Date().getFullYear()} PaperWala PK. All rights reserved. Designed for Punjab Boards, Federal Board (FBISE), and Pakistani Schools.
            </div>
            <div>
              Built for Pakistani Educators with Urdu Nastaliq &amp; KaTeX Support.
            </div>
          </div>
        </div>
      </footer>

      {/* Client Authentication Modal */}
      <ClientAuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={(user) => {
          setClientUser(user);
          setShowAuthModal(false);
        }}
      />
    </div>
  );
}

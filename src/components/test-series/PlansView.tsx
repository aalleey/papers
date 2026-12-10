"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Crown, MessageCircle, ShieldCheck, Sparkles, UserPlus } from "lucide-react";
import { OFFICIAL_WHATSAPP, OFFICIAL_WHATSAPP_INTL } from "@/components/PaymentQr";

export interface PlansViewProps {
  onNavigate: (hash: string) => void;
}

const BUNDLES = [
  { classes: "1 Class (Any)", price: "Rs 1,000", original: "Rs 4,000", save: "75% OFF" },
  { classes: "2 Classes Bundle", price: "Rs 1,600", original: "Rs 8,000", save: "80% OFF" },
  { classes: "3 Classes Bundle", price: "Rs 2,100", original: "Rs 12,000", save: "82% OFF" },
  { classes: "All 4 Classes (9th–12th)", price: "Rs 2,500", original: "Rs 16,000", save: "BEST VALUE" },
];

export function PlansView({ onNavigate }: PlansViewProps) {
  const [countdown, setCountdown] = useState("08h : 42m : 15s");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, "0");
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
      const s = String(diff % 60).padStart(2, "0");
      setCountdown(`${h}h : ${m}m : ${s}s`);
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="space-y-7">
      {/* Early Bird Banner */}
      <section className="ts-hero">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/15 text-white border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Early Bird Offer &bull; 75% Off</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white m-0">
              PaperWala Test Series 2027 Plans
            </h1>
            <p className="text-xs sm:text-sm text-white/80 m-0">
              Start with our free demo (Chapters 1 &amp; 2 in every subject), or unlock all chapters,
              Quarter/Half/Full book tests, and editable Word (.docx) export with your academy branding.
            </p>
          </div>

          <div
            className="px-4 py-3 rounded-xl text-center shrink-0"
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.22)" }}
          >
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
              Offer Ends Today
            </div>
            <div className="text-lg font-black text-white tabular-nums mt-0.5">{countdown}</div>
          </div>
        </div>
      </section>

      {/* Free vs Pro Comparison */}
      <div className="ts-grid-2">
        {/* Free Demo */}
        <div className="ts-card flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="ts-badge ts-badge-free">Free Demo</span>
              <span className="text-xs font-bold" style={{ color: "var(--ts-muted)" }}>
                No account needed
              </span>
            </div>

            <div>
              <div className="text-3xl font-black" style={{ color: "var(--ts-ink)" }}>
                Rs 0
              </div>
              <div className="text-xs mt-1" style={{ color: "var(--ts-muted)" }}>
                Try bilingual A4 tests before upgrading
              </div>
            </div>

            <ul className="space-y-2 text-xs m-0 p-0 list-none" style={{ color: "var(--ts-ink-2)" }}>
              {[
                "Chapters 1 & 2 free across all 36 subjects (9th–12th)",
                "Bilingual English + Urdu Nastaliq A4 PDF printing",
                "Inline MCQ bubble strip, Answer Key & Bubble Sheet",
                "3-step Test Schedule builder with free A4 print",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--ts-ok)" }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="ts-btn ts-btn-outline w-full"
          >
            Open Free Demo Tests
          </button>
        </div>

        {/* Pro Plan */}
        <div
          className="ts-card flex flex-col justify-between gap-5"
          style={{ borderColor: "var(--ts-accent)", borderWidth: 2 }}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="ts-badge ts-badge-pro">
                <Crown className="w-3.5 h-3.5" />
                <span>Early Bird Pro</span>
              </span>
              <span className="text-xs font-extrabold line-through" style={{ color: "var(--ts-muted)" }}>
                Rs 4,000
              </span>
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black" style={{ color: "var(--ts-accent)" }}>
                  Rs 1,000
                </span>
                <span className="text-xs font-bold" style={{ color: "var(--ts-muted)" }}>
                  / class (full session)
                </span>
              </div>
              <div className="text-xs mt-1" style={{ color: "var(--ts-muted)" }}>
                Or Rs 2,500 for all 4 classes (Class 9, 10, 1st Year &amp; 2nd Year)
              </div>
            </div>

            <ul className="space-y-2 text-xs m-0 p-0 list-none" style={{ color: "var(--ts-ink-2)" }}>
              {[
                "All chapters unlocked (Chapter-wise, 2-Chapter, Quarter, Half & Full Book)",
                "Editable Microsoft Word (.docx) export for papers & schedules",
                "Your own Academy / School logo, name & custom header (no demo label)",
                "Unlimited MCQ bank tests with Paper Codes A/B/C/D",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--ts-accent)" }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/register" className="ts-btn ts-btn-primary flex-1">
              <UserPlus className="w-4 h-4" />
              <span>Sign up &amp; Activate</span>
            </Link>
            <a
              href={`https://wa.me/${OFFICIAL_WHATSAPP_INTL}?text=${encodeURIComponent(
                "Assalam-o-Alaikum! I want to activate PaperWala Test Series 2027 Early Bird Pro (Rs 1,000/class or Rs 2,500 all 4 classes)."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ts-btn ts-btn-outline"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp ({OFFICIAL_WHATSAPP})</span>
            </a>
          </div>
        </div>
      </div>

      {/* Multi-Class Bundles */}
      <section className="ts-card space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-black m-0" style={{ color: "var(--ts-ink)" }}>
            Multi-Class Academy Bundles
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-bold" style={{ color: "var(--ts-ok)" }}>
            <ShieldCheck className="w-4 h-4" />
            <span>Instant 2-min WhatsApp activation</span>
          </span>
        </div>

        <div className="ts-grid-2">
          {BUNDLES.map((b) => (
            <div
              key={b.classes}
              className="p-3.5 rounded-xl flex items-center justify-between gap-3"
              style={{ background: "var(--ts-bg)", border: "1px solid var(--ts-line)" }}
            >
              <div>
                <div className="text-sm font-extrabold" style={{ color: "var(--ts-ink)" }}>
                  {b.classes}
                </div>
                <div className="text-xs line-through" style={{ color: "var(--ts-muted)" }}>
                  {b.original}
                </div>
              </div>
              <div className="text-right">
                <div className="text-base font-black" style={{ color: "var(--ts-accent)" }}>
                  {b.price}
                </div>
                <span className="ts-badge ts-badge-free">{b.save}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

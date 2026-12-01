"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Check,
  Crown,
  Sparkles,
  Lock,
  BookOpen,
  MessageCircle,
  ShieldCheck,
  Star,
} from "lucide-react";
import { SUBSCRIPTION_PLANS, SubscriptionPlanId, ClientUser } from "@/lib/types";
import { OFFICIAL_WHATSAPP, OFFICIAL_WHATSAPP_INTL } from "@/components/PaymentQr";

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (client: ClientUser) => void;
  title?: string;
  subtitle?: string;
  highlightPlan?: SubscriptionPlanId;
  client?: ClientUser | null;
}

export function SubscriptionModal({
  isOpen,
  onClose,
  title = "Paid Subscription Required",
  subtitle = "Choose All Papers Monthly (Rs. 1,000/mo) for every subject & class, or Per Subject Unlimited (Rs. 500/mo) for unlimited papers in a single subject.",
  highlightPlan = "monthly",
  client,
}: SubscriptionModalProps) {
  const router = useRouter();

  if (!isOpen) return null;

  function handleSelectPlan(plan: "monthly" | "per_subject") {
    onClose();
    router.push(`/pricing?plan=${plan}`);
  }

  const isSubjectHighlighted = highlightPlan === "per_subject";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full my-8 p-5 sm:p-8 space-y-6 animate-in fade-in zoom-in-95 duration-200 border border-slate-200 text-slate-800 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 sm:right-5 top-4 sm:top-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors z-10 cursor-pointer"
          aria-label="Close pricing dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center max-w-xl mx-auto space-y-2 pt-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-700 border border-rose-500/20">
            <Lock className="w-3.5 h-3.5 text-rose-600" />
            <span>Paid Subscription Required</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Two Plan Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          {/* Option 1: Per Subject Unlimited (Rs. 500/subject/mo) */}
          <div
            className={`rounded-3xl border-2 p-5 sm:p-6 flex flex-col justify-between transition-all relative ${
              isSubjectHighlighted
                ? "border-indigo-500 bg-gradient-to-b from-indigo-50/60 via-white to-white shadow-xl ring-4 ring-indigo-500/10"
                : "border-slate-200 bg-white hover:border-indigo-300 shadow-sm"
            }`}
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-black uppercase px-3.5 py-1 rounded-full shadow-sm tracking-wider whitespace-nowrap">
              SINGLE SUBJECT &bull; UNLIMITED PAPERS
            </div>

            <div className="space-y-4 mt-2">
              <div className="text-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                  Ideal for Subject Specialists
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">
                  {SUBSCRIPTION_PLANS.per_subject.name}
                </h3>
                <div className="flex items-baseline justify-center gap-1.5 mt-2">
                  <span className="text-3xl sm:text-4xl font-black text-indigo-950">
                    {SUBSCRIPTION_PLANS.per_subject.priceFormatted}
                  </span>
                  <span className="text-xs font-bold text-slate-500">/ subject / month</span>
                </div>
                <div className="text-xs text-slate-500 font-semibold mt-1">
                  Unlimited paper generation in your chosen subject
                </div>
              </div>

              <ul className="space-y-2 text-xs pt-3.5 border-t border-slate-100 font-medium">
                {SUBSCRIPTION_PLANS.per_subject.features.slice(0, 6).map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5 stroke-[2.5]" />
                    <span className="text-slate-700 font-semibold">{f.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-5 mt-4 border-t border-slate-100">
              <button
                onClick={() => handleSelectPlan("per_subject")}
                className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs sm:text-sm shadow-md shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Choose Subject (Rs. 500/mo) &rarr;</span>
              </button>
            </div>
          </div>

          {/* Option 2: All Papers Monthly (Rs. 1,000/mo) */}
          <div
            className={`rounded-3xl border-2 p-5 sm:p-6 flex flex-col justify-between transition-all relative ${
              !isSubjectHighlighted
                ? "border-emerald-500 bg-gradient-to-b from-emerald-50/60 via-white to-white shadow-xl shadow-emerald-950/10 ring-4 ring-emerald-500/10"
                : "border-emerald-400/80 bg-gradient-to-b from-emerald-50/40 via-white to-white shadow-lg"
            }`}
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[10px] font-black uppercase px-3.5 py-1 rounded-full shadow-sm tracking-wider whitespace-nowrap">
              BEST VALUE &bull; ALL SUBJECTS &amp; CLASSES
            </div>

            <div className="space-y-4 mt-2">
              <div className="text-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Complete School &amp; Academy Access
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">
                  {SUBSCRIPTION_PLANS.monthly.name}
                </h3>
                <div className="flex items-baseline justify-center gap-1.5 mt-2">
                  <span className="text-3xl sm:text-4xl font-black text-emerald-950">
                    {SUBSCRIPTION_PLANS.monthly.priceFormatted}
                  </span>
                  <span className="text-xs font-bold text-slate-500">/ month</span>
                </div>
                <div className="text-xs text-slate-500 font-semibold mt-1">
                  Unlimited papers across all classes &amp; subjects (30 Days)
                </div>
              </div>

              <ul className="space-y-2 text-xs pt-3.5 border-t border-slate-100 font-medium">
                {SUBSCRIPTION_PLANS.monthly.features.slice(0, 6).map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 stroke-[2.5]" />
                    <span className="text-slate-700 font-semibold">{f.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-5 mt-4 border-t border-slate-100">
              <button
                onClick={() => handleSelectPlan("monthly")}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs sm:text-sm shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
              >
                <Crown className="w-4 h-4 fill-white" />
                <span>Proceed All Papers (Rs. 1,000/mo) &rarr;</span>
              </button>
            </div>
          </div>
        </div>

        {/* Social Proof + Instant WhatsApp Quick-Buy */}
        <div className="rounded-2xl bg-slate-900 text-white p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-black text-emerald-300">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>4.9/5 Rated by 1,480+ Pakistani Schools &amp; Academies</span>
            </div>
            <p className="text-[11px] text-slate-300 flex items-center justify-center sm:justify-start gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Instant 2-minute activation via official WhatsApp ({OFFICIAL_WHATSAPP}).</span>
            </p>
          </div>
          <a
            href={`https://wa.me/${OFFICIAL_WHATSAPP_INTL}?text=${encodeURIComponent(
              `Assalam-o-Alaikum, I want to buy a PaperWala subscription${
                client?.fullName ? ` (${client.fullName}${client.academyName ? `, ${client.academyName}` : ""})` : ""
              }. Please share payment details for Rs. 500/subject or Rs. 1,000/month.`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-md transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Buy on WhatsApp ({OFFICIAL_WHATSAPP})</span>
          </a>
        </div>

        {/* Footer Note */}
        <div className="text-center pt-0.5 text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>All payment details &amp; instant activation are provided through official WhatsApp ({OFFICIAL_WHATSAPP}).</span>
        </div>
      </div>
    </div>
  );
}

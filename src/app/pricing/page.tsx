"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Check,
  Crown,
  CreditCard,
  Copy,
  MessageCircle,
  Zap,
  Award,
  School,
  CheckCircle2,
  BookOpen,
  Layers,
  ArrowRight,
  GraduationCap,
} from "lucide-react";
import {
  SUBSCRIPTION_PLANS,
  ClientUser,
  isPaidSubscriber,
  ClassItem,
  Course,
  Subject,
} from "@/lib/types";
import { ClientAuthModal } from "@/components/ClientAuthModal";
import { fetchClientMe } from "@/lib/client-auth-cache";
import { SiteNavbar } from "@/components/SiteNavbar";
import { PaymentQr, OFFICIAL_WHATSAPP, OFFICIAL_WHATSAPP_INTL } from "@/components/PaymentQr";
import { useMonetizationMode } from "@/lib/monetization-client";
import { isPaywallEnabled } from "@/lib/monetization";

type PricingPlanChoice = "monthly" | "per_subject";

export default function PricingPage() {
  const router = useRouter();
  const { paywallEnabled } = useMonetizationMode();
  const [clientUser, setClientUser] = useState<ClientUser | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  // Plan & Subject selection state
  const [selectedPlan, setSelectedPlan] = useState<PricingPlanChoice>("monthly");
  const [classesList, setClassesList] = useState<ClassItem[]>([]);
  const [coursesList, setCoursesList] = useState<Course[]>([]);
  const [subjectsList, setSubjectsList] = useState<Subject[]>([]);
  const [curriculumLoading, setCurriculumLoading] = useState(true);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);

  // Payment submission form state
  const [transactionRef, setTransactionRef] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [senderName, setSenderName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const planParam = sp.get("plan");
      if (planParam === "per_subject" || planParam === "subject") {
        setSelectedPlan("per_subject");
      } else if (planParam === "monthly") {
        setSelectedPlan("monthly");
      }
      const subjectsParam = sp.get("subjects");
      if (subjectsParam) {
        const ids = subjectsParam
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        if (ids.length > 0) setSelectedSubjectIds(ids);
      }
    } catch {
      // ignore
    }

    async function loadInitial() {
      try {
        const [meData, clsRes, crsRes, subRes] = await Promise.all([
          fetchClientMe(),
          fetch("/api/classes"),
          fetch("/api/courses"),
          fetch("/api/subjects"),
        ]);

        if (meData.client) {
          setClientUser(meData.client);
          setSenderName(meData.client.fullName || "");
          setSenderPhone(meData.client.phone || "");
        }

        const clsData = await clsRes.json().catch(() => ({}));
        const crsData = await crsRes.json().catch(() => ({}));
        const subData = await subRes.json().catch(() => ({}));

        setClassesList(clsData.classes || []);
        setCoursesList(crsData.courses || []);

        const rawSubs: Subject[] = subData.subjects || [];
        const hasNewCs = rawSubs.some((s) => s.id === "1def1b99-7726-55ec-8b98-17c3f3c85c6a");
        const cleanSubs = hasNewCs
          ? rawSubs.filter((s) => s.id !== "da100000-0000-0000-0000-000000000004")
          : rawSubs;
        setSubjectsList(cleanSubs);
      } catch (err) {
        console.error("Failed to load pricing data", err);
      } finally {
        setCurriculumLoading(false);
      }
    }
    loadInitial();
  }, []);

  // Group subjects by Class (prioritizing 9th, 10th, 11th, 12th)
  const groupedSubjects = useMemo(() => {
    const courseToClass = new Map<string, string>();
    for (const c of coursesList) {
      courseToClass.set(c.id, c.class_id);
    }

    const sortedClasses = [...classesList].sort((a, b) => {
      const orderA = a.numeric_order || 99;
      const orderB = b.numeric_order || 99;
      const pA = orderA >= 9 && orderA <= 12 ? orderA - 100 : orderA;
      const pB = orderB >= 9 && orderB <= 12 ? orderB - 100 : orderB;
      return pA - pB;
    });

    const groups: { cls: ClassItem; subjects: Subject[] }[] = [];
    for (const cls of sortedClasses) {
      const subs = subjectsList.filter((s) => courseToClass.get(s.course_id) === cls.id);
      if (subs.length > 0) {
        groups.push({ cls, subjects: subs });
      }
    }
    return groups;
  }, [classesList, coursesList, subjectsList]);

  // Human-readable labels for selected subjects ("Class 10 — Computer Science")
  const selectedSubjectLabels = useMemo(() => {
    const courseToClass = new Map<string, string>();
    for (const c of coursesList) courseToClass.set(c.id, c.class_id);
    const classMap = new Map<string, ClassItem>();
    for (const cls of classesList) classMap.set(cls.id, cls);

    return selectedSubjectIds
      .map((id) => {
        const sub = subjectsList.find((s) => s.id === id);
        if (!sub) return null;
        const clsId = courseToClass.get(sub.course_id);
        const clsName = clsId ? classMap.get(clsId)?.name : "";
        return clsName ? `${clsName} — ${sub.name}` : sub.name;
      })
      .filter(Boolean) as string[];
  }, [selectedSubjectIds, subjectsList, coursesList, classesList]);

  const toggleSubject = (subjectId: string) => {
    setError(null);
    setSelectedSubjectIds((prev) =>
      prev.includes(subjectId) ? prev.filter((id) => id !== subjectId) : [...prev, subjectId]
    );
  };

  // Price calculation:
  // - All Papers Monthly: Rs. 1,000 / month
  // - Per Subject Unlimited: Rs. 500 per selected subject (minimum Rs. 500 display)
  const numericAmount =
    selectedPlan === "monthly" ? 1000 : Math.max(1, selectedSubjectIds.length) * 500;
  const formattedAmount = numericAmount.toLocaleString("en-US");

  const copyWhatsApp = () => {
    navigator.clipboard.writeText(OFFICIAL_WHATSAPP);
    setCopiedWhatsApp(true);
    setTimeout(() => setCopiedWhatsApp(false), 2500);
  };

  const whatsappBuyText =
    selectedPlan === "monthly"
      ? `Assalam-o-Alaikum, I want to buy the PaperWala All Papers Monthly Plan (Rs. 1,000/month).`
      : `Assalam-o-Alaikum, I want to buy the PaperWala Per Subject Unlimited Plan (Rs. ${formattedAmount}/month)${
          selectedSubjectLabels.length > 0
            ? ` for: ${selectedSubjectLabels.join(", ")}`
            : ""
        }.`;

  async function handlePaymentSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (selectedPlan === "per_subject" && selectedSubjectIds.length === 0) {
      setError("Please select at least 1 subject above for the Per Subject plan (Rs. 500/subject).");
      return;
    }

    if (!clientUser) {
      const qs = new URLSearchParams({ plan: selectedPlan });
      if (selectedPlan === "per_subject" && selectedSubjectIds.length > 0) {
        qs.set("subjects", selectedSubjectIds.join(","));
      }
      router.push(`/register?${qs.toString()}`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/client/payment-submission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionRef: transactionRef.trim(),
          senderPhone: senderPhone.trim(),
          senderName: senderName.trim(),
          amount: String(numericAmount),
          planRequested: selectedPlan,
          requestedSubjectIds: selectedPlan === "per_subject" ? selectedSubjectIds : [],
          requestedSubjectLabels: selectedPlan === "per_subject" ? selectedSubjectLabels : [],
          notes:
            selectedPlan === "per_subject"
              ? `Per Subject Unlimited (${selectedSubjectLabels.join(", ")}) — Rs. ${formattedAmount} via /pricing`
              : `All Papers Monthly Plan — Rs. 1,000 via /pricing`,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Failed to submit payment details.");
        return;
      }

      router.push("/verification-pending");
    } catch {
      setError("Network issue while submitting payment proof. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const isAlreadyActivePaid = clientUser ? isPaidSubscriber(clientUser) : false;

  const registerHref =
    selectedPlan === "per_subject" && selectedSubjectIds.length > 0
      ? `/register?plan=per_subject&subjects=${encodeURIComponent(selectedSubjectIds.join(","))}`
      : `/register?plan=${selectedPlan}`;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-slate-100 via-emerald-50/40 to-cyan-50/40 text-slate-900 font-sans pb-24 selection:bg-emerald-500 selection:text-white">
      {/* Ambient Liquid Glass Orbs */}
      <div
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[760px] h-[380px] rounded-full bg-gradient-to-tr from-emerald-400/25 via-teal-300/20 to-indigo-400/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/3 -left-24 w-96 h-96 rounded-full bg-emerald-300/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-10 -right-24 w-96 h-96 rounded-full bg-cyan-300/20 blur-3xl"
        aria-hidden="true"
      />

      {/* Top Header */}
      <SiteNavbar
        clientUser={clientUser}
        onOpenAuth={() => setShowAuthModal(true)}
      />

      {/* Hero Banner */}
      <section className="relative z-10 pt-8 sm:pt-10 pb-6 px-4 sm:px-6 text-center max-w-4xl mx-auto space-y-4">
        {!paywallEnabled && (
          <div className="rounded-2xl bg-emerald-50/90 border border-emerald-300/80 px-4 py-3 text-left sm:text-center shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-emerald-950 font-semibold">
              <span className="font-black text-emerald-700">100% Free Paper Making (Ad-Supported):</span>{" "}
              Board Blueprints, PDF Print, and Word (.docx) Export are now free for all teachers. Upgrade below only if you want an{" "}
              <strong className="text-emerald-800">Ad-Free Academy Pro</strong> experience.
            </div>
            <Link
              href="/select-questions"
              className="shrink-0 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black transition-colors"
            >
              Start Free Paper &rarr;
            </Link>
          </div>
        )}

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold bg-white/85 backdrop-blur-xl text-emerald-800 border border-emerald-300/80 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>{paywallEnabled ? "Simple & Affordable Educator Pricing" : "Optional Ad-Free & Academy Pro Plans"}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.12]">
          Simple Plans for Every Teacher <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 bg-clip-text text-transparent">
            &amp; Academy in Pakistan
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium">
          Choose <strong>Per Subject Unlimited (Rs. 500/month)</strong> for unlimited papers in a single subject, or unlock{" "}
          <strong>All Papers Monthly (Rs. 1,000/month)</strong> for unlimited papers across every class and subject.
        </p>

        {/* Trust Metrics Bar */}
        <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 text-xs font-bold text-slate-700">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/85 border border-white shadow-xs">
            <School className="w-4 h-4 text-emerald-600" />
            <span>1,480+ Pakistani Schools &amp; Academies</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/85 border border-white shadow-xs">
            <Award className="w-4 h-4 text-indigo-600" />
            <span>All 9 Punjab Boards + FBISE</span>
          </div>
          <a
            href={`https://wa.me/${OFFICIAL_WHATSAPP_INTL}?text=${encodeURIComponent(whatsappBuyText)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Support: {OFFICIAL_WHATSAPP}</span>
          </a>
        </div>
      </section>

      {/* STEP 1: TWO PLAN COMPARISON CARDS */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* PLAN A: PER SUBJECT UNLIMITED (Rs. 500 / subject / month) */}
          <div
            onClick={() => {
              setSelectedPlan("per_subject");
              setError(null);
            }}
            className={`relative rounded-[28px] p-6 sm:p-8 flex flex-col justify-between transition-all cursor-pointer border-2 ${
              selectedPlan === "per_subject"
                ? "bg-white border-indigo-600 shadow-[0_24px_60px_-15px_rgba(79,70,229,0.22)] ring-4 ring-indigo-500/15"
                : "bg-white/85 hover:bg-white border-slate-200/90 hover:border-indigo-300 shadow-lg"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-200/80">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-black uppercase tracking-wider">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Per Subject Plan</span>
                  </span>
                  <h2 className="text-2xl font-black text-slate-900 mt-2.5">
                    {SUBSCRIPTION_PLANS.per_subject.name}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">
                    Best for subject teachers &amp; tutors
                  </p>
                </div>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border-2 shrink-0 mt-1 transition-colors ${
                    selectedPlan === "per_subject"
                      ? "bg-indigo-600 border-indigo-600 text-white"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {selectedPlan === "per_subject" && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </div>

              {/* Price Box */}
              <div className="my-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-900 text-white flex items-center justify-between gap-3 shadow-md">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300 block">
                    Per Subject Pricing
                  </span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-3xl sm:text-4xl font-black text-white">Rs. 500</span>
                    <span className="text-xs font-bold text-indigo-200">/ subject / mo</span>
                  </div>
                </div>
                <div className="text-right text-[11px] text-slate-300 space-y-0.5">
                  <div className="font-black text-indigo-300 flex items-center justify-end gap-1">
                    <Zap className="w-3.5 h-3.5 fill-indigo-300" />
                    <span>Unlimited Papers</span>
                  </div>
                  <div>30 days for chosen subject</div>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-2.5 text-xs sm:text-sm">
                {SUBSCRIPTION_PLANS.per_subject.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span className="text-slate-700 font-semibold leading-snug">{f.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedPlan("per_subject");
                setError(null);
              }}
              className={`mt-6 w-full py-3.5 px-5 rounded-2xl font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                selectedPlan === "per_subject"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                  : "bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>
                {selectedPlan === "per_subject"
                  ? "Selected: Per Subject (Rs. 500/subject)"
                  : "Choose Per Subject Plan (Rs. 500)"}
              </span>
            </button>
          </div>

          {/* PLAN B: ALL PAPERS MONTHLY (Rs. 1,000 / month) */}
          <div
            onClick={() => {
              setSelectedPlan("monthly");
              setError(null);
            }}
            className={`relative rounded-[28px] p-6 sm:p-8 flex flex-col justify-between transition-all cursor-pointer border-2 ${
              selectedPlan === "monthly"
                ? "bg-gradient-to-b from-white via-white to-emerald-50/50 border-emerald-600 shadow-[0_24px_60px_-15px_rgba(16,185,129,0.28)] ring-4 ring-emerald-500/15"
                : "bg-white/90 hover:bg-white border-emerald-300/80 shadow-lg"
            }`}
          >
            {/* Most Popular Pill */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-[10px] sm:text-[11px] font-black uppercase px-4 py-1 rounded-full shadow-md tracking-wider whitespace-nowrap">
              MOST POPULAR &bull; ALL PAPERS UNLIMITED
            </div>

            <div>
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-200/80 pt-1">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
                    <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span>All Classes &amp; Subjects</span>
                  </span>
                  <h2 className="text-2xl font-black text-slate-900 mt-2.5">
                    {SUBSCRIPTION_PLANS.monthly.name}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">
                    Best value for schools, academies &amp; multi-subject teachers
                  </p>
                </div>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border-2 shrink-0 mt-1 transition-colors ${
                    selectedPlan === "monthly"
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {selectedPlan === "monthly" && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </div>

              {/* Price Box */}
              <div className="my-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-950 via-emerald-950 to-slate-900 text-white flex items-center justify-between gap-3 shadow-md">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300 block">
                    All-Inclusive Monthly Pass
                  </span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-3xl sm:text-4xl font-black text-white">Rs. 1,000</span>
                    <span className="text-xs font-bold text-emerald-300">/ month</span>
                  </div>
                </div>
                <div className="text-right text-[11px] text-slate-300 space-y-0.5">
                  <div className="font-black text-emerald-300 flex items-center justify-end gap-1">
                    <Zap className="w-3.5 h-3.5 fill-emerald-300" />
                    <span>Every Subject Included</span>
                  </div>
                  <div>30 days unlimited generation</div>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-2.5 text-xs sm:text-sm">
                {SUBSCRIPTION_PLANS.monthly.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span className="text-slate-800 font-semibold leading-snug">{f.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedPlan("monthly");
                setError(null);
              }}
              className={`mt-6 w-full py-3.5 px-5 rounded-2xl font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                selectedPlan === "monthly"
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/25"
                  : "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200"
              }`}
            >
              <Crown className="w-4 h-4" />
              <span>
                {selectedPlan === "monthly"
                  ? "Selected: All Papers Monthly (Rs. 1,000/mo)"
                  : "Choose All Papers Plan (Rs. 1,000)"}
              </span>
            </button>
          </div>
        </div>

        {/* EXPANDED SUBJECT PICKER WHEN PER SUBJECT PLAN IS SELECTED */}
        {selectedPlan === "per_subject" && (
          <div className="mt-6 bg-white/95 backdrop-blur-2xl rounded-3xl border-2 border-indigo-200 shadow-xl p-5 sm:p-7 space-y-5 animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    Select Your Subject(s) — Rs. 500 per Subject
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Pick any subject below for 30 days of unlimited paper generation in that subject.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-black">
                  {selectedSubjectIds.length} Selected &bull; Rs. {formattedAmount}/mo
                </span>
              </div>
            </div>

            {selectedSubjectIds.length >= 2 && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="font-bold text-emerald-950">
                  Selecting {selectedSubjectIds.length} subjects costs{" "}
                  <strong>Rs. {formattedAmount}/mo</strong> — for just{" "}
                  <strong>Rs. 1,000/mo</strong>,{" "}
                  <span className="underline">All Papers Monthly</span> unlocks ALL subjects &amp; ALL classes!
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPlan("monthly")}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shrink-0 cursor-pointer shadow-xs"
                >
                  Switch to All Papers (Rs. 1,000) &rarr;
                </button>
              </div>
            )}

            {curriculumLoading ? (
              <div className="py-8 text-center text-xs font-semibold text-slate-500">
                Loading available classes &amp; subjects...
              </div>
            ) : groupedSubjects.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                No subjects loaded yet. You can specify your subject via WhatsApp {OFFICIAL_WHATSAPP}.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {groupedSubjects.map(({ cls, subjects }) => (
                  <div
                    key={cls.id}
                    className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2.5"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-black text-slate-800">
                      <GraduationCap className="w-4 h-4 text-indigo-600" />
                      <span>{cls.name}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {subjects.map((sub) => {
                        const checked = selectedSubjectIds.includes(sub.id);
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => toggleSubject(sub.id)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                              checked
                                ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                                : "bg-white hover:bg-indigo-50 text-slate-700 border-slate-200 hover:border-indigo-300"
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            <span>{sub.name}</span>
                            {sub.name_ur && (
                              <span
                                className={`font-urdu text-[11px] ${
                                  checked ? "text-indigo-100" : "text-slate-400"
                                }`}
                              >
                                ({sub.name_ur})
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* STEP 2: ORDER SUMMARY + HBL QR + PAYMENT VERIFICATION */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Selected Plan Summary & Direct WhatsApp */}
          <div className="lg:col-span-5 bg-white/95 backdrop-blur-2xl rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700 block">
                  Selected Plan Summary
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-0.5">
                  {selectedPlan === "monthly" ? "All Papers Monthly" : "Per Subject Unlimited"}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-emerald-700 block">
                  Rs. {formattedAmount}
                </span>
                <span className="text-[11px] font-bold text-slate-500">
                  {selectedPlan === "monthly" ? "30 Days • All Papers" : "30 Days • Per Subject"}
                </span>
              </div>
            </div>

            {selectedPlan === "per_subject" ? (
              <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2 text-xs">
                <div className="font-black text-indigo-950 flex items-center justify-between">
                  <span>Selected Subject(s):</span>
                  <span>
                    {selectedSubjectIds.length === 0
                      ? "Rs. 500 / subject"
                      : `${selectedSubjectIds.length} × Rs. 500 = Rs. ${formattedAmount}`}
                  </span>
                </div>
                {selectedSubjectLabels.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedSubjectLabels.map((lbl, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-800 font-bold text-[11px]"
                      >
                        {lbl}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-indigo-700 font-medium">
                    Choose your desired subject from the subject list above before submitting payment.
                  </p>
                )}
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950 font-semibold space-y-1">
                <div className="font-black">Full Curriculum Access Included</div>
                <p className="text-[11px] text-emerald-800">
                  Every class (5th–12th / Matric &amp; FSc/ICS) and every subject unlocked for unlimited paper generation &amp; exports.
                </p>
              </div>
            )}

            {/* Direct WhatsApp Contact Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Official WhatsApp Activation</span>
                  </div>
                  <div className="font-mono text-lg font-black text-slate-900 mt-0.5">
                    {OFFICIAL_WHATSAPP}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={copyWhatsApp}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-emerald-200 text-slate-700 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedWhatsApp ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedWhatsApp ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <a
                href={`https://wa.me/${OFFICIAL_WHATSAPP_INTL}?text=${encodeURIComponent(whatsappBuyText)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs inline-flex items-center justify-center gap-1.5 shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Screenshot on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Column: QR Payment + Instant Verification Checkout */}
          <div className="lg:col-span-7 space-y-5">
            {isAlreadyActivePaid ? (
              <div className="bg-white rounded-[32px] border border-slate-200/90 shadow-xl p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-2xl font-black text-slate-900">Your Subscription is Active!</h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  You are logged in as <strong>{clientUser?.fullName}</strong> with an active{" "}
                  <strong>{clientUser?.subscription.planName}</strong>. Paper generation, template, and export features are unlocked.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link
                    href="/select-questions"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-xs sm:text-sm shadow-lg"
                  >
                    Open Question Bank &rarr;
                  </Link>
                  <Link
                    href="/profile"
                    className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm"
                  >
                    Customize Paper Template
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <PaymentQr
                  amount={formattedAmount}
                  planLabel={
                    selectedPlan === "monthly"
                      ? "All Papers Monthly"
                      : selectedSubjectLabels.length > 0
                      ? `Per Subject Unlimited (${selectedSubjectLabels.join(", ")})`
                      : "Per Subject Unlimited"
                  }
                />

                {/* Payment Submission Card */}
                <div className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-slate-200/90 shadow-xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">
                        Instant Verification
                      </span>
                      <h3 className="text-base sm:text-lg font-black text-slate-900">
                        Pay Rs. {formattedAmount} &amp; Submit Receipt
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-black uppercase">
                      TID Optional
                    </span>
                  </div>

                  {error && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                      {error}
                    </div>
                  )}

                  {!clientUser ? (
                    <div className="space-y-3 pt-1">
                      <Link
                        href={registerHref}
                        onClick={(e) => {
                          if (selectedPlan === "per_subject" && selectedSubjectIds.length === 0) {
                            e.preventDefault();
                            setError(
                              "Please select at least 1 subject above before continuing with the Per Subject plan."
                            );
                          }
                        }}
                        className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all"
                      >
                        <Crown className="w-4 h-4 fill-white" />
                        <span>
                          Register &amp; Buy {selectedPlan === "monthly" ? "All Papers" : "Per Subject"} (Rs. {formattedAmount})
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setShowAuthModal(true)}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                      >
                        Already registered? Sign In to Submit Payment
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handlePaymentSubmit} className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Sender Mobile Number</label>
                          <input
                            type="text"
                            placeholder="0300-1234567"
                            value={senderPhone}
                            onChange={(e) => setSenderPhone(e.target.value)}
                            className="w-full px-3 py-2.5 bg-slate-50 focus:bg-white border border-slate-300 focus:border-emerald-500 rounded-xl outline-none text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Sender Account Name</label>
                          <input
                            type="text"
                            placeholder="Account Holder Name"
                            value={senderName}
                            onChange={(e) => setSenderName(e.target.value)}
                            className="w-full px-3 py-2.5 bg-slate-50 focus:bg-white border border-slate-300 focus:border-emerald-500 rounded-xl outline-none text-xs font-semibold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">
                          Transaction ID / Reference Number (TID){" "}
                          <span className="text-slate-400 font-medium">(optional)</span>
                        </label>
                        <input
                          type="text"
                          placeholder="Optional — you can skip and send screenshot on WhatsApp 03473576122"
                          value={transactionRef}
                          onChange={(e) => setTransactionRef(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-300 focus:border-emerald-500 rounded-xl outline-none font-mono text-xs font-semibold"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>
                          {submitting
                            ? "Submitting Payment..."
                            : `Submit Payment (Rs. ${formattedAmount}) & Proceed →`}
                        </span>
                      </button>
                    </form>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Client Auth Modal */}
      <ClientAuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={(user) => {
          setClientUser(user);
          setSenderName(user.fullName || "");
          setSenderPhone(user.phone || "");
          setShowAuthModal(false);
        }}
      />
    </div>
  );
}

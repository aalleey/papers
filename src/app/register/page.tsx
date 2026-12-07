// src/app/register/page.tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Lock,
  Phone,
  Building,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Zap,
  CreditCard,
  MessageCircle,
  Check,
  BookOpen,
  Crown,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ClassItem, Course, Subject } from "@/lib/types";
import { captureAttributionFromWindow, getStoredAttribution } from "@/lib/attribution";
import { invalidateClientMeCache } from "@/lib/client-auth-cache";
import { useMonetizationMode } from "@/lib/monetization-client";
import {
  PaymentQr,
  OFFICIAL_WHATSAPP,
  OFFICIAL_WHATSAPP_INTL,
} from "@/components/PaymentQr";

export default function RegisterPage() {
  const router = useRouter();
  const { mode: monetizationMode, paywallEnabled } = useMonetizationMode();
  const isAdsFreeMode = monetizationMode === "ads" || !paywallEnabled;

  // Step 1: Registration Form State
  const [step, setStep] = useState<"register" | "payment">("register");
  const [fullName, setFullName] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [academyName, setAcademyName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"trial" | "monthly" | "per_subject">(() => {
    if (typeof window === "undefined") return "trial";
    try {
      const sp = new URLSearchParams(window.location.search);
      const qPlan = sp.get("plan");
      if (qPlan === "per_subject" || qPlan === "subject") return "per_subject";
      if (qPlan === "monthly") return "monthly";
    } catch {
      // ignore
    }
    return "trial";
  });

  // Curriculum Subject Picker (when Per Subject plan selected)
  const [classesList, setClassesList] = useState<ClassItem[]>([]);
  const [coursesList, setCoursesList] = useState<Course[]>([]);
  const [subjectsList, setSubjectsList] = useState<Subject[]>([]);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const sp = new URLSearchParams(window.location.search);
      const qSubjects = sp.get("subjects");
      if (qSubjects) {
        return qSubjects
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    } catch {
      // ignore
    }
    return [];
  });

  // Step 2: Payment Proof Submission State
  const [senderPhone, setSenderPhone] = useState("");
  const [senderName, setSenderName] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [customAmount, setCustomAmount] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    captureAttributionFromWindow();

    async function loadCurriculum() {
      try {
        const [clsRes, crsRes, subRes] = await Promise.all([
          fetch("/api/classes"),
          fetch("/api/courses"),
          fetch("/api/subjects"),
        ]);
        const clsData = await clsRes.json().catch(() => ({}));
        const crsData = await crsRes.json().catch(() => ({}));
        const subData = await subRes.json().catch(() => ({}));
        setClassesList(clsData.classes || []);
        setCoursesList(crsData.courses || []);
        const rawSubs: Subject[] = subData.subjects || [];
        const hasNewCs = rawSubs.some((s) => s.id === "1def1b99-7726-55ec-8b98-17c3f3c85c6a");
        setSubjectsList(
          hasNewCs ? rawSubs.filter((s) => s.id !== "da100000-0000-0000-0000-000000000004") : rawSubs
        );
      } catch {
        // ignore
      }
    }
    loadCurriculum();
  }, []);

  const subjectOptions = useMemo(() => {
    const courseToClass = new Map<string, string>();
    for (const c of coursesList) courseToClass.set(c.id, c.class_id);
    const classMap = new Map<string, ClassItem>();
    for (const cls of classesList) classMap.set(cls.id, cls);

    return subjectsList
      .map((s) => {
        const clsId = courseToClass.get(s.course_id);
        const cls = clsId ? classMap.get(clsId) : undefined;
        return {
          ...s,
          className: cls?.name || "",
          numericOrder: cls?.numeric_order || 99,
        };
      })
      .sort((a, b) => a.numericOrder - b.numericOrder || a.name.localeCompare(b.name));
  }, [classesList, coursesList, subjectsList]);

  const selectedSubjectLabels = useMemo(() => {
    const map = new Map(subjectOptions.map((s) => [s.id, s.className ? `${s.className} — ${s.name}` : s.name]));
    return selectedSubjectIds.map((id) => map.get(id) || id);
  }, [selectedSubjectIds, subjectOptions]);

  const computedAmountNum =
    selectedPlan === "trial"
      ? 0
      : selectedPlan === "monthly"
      ? 1000
      : Math.max(1, selectedSubjectIds.length) * 500;

  const amount = customAmount ?? String(computedAmountNum);

  const toggleSubjectId = (id: string) => {
    setError(null);
    setSelectedSubjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Step 1: Submit Registration
  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (monetizationMode !== "ads" && selectedPlan === "per_subject" && selectedSubjectIds.length === 0) {
      setError("Please select at least 1 subject for the Per Subject Unlimited plan (Rs. 500/subject).");
      return;
    }

    setLoading(true);

    try {
      const isTrial = monetizationMode === "ads" || selectedPlan === "trial";
      const res = await fetch("/api/auth/client/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: emailOrPhone.trim(),
          academyName: academyName.trim() || "My School / Academy",
          password,
          mode: isTrial ? "trial" : "paid",
          planId: isTrial ? "free" : selectedPlan,
          requestedSubjectIds: selectedPlan === "per_subject" ? selectedSubjectIds : [],
          acquisition: getStoredAttribution() || captureAttributionFromWindow(),
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Failed to create account. Please try again.");
        return;
      }

      invalidateClientMeCache();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("pw-auth-changed"));
      }

      // Free Demo Trial: hard-navigate with fresh session cookie straight into Question Bank
      if (isTrial || data.isTrial) {
        window.location.href = "/select-questions?welcome=trial";
        return;
      }

      // Pre-fill sender details for step 2
      setSenderName(fullName.trim());
      if (/^03\d{9}$/.test(emailOrPhone.trim().replace(/[- ]/g, ""))) {
        setSenderPhone(emailOrPhone.trim());
      }
      setCustomAmount(String(computedAmountNum));

      // Advance to step 2: HBL QR & WhatsApp Payment
      setStep("payment");
    } catch {
      setError("Network or server connection issue. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Step 2: Submit Payment Details
  async function handlePaymentSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/client/payment-submission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionRef: transactionRef.trim(),
          senderPhone: senderPhone.trim(),
          senderName: senderName.trim(),
          amount: amount.trim(),
          planRequested: selectedPlan,
          requestedSubjectIds: selectedPlan === "per_subject" ? selectedSubjectIds : [],
          requestedSubjectLabels: selectedPlan === "per_subject" ? selectedSubjectLabels : [],
          notes:
            selectedPlan === "per_subject"
              ? `Registration Per Subject Unlimited (${selectedSubjectLabels.join(", ")}) via WhatsApp ${OFFICIAL_WHATSAPP}`
              : `Registration All Papers Monthly via WhatsApp ${OFFICIAL_WHATSAPP}`,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Failed to submit payment details.");
        return;
      }

      // Redirect to verification pending holding page
      router.push("/verification-pending");
      router.refresh();
    } catch {
      setError("Network issue while submitting payment proof. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip bg-gradient-to-br from-slate-100 via-emerald-50/40 to-cyan-50/50 flex flex-col justify-center py-6 sm:py-10 px-3.5 sm:px-6 lg:px-8 selection:bg-emerald-500 selection:text-white">
      {/* Ambient iOS Liquid Refraction Orbs */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[320px] sm:w-[620px] h-[240px] sm:h-[360px] rounded-full bg-gradient-to-tr from-emerald-400/25 via-teal-300/25 to-cyan-400/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-10 left-1/5 w-56 sm:w-80 h-56 sm:h-80 rounded-full bg-emerald-300/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/3 right-1/5 w-48 sm:w-72 h-48 sm:h-72 rounded-full bg-cyan-300/20 blur-3xl"
        aria-hidden="true"
      />

      {/* Top Floating Liquid Glass Navbar Pill */}
      <div className="relative z-10 w-full max-w-md mx-auto mb-4 sm:mb-5 flex justify-center">
        <div className="grid grid-cols-2 sm:inline-flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl w-full max-w-[320px] sm:w-auto sm:max-w-none bg-white/45 backdrop-blur-2xl saturate-200 border border-white/85 shadow-[0_12px_30px_-8px_rgba(15,23,42,0.12),0_3px_0_0_rgba(203,213,225,0.6),inset_0_2px_1px_rgba(255,255,255,0.95)]">
          <Link
            href="/login"
            className="relative overflow-hidden px-3 sm:px-4 py-2 sm:py-1.5 rounded-xl text-slate-700 hover:text-slate-950 hover:bg-white/60 font-bold text-xs transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Sign In</span>
          </Link>
          <Link
            href="/register"
            className="relative overflow-hidden px-3 sm:px-4 py-2 sm:py-1.5 rounded-xl bg-gradient-to-b from-emerald-400/95 via-emerald-500/95 to-teal-600/95 border border-emerald-300/90 text-white font-extrabold text-xs shadow-[0_3px_0_0_#065f46,0_6px_14px_-2px_rgba(16,185,129,0.35),inset_0_2px_1px_rgba(255,255,255,0.75)] flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <span
              className="pointer-events-none absolute inset-x-1 top-0.5 h-2 rounded-t-full bg-gradient-to-b from-white/55 to-transparent"
              aria-hidden="true"
            />
            <Sparkles className="w-3.5 h-3.5 text-white relative z-10 shrink-0" />
            <span className="relative z-10">Register</span>
          </Link>
        </div>
      </div>

      {/* Brand Header */}
      <div className="relative z-10 w-full max-w-lg mx-auto text-center space-y-2">
        <div className="flex justify-center">
          <BrandLogo size="md" subtitle="Pakistan's #1 Exam Paper Generator" className="sm:hidden" />
          <BrandLogo size="lg" subtitle="Pakistan's #1 Exam Paper Generator" className="hidden sm:inline-flex" />
        </div>

        {/* Multi-step Progress Indicator in Liquid Glass Capsule */}
        <div className="pt-2 sm:pt-3 flex items-center justify-center">
          {selectedPlan === "trial" || isAdsFreeMode ? (
            <div className="inline-flex flex-wrap items-center justify-center gap-x-2 sm:gap-x-2.5 gap-y-1.5 px-3 sm:px-4 py-2 rounded-2xl bg-white/45 backdrop-blur-xl border border-white/80 shadow-[inset_0_2px_4px_rgba(15,23,42,0.06),0_1px_0_rgba(255,255,255,0.9)] max-w-full">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-black bg-gradient-to-b from-emerald-400 to-teal-600 text-white shadow-[0_2px_0_0_#065f46,inset_0_1px_1px_rgba(255,255,255,0.7)]">
                  1
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-slate-900">
                  Free Account
                </span>
              </div>

              <div className="w-3 sm:w-6 h-0.5 bg-emerald-300/80 rounded-full shrink-0" />

              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 rounded-full bg-white/80 border border-emerald-200 text-emerald-700 flex items-center justify-center text-[11px] sm:text-xs font-black">
                  2
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-emerald-800">
                  {isAdsFreeMode ? "Unlimited Free Papers" : "1 Free Sample Paper"}
                </span>
              </div>
            </div>
          ) : (
            <div className="inline-flex flex-wrap items-center justify-center gap-x-2 sm:gap-x-2.5 gap-y-1.5 px-3 sm:px-4 py-2 rounded-2xl bg-white/45 backdrop-blur-xl border border-white/80 shadow-[inset_0_2px_4px_rgba(15,23,42,0.06),0_1px_0_rgba(255,255,255,0.9)] max-w-full">
              <div className="flex items-center gap-1.5">
                <div
                  className={`w-5 h-5 sm:w-6 sm:h-6 shrink-0 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-black transition-all ${
                    step === "register"
                      ? "bg-gradient-to-b from-emerald-400 to-teal-600 text-white shadow-[0_2px_0_0_#065f46,inset_0_1px_1px_rgba(255,255,255,0.7)]"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  1
                </div>
                <span className={`text-[11px] sm:text-xs font-bold ${step === "register" ? "text-slate-900" : "text-slate-500"}`}>
                  Profile
                </span>
              </div>

              <div className="w-3 sm:w-6 h-0.5 bg-slate-300/80 rounded-full shrink-0" />

              <div className="flex items-center gap-1.5">
                <div
                  className={`w-5 h-5 sm:w-6 sm:h-6 shrink-0 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-black transition-all ${
                    step === "payment"
                      ? "bg-gradient-to-b from-emerald-400 to-teal-600 text-white shadow-[0_2px_0_0_#065f46,inset_0_1px_1px_rgba(255,255,255,0.7)] ring-2 ring-emerald-500/30"
                      : "bg-white/80 text-slate-500 border border-slate-200"
                  }`}
                >
                  2
                </div>
                <span className={`text-[11px] sm:text-xs font-bold ${step === "payment" ? "text-slate-900" : "text-slate-400"}`}>
                  Payment
                </span>
              </div>

              <div className="w-3 sm:w-6 h-0.5 bg-slate-200/80 rounded-full shrink-0" />

              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 rounded-full bg-white/80 border border-slate-200 text-slate-400 flex items-center justify-center text-[11px] sm:text-xs font-black">
                  3
                </div>
                <span className="text-[11px] sm:text-xs font-medium text-slate-400">
                  Approval
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div
        className={`relative z-10 mt-5 sm:mt-6 w-full mx-auto transition-all ${
          step === "payment" ? "max-w-lg" : "max-w-md"
        }`}
      >
        <div className="relative overflow-hidden bg-gradient-to-b from-white/75 via-white/55 to-white/70 dark:bg-none dark:bg-[#0a0a0a] backdrop-blur-3xl saturate-200 p-5 sm:p-8 rounded-3xl border border-white/90 dark:border-white/15 shadow-[0_28px_70px_-15px_rgba(15,23,42,0.22),0_6px_0_0_rgba(203,213,225,0.65),inset_0_2px_2px_0_rgba(255,255,255,1),inset_0_-2px_6px_0_rgba(16,185,129,0.08)] dark:shadow-none space-y-5 sm:space-y-6">
          {/* Top Liquid Glass Specular Highlights */}
          <div
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/65 to-transparent"
            aria-hidden="true"
          />

          {error && (
            <div className="relative p-3.5 rounded-2xl bg-rose-500/10 backdrop-blur-md border border-rose-300/80 text-rose-800 text-xs font-semibold flex items-start gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
              <span className="text-rose-500 font-bold shrink-0">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: REGISTRATION FORM */}
          {step === "register" && (
            <>
              <div className="relative">
                <h2 className="text-xl font-black text-slate-900 tracking-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                  {isAdsFreeMode
                    ? "Create Your Free Educator Account"
                    : selectedPlan === "trial"
                    ? "Start Your Free Demo Trial"
                    : "Educator Registration"}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5 font-medium">
                  {isAdsFreeMode
                    ? "100% Free Unlimited Access — All classes, subjects, PDF print, and Word (.docx) export unlocked."
                    : selectedPlan === "trial"
                    ? "Create 1 free sample paper across any class & subject with your own school header — no payment required now."
                    : `Register your account, then get payment details & instant activation via WhatsApp (${OFFICIAL_WHATSAPP}).`}
                </p>
              </div>

              {/* Liquid Glass Plan Picker */}
              {isAdsFreeMode ? (
                <div className="relative p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-200 shadow-2xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-black text-xs text-emerald-950">
                      <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>100% Free Unlimited Paper Maker</span>
                    </span>
                    <span className="bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase whitespace-nowrap">
                      Rs. 0 • Unlocked
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-emerald-800 leading-snug">
                    No subscription or payment required. Generate unlimited papers across all classes &amp; subjects with custom school branding, PDF, and Word (.docx) export.
                  </p>
                </div>
              ) : (
                <div className="relative p-3.5 rounded-2xl bg-slate-900/[0.04] backdrop-blur-xl border border-white/80 shadow-[inset_0_2px_5px_rgba(15,23,42,0.06),0_1px_0_rgba(255,255,255,0.9)] space-y-2.5">
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
                  Choose How to Start:
                </label>

                {/* Featured Free Demo Trial Option */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlan("trial");
                    setError(null);
                  }}
                  className={`relative w-full overflow-hidden p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                    selectedPlan === "trial"
                      ? "border-emerald-500 bg-gradient-to-r from-emerald-50/95 via-white to-teal-50/90 dark:bg-none dark:bg-emerald-950/40 ring-2 ring-emerald-500/25 shadow-[0_4px_0_0_#34d399,0_8px_16px_-4px_rgba(16,185,129,0.22),inset_0_1px_0_#ffffff] dark:shadow-none -translate-y-0.5"
                      : "border-white/80 bg-white/55 text-slate-600 hover:bg-white/85 shadow-[0_2px_0_0_#cbd5e1]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="flex items-center gap-1.5 font-black text-xs text-slate-900">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Free Demo Trial (1 Free Paper)</span>
                    </span>
                    <span className="bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase whitespace-nowrap">
                      Rs. 0 • Instant
                    </span>
                  </div>
                  <span className="block text-[11px] font-semibold text-slate-600 mt-1 leading-snug">
                    All classes &amp; subjects unlocked on trial with your own school header. Upgrade anytime.
                  </span>
                </button>

                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider pt-0.5">
                  <span className="h-px flex-1 bg-slate-200/80" />
                  <span className="whitespace-nowrap">Or Buy Unlimited Now</span>
                  <span className="h-px flex-1 bg-slate-200/80" />
                </div>

                <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlan("per_subject");
                      setError(null);
                    }}
                    className={`relative overflow-hidden p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                      selectedPlan === "per_subject"
                        ? "border-indigo-400 bg-gradient-to-b from-white/95 to-indigo-50/80 dark:bg-none dark:bg-indigo-950/40 ring-2 ring-indigo-500/20 shadow-[0_4px_0_0_#a5b4fc,0_8px_16px_-4px_rgba(79,70,229,0.2),inset_0_1px_0_#ffffff] dark:shadow-none -translate-y-0.5"
                        : "border-white/80 bg-white/50 text-slate-600 hover:bg-white/80 shadow-[0_2px_0_0_#cbd5e1]"
                    }`}
                  >
                    <span className="flex items-center gap-1 font-black text-xs text-slate-900 relative z-10">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>Per Subject</span>
                    </span>
                    <span className="block text-[11px] font-extrabold text-indigo-700 mt-0.5 relative z-10">
                      Rs. 500 / subject
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlan("monthly");
                      setError(null);
                    }}
                    className={`relative p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                      selectedPlan === "monthly"
                        ? "border-emerald-400 bg-gradient-to-b from-white/95 to-emerald-50/80 dark:bg-none dark:bg-emerald-950/40 ring-2 ring-emerald-500/20 shadow-[0_4px_0_0_#6ee7b7,0_8px_16px_-4px_rgba(16,185,129,0.2),inset_0_1px_0_#ffffff] dark:shadow-none -translate-y-0.5"
                        : "border-white/80 bg-white/50 text-slate-600 hover:bg-white/80 shadow-[0_2px_0_0_#cbd5e1]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1 font-black text-xs text-slate-900">
                        <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>All Papers</span>
                      </span>
                      <span className="bg-gradient-to-b from-emerald-500 to-teal-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase whitespace-nowrap">
                        All Subjects
                      </span>
                    </div>
                    <span className="block text-[11px] font-extrabold text-emerald-700 mt-0.5">
                      Rs. 1,000 / month
                    </span>
                  </button>
                </div>

                {selectedPlan === "per_subject" && subjectOptions.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/70 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                      <span>Choose Subject(s):</span>
                      <span className="text-indigo-700 font-black">
                        {selectedSubjectIds.length} Selected &bull; Rs. {computedAmountNum.toLocaleString("en-US")}
                      </span>
                    </div>
                    <div className="max-h-36 overflow-y-auto flex flex-wrap gap-1.5 pr-1">
                      {subjectOptions.map((sub) => {
                        const checked = selectedSubjectIds.includes(sub.id);
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => toggleSubjectId(sub.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all inline-flex items-center gap-1 cursor-pointer ${
                              checked
                                ? "bg-indigo-600 text-white border-indigo-600 shadow-2xs"
                                : "bg-white hover:bg-indigo-50 text-slate-700 border-slate-200"
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[3]" />}
                            <span>
                              {sub.className ? `${sub.className.replace(/^Class\s+/i, "")}: ` : ""}
                              {sub.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
              )}

              <form onSubmit={handleRegister} className="relative space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5 drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                    Your Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="e.g. Sir Tariq Mehmood"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-3 sm:py-2.5 bg-white/60 focus:bg-white/90 backdrop-blur-xl border border-white/90 focus:border-emerald-400 rounded-2xl outline-none shadow-[inset_0_2px_5px_rgba(15,23,42,0.08),0_1px_0_rgba(255,255,255,0.95)] focus:ring-4 focus:ring-emerald-500/15 text-slate-900 font-semibold placeholder:text-slate-400 text-base sm:text-sm transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5 drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                    Mobile / WhatsApp or Email <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                    <input
                      type="text"
                      required
                      autoComplete="username"
                      placeholder="0300-1234567 or teacher@school.com"
                      value={emailOrPhone}
                      onChange={(e) => setEmailOrPhone(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-3 sm:py-2.5 bg-white/60 focus:bg-white/90 backdrop-blur-xl border border-white/90 focus:border-emerald-400 rounded-2xl outline-none shadow-[inset_0_2px_5px_rgba(15,23,42,0.08),0_1px_0_rgba(255,255,255,0.95)] focus:ring-4 focus:ring-emerald-500/15 text-slate-900 font-semibold placeholder:text-slate-400 text-base sm:text-sm transition-all"
                    />
                  </div>
                  <span className="text-[11px] sm:text-[10px] text-slate-500 font-medium mt-1 block">
                    Used for login and application verification notifications.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5 flex items-center justify-between drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                    <span>School or Academy Name</span>
                    <span className="text-[10px] text-slate-500 font-normal">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                    <input
                      type="text"
                      autoComplete="organization"
                      placeholder="e.g. Apex Science Academy Lahore"
                      value={academyName}
                      onChange={(e) => setAcademyName(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-3 sm:py-2.5 bg-white/60 focus:bg-white/90 backdrop-blur-xl border border-white/90 focus:border-emerald-400 rounded-2xl outline-none shadow-[inset_0_2px_5px_rgba(15,23,42,0.08),0_1px_0_rgba(255,255,255,0.95)] focus:ring-4 focus:ring-emerald-500/15 text-slate-900 font-semibold placeholder:text-slate-400 text-base sm:text-sm transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5 drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                    Create Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      placeholder="Create a password (min 6 characters)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-11 py-3 sm:py-2.5 bg-white/60 focus:bg-white/90 backdrop-blur-xl border border-white/90 focus:border-emerald-400 rounded-2xl outline-none shadow-[inset_0_2px_5px_rgba(15,23,42,0.08),0_1px_0_rgba(255,255,255,0.95)] focus:ring-4 focus:ring-emerald-500/15 text-slate-900 font-semibold placeholder:text-slate-400 text-base sm:text-sm transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 p-1.5 rounded-lg hover:bg-white/60 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    className="relative overflow-hidden w-full py-3.5 px-4 bg-gradient-to-b from-emerald-400/95 via-emerald-500/95 to-teal-600/95 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-sm rounded-2xl border border-emerald-300/90 shadow-[0_5px_0_0_#065f46,0_14px_28px_-6px_rgba(16,185,129,0.5),inset_0_2px_2px_rgba(255,255,255,0.75),inset_0_-2px_4px_rgba(6,95,70,0.4)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_1px_0_0_#065f46,inset_0_2px_4px_rgba(0,0,0,0.2)] transition-all duration-150 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    <span
                      className="pointer-events-none absolute inset-x-2 top-0.5 h-3.5 rounded-t-full bg-gradient-to-b from-white/55 to-transparent"
                      aria-hidden="true"
                    />
                    <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(6,95,70,0.6)]">
                      {loading
                        ? "Processing..."
                        : isAdsFreeMode
                        ? "Create Free Account & Start Making Papers"
                        : selectedPlan === "trial"
                        ? "Start Free Demo & Create Paper"
                        : "Continue to QR Payment"}
                    </span>
                    {!loading && <ArrowRight className="w-4 h-4 relative z-10" />}
                  </button>
                </div>
              </form>
            </>
          )}

          {/* STEP 2: WHATSAPP PAYMENT & VERIFICATION */}
          {step === "payment" && (
            <div className="relative space-y-5 text-xs animate-in fade-in duration-300">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-[inset_0_1px_0_#ffffff] uppercase tracking-wider">
                    <MessageCircle className="w-3 h-3 text-emerald-600" />
                    Step 2: WhatsApp Payment &amp; Activation
                  </span>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight mt-1.5">
                    Get Payment Details via WhatsApp
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5 font-medium leading-relaxed">
                    All payment account information is shared directly on our official WhatsApp{" "}
                    <strong className="font-mono text-emerald-700">{OFFICIAL_WHATSAPP}</strong>. Message us to get payment details &amp; send your screenshot for instant activation.
                  </p>
                </div>
              </div>

              {/* Official WhatsApp Payment Desk Card */}
              <PaymentQr
                amount={amount}
                planLabel={
                  selectedPlan === "per_subject"
                    ? selectedSubjectLabels.length > 0
                      ? `Per Subject Unlimited (${selectedSubjectLabels.join(", ")})`
                      : "Per Subject Unlimited"
                    : "All Papers Monthly"
                }
              />

              {/* Quick 3-step instructions */}
              <div className="p-4 bg-white/75 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-xs space-y-2 text-[11px] text-slate-700">
                <p className="font-black text-slate-900 flex items-center gap-1.5 text-xs">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  How to Pay &amp; Activate in 3 Easy Steps:
                </p>
                <ol className="list-decimal list-inside space-y-1 text-slate-600 font-medium">
                  <li>
                    Message our official WhatsApp{" "}
                    <strong className="font-mono text-emerald-700">{OFFICIAL_WHATSAPP}</strong> to receive payment details for{" "}
                    <strong>Rs. {amount}</strong>.
                  </li>
                  <li>
                    Send your payment screenshot on WhatsApp{" "}
                    <strong className="font-mono text-emerald-700">{OFFICIAL_WHATSAPP}</strong>.
                  </li>
                  <li>
                    Click <strong>Submit Payment for Verification</strong> below (TID is optional) for instant activation.
                  </li>
                </ol>
              </div>

              {/* Payment Proof Form */}
              <form onSubmit={handlePaymentSubmit} className="space-y-3.5 pt-1">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    Transaction ID / Reference Number (TID){" "}
                    <span className="text-slate-400 font-medium">(optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Optional — e.g. 240819283712 or skip & send screenshot on WhatsApp"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white/80 focus:bg-white backdrop-blur-xl border border-slate-200/90 focus:border-emerald-400 rounded-2xl outline-none shadow-[inset_0_2px_5px_rgba(15,23,42,0.06)] focus:ring-4 focus:ring-emerald-500/15 font-mono text-xs font-semibold text-slate-900 placeholder:text-slate-400 transition-all"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    You can leave this blank and send your receipt screenshot on WhatsApp ({OFFICIAL_WHATSAPP}).
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">
                      Sender Mobile Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 0300-1234567"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      className="w-full px-3.5 py-3 sm:py-2.5 bg-white/80 focus:bg-white backdrop-blur-xl border border-slate-200/90 focus:border-emerald-400 rounded-xl outline-none shadow-[inset_0_2px_4px_rgba(15,23,42,0.06)] text-base sm:text-sm font-semibold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">
                      Sender Account Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Tariq Mehmood"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="w-full px-3.5 py-3 sm:py-2.5 bg-white/80 focus:bg-white backdrop-blur-xl border border-slate-200/90 focus:border-emerald-400 rounded-xl outline-none shadow-[inset_0_2px_4px_rgba(15,23,42,0.06)] text-base sm:text-sm font-semibold text-slate-900"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="relative overflow-hidden w-full py-3.5 px-4 bg-gradient-to-b from-emerald-400/95 via-emerald-500/95 to-teal-600/95 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-sm rounded-2xl border border-emerald-300/90 shadow-[0_5px_0_0_#065f46,0_14px_28px_-6px_rgba(16,185,129,0.5),inset_0_2px_2px_rgba(255,255,255,0.75)] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-150 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <span
                    className="pointer-events-none absolute inset-x-2 top-0.5 h-3.5 rounded-t-full bg-gradient-to-b from-white/55 to-transparent"
                    aria-hidden="true"
                  />
                  <span className="relative z-10">
                    {loading ? "Submitting Application..." : "Submit Payment for Verification 🚀"}
                  </span>
                  {!loading && <ArrowRight className="w-4 h-4 relative z-10" />}
                </button>

                <a
                  href={`https://wa.me/${OFFICIAL_WHATSAPP_INTL}?text=${encodeURIComponent(
                    `Assalam-o-Alaikum, I registered on PaperWala (${fullName || "Educator"}, ${emailOrPhone || ""}) for Rs. ${amount}. Please share payment details so I can send my payment screenshot for verification.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  <span>Message on WhatsApp ({OFFICIAL_WHATSAPP})</span>
                </a>

                <p className="text-[11px] text-center text-slate-600">
                  Need help buying or verifying? Message our official WhatsApp{" "}
                  <strong className="font-mono text-slate-900">{OFFICIAL_WHATSAPP}</strong>.
                </p>
              </form>
            </div>
          )}

          {/* Value Props & Footer */}
          <div className="relative pt-3 border-t border-white/60 grid grid-cols-1 min-[400px]:grid-cols-2 gap-2 text-[11px] text-slate-700 font-semibold">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Official BISE Curriculum</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Verified Admin Activation</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>WhatsApp: {OFFICIAL_WHATSAPP}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>All 9 Punjab Boards</span>
            </div>
          </div>

          <div className="relative text-center pt-2 space-y-2.5">
            <p className="text-xs text-slate-700 font-medium">
              Already have an approved account?
            </p>
            <Link
              href="/login"
              className="relative overflow-hidden w-full py-2.5 px-4 rounded-2xl bg-gradient-to-b from-white/85 via-white/65 to-slate-100/70 hover:from-white/95 hover:to-white/85 dark:bg-none dark:bg-white/[0.06] dark:hover:bg-white/10 backdrop-blur-xl border border-white/90 dark:border-white/15 text-slate-900 font-extrabold text-xs shadow-[0_4px_0_0_rgba(203,213,225,0.85),0_8px_18px_-4px_rgba(15,23,42,0.12),inset_0_2px_1px_#ffffff] dark:shadow-none hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-150 inline-flex items-center justify-center gap-1.5"
            >
              <span
                className="pointer-events-none absolute inset-x-2 top-0.5 h-3 rounded-t-full bg-gradient-to-b from-white/80 to-transparent"
                aria-hidden="true"
              />
              <Lock className="w-3.5 h-3.5 text-emerald-600 relative z-10" />
              <span className="relative z-10">Sign In to Existing Account</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

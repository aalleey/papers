"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Coins,
  Crown,
  Loader2,
  Megaphone,
  ShieldCheck,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import type { MonetizationMode } from "@/lib/monetization";
import { broadcastMonetizationMode } from "@/lib/monetization-client";

interface MonetizationState {
  mode: MonetizationMode;
  updatedAt: string | null;
  updatedBy: string | null;
}

interface ModeCardConfig {
  id: MonetizationMode;
  title: string;
  badge: string;
  subtitle: string;
  highlights: string[];
  accentBorder: string;
  accentBg: string;
  badgeClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MODE_CARDS: ModeCardConfig[] = [
  {
    id: "ads",
    title: "Google Ad Model",
    badge: "100% Free + Ads",
    subtitle:
      "Every visitor can select questions, generate Board Blueprints, print PDFs, and export Word (.docx) for free with Google AdSense.",
    highlights: [
      "No login or subscription required to make or print papers",
      "PaperWala watermark shown on free/guest papers",
      "Google AdSense banners & Auto Ads shown to all visitors",
      "Zero billing overhead — maximum viral & SEO growth",
    ],
    accentBorder: "border-emerald-500 ring-4 ring-emerald-500/15",
    accentBg: "bg-emerald-50/40 dark:bg-emerald-500/10",
    badgeClass: "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30",
    icon: Megaphone,
  },
  {
    id: "hybrid",
    title: "Hybrid Model",
    badge: "Free + Optional Ad-Free",
    subtitle:
      "Paper making is 100% free with Google AdSense for everyone, while schools can optionally pay on /pricing to remove all ads.",
    highlights: [
      "Guests & free users get full paper making, PDF & Word export",
      "PaperWala watermark shown on free/guest papers (removed for paid plans)",
      "Google AdSense shown to free users & guests",
      "Active paid subscribers get a 100% Ad-Free workspace",
    ],
    accentBorder: "border-indigo-500 ring-4 ring-indigo-500/15",
    accentBg: "bg-indigo-50/40 dark:bg-indigo-500/10",
    badgeClass: "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30",
    icon: Sparkles,
  },
  {
    id: "subscription",
    title: "Paid Subscription Model",
    badge: "Strict Paywall (No Ads)",
    subtitle:
      "Requires login & active Rs. 500/subject or Rs. 1,000/month plan. Enforces demo trial credits without forced watermark; disables AdSense.",
    highlights: [
      "Login + active subscription required for Paper Studio & APIs",
      "No forced PaperWala watermark on papers in subscription mode",
      "Google AdSense slots disabled across the site",
      "Full control via Educators CRM & Payment Verification",
    ],
    accentBorder: "border-amber-500 ring-4 ring-amber-500/15",
    accentBg: "bg-amber-50/40 dark:bg-amber-500/10",
    badgeClass: "bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30",
    icon: Crown,
  },
];

export default function AdminSettingsPage() {
  const [state, setState] = useState<MonetizationState | null>(null);
  const [selectedMode, setSelectedMode] = useState<MonetizationMode>("hybrid");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/admin/settings", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to load admin settings.");
        }
        if (active && data.monetization) {
          setState(data.monetization);
          setSelectedMode(data.monetization.mode);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load settings.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function handleSaveMode(targetMode: MonetizationMode) {
    setSaving(true);
    setError(null);
    setToast(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: targetMode }),
      });
      const data = await res.json();
      if (!res.ok || !data.monetization) {
        throw new Error(data.error || "Failed to update monetization model.");
      }
      setState(data.monetization);
      setSelectedMode(data.monetization.mode);
      broadcastMonetizationMode(data.monetization.mode);
      setToast(`Switched live monetization model to "${data.monetization.mode.toUpperCase()}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save setting.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-slate-900 dark:bg-white/10 dark:border dark:border-white/15 text-white mb-2">
            <Coins className="w-3.5 h-3.5 text-emerald-400" />
            <span>Live Business Model Control</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Ad Model vs. Paid Subscription Model
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Switch PaperWala between Google AdSense, Hybrid, or Paid Subscription at runtime without redeploying.
          </p>
        </div>

        {state && (
          <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3 text-xs space-y-1 shadow-2xs shrink-0">
            <div className="flex items-center gap-2 font-black text-slate-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Active Mode: {state.mode.toUpperCase()}</span>
            </div>
            <div className="text-[11px] text-slate-500">
              {state.updatedAt
                ? `Updated ${new Date(state.updatedAt).toLocaleString()}${
                    state.updatedBy ? ` by ${state.updatedBy}` : ""
                  }`
                : "Using default configuration"}
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm font-bold text-rose-900 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-12 flex items-center justify-center gap-3 text-sm font-bold text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
          <span>Loading live monetization settings...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {MODE_CARDS.map((card) => {
            const Icon = card.icon;
            const isSelected = selectedMode === card.id;
            const isLive = state?.mode === card.id;

            return (
              <div
                key={card.id}
                onClick={() => setSelectedMode(card.id)}
                className={`rounded-3xl border-2 p-5 flex flex-col justify-between transition-all cursor-pointer bg-white ${
                  isSelected
                    ? `${card.accentBorder} ${card.accentBg} shadow-lg`
                    : "border-slate-200 hover:border-slate-300 shadow-xs"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="p-2.5 rounded-2xl bg-slate-900 dark:bg-white/10 text-white">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${card.badgeClass}`}
                      >
                        {card.badge}
                      </span>
                      {isLive && (
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">
                          ● Currently Live
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h2 className="text-lg font-black text-slate-900">{card.title}</h2>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {card.subtitle}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-3 border-t border-slate-200/70">
                    {card.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs text-slate-700 font-medium"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 mt-5 border-t border-slate-200/70">
                  <button
                    type="button"
                    disabled={saving || isLive}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSaveMode(card.id);
                    }}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
                      isLive
                        ? "bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-400 cursor-default"
                        : "bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white shadow-sm cursor-pointer active:scale-95"
                    }`}
                  >
                    {saving && selectedMode === card.id ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Applying...</span>
                      </>
                    ) : isLive ? (
                      <span>Active Live Model</span>
                    ) : (
                      <span>Switch to {card.title}</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

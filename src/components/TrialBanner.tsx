"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Clock,
  Crown,
  MessageCircle,
  AlertTriangle,
} from "lucide-react";
import {
  ClientUser,
  isTrialExpired,
  isTrialSubscriber,
} from "@/lib/types";
import { OFFICIAL_WHATSAPP, OFFICIAL_WHATSAPP_INTL } from "@/components/PaymentQr";

interface TrialBannerProps {
  client: ClientUser | null;
  onUpgradeClick?: () => void;
  contextSubject?: string;
  compact?: boolean;
}

export function TrialBanner({
  client,
  onUpgradeClick,
  contextSubject,
  compact = false,
}: TrialBannerProps) {
  const showBanner =
    Boolean(client) &&
    client?.subscription?.status === "trial";

  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    if (!showBanner) return;
    const tick = () => setNowMs(Date.now());
    const initTimer = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 60000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, [showBanner]);

  const timeRemainingLabel = (() => {
    const exp = client?.subscription?.expiresAt;
    if (!exp || nowMs === null) return null;
    const diffMs = Date.parse(exp) - nowMs;
    if (Number.isNaN(diffMs) || diffMs <= 0) return "Expired";
    const totalMins = Math.floor(diffMs / 60000);
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    if (hrs > 0) return `${hrs}h ${mins}m left`;
    return `${mins}m left`;
  })();

  if (!showBanner || !client) return null;

  const activeTrial = isTrialSubscriber(client);
  const expired = isTrialExpired(client);
  const creditsLeft = Math.max(0, client.subscription.paperCredits ?? 0);

  const waText = encodeURIComponent(
    `Assalam-o-Alaikum, I am trying PaperWala Free Demo (${client.fullName}${
      client.academyName ? `, ${client.academyName}` : ""
    }${contextSubject ? ` - ${contextSubject}` : ""}). I want to remove the demo watermark and activate a paid plan (Rs. 500/subject or Rs. 1,000/month).`
  );
  const waHref = `https://wa.me/${OFFICIAL_WHATSAPP_INTL}?text=${waText}`;

  return (
    <div
      className={`print:hidden w-full border-b ${
        expired
          ? "bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 border-amber-200 text-amber-950"
          : "bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 border-emerald-500/30 text-white"
      }`}
    >
      <div
        className={`max-w-7xl mx-auto px-3 sm:px-6 ${
          compact ? "py-2" : "py-2.5"
        } flex flex-wrap items-center justify-between gap-2.5 text-xs`}
      >
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider ${
              expired
                ? "bg-rose-600 text-white"
                : "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
            }`}
          >
            {expired ? (
              <>
                <AlertTriangle className="w-3 h-3" />
                <span>Demo Limit Reached</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3 h-3" />
                <span>
                  Free Demo: {creditsLeft} Free {creditsLeft === 1 ? "Paper" : "Papers"} Left
                </span>
              </>
            )}
          </span>

          {activeTrial && timeRemainingLabel && timeRemainingLabel !== "Expired" && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-200/90">
              <Clock className="w-3 h-3" />
              <span>{timeRemainingLabel}</span>
            </span>
          )}

          <span
            className={`text-[11px] font-medium ${
              expired ? "text-amber-900" : "text-slate-200"
            }`}
          >
            {expired
              ? "Your free demo paper is used. Upgrade to remove watermark & unlock Word (.docx), Answer Keys & Unlimited Papers."
              : "All classes & subjects unlocked on trial (watermarked demo). Upgrade to remove watermark & unlock Word (.docx) + Answer Keys — Rs. 500/subject or Rs. 1,000/mo."}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onUpgradeClick ? (
            <button
              type="button"
              onClick={onUpgradeClick}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Unlock Unlimited</span>
            </button>
          ) : (
            <Link
              href="/pricing"
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] inline-flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Unlock Unlimited</span>
            </Link>
          )}

          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className={`px-3 py-1.5 rounded-xl font-extrabold text-[11px] inline-flex items-center gap-1.5 transition-colors ${
              expired
                ? "bg-slate-900 hover:bg-slate-800 text-white"
                : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>WhatsApp ({OFFICIAL_WHATSAPP})</span>
          </a>
        </div>
      </div>
    </div>
  );
}

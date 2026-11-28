"use client";

import React, { useState } from "react";
import { Copy, Check, ShieldCheck, MessageCircle, Sparkles } from "lucide-react";

export const OFFICIAL_WHATSAPP = "03473576122";
export const OFFICIAL_WHATSAPP_INTL = "923473576122";

/** Official WhatsApp Payment & Activation Card (all payment details provided via WhatsApp) */
export function PaymentQr({
  amount = "1,000",
  planLabel,
}: {
  amount?: string;
  planLabel?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(OFFICIAL_WHATSAPP);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const waMessage = `Assalam-o-Alaikum, I want to buy the PaperWala${
    planLabel ? ` ${planLabel}` : ""
  } subscription (Rs. ${amount}). Please share payment account details so I can complete payment and send the screenshot.`;

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900 text-white p-5 sm:p-6 border border-emerald-400/30 shadow-[0_24px_60px_-15px_rgba(6,95,70,0.45),inset_0_1px_1px_rgba(255,255,255,0.25)] space-y-5">
      {/* Ambient Glow Orbs */}
      <div
        className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-emerald-400/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-teal-400/15 blur-3xl"
        aria-hidden="true"
      />

      {/* Top Header Strip */}
      <div className="relative flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 flex items-center justify-center shadow-md shadow-emerald-500/25 shrink-0">
            <MessageCircle className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300 block">
              Official WhatsApp Payment Desk
            </span>
            <h4 className="text-sm sm:text-base font-black text-white tracking-tight">
              Get Payment Details on WhatsApp
            </h4>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-400/40 text-emerald-200 text-xs font-black">
          <span>Rs. {amount}</span>
        </span>
      </div>

      {/* Info Notice */}
      <div className="relative rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2.5">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-300">
          <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
          <span>All Payment Information Provided Through WhatsApp</span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed">
          For your security and instant activation, all bank / JazzCash / Easypaisa payment details are shared directly on our official WhatsApp number below.
        </p>
      </div>

      {/* Official WhatsApp Number + Copy + Direct Chat */}
      <div className="relative rounded-2xl bg-gradient-to-r from-emerald-500/25 via-teal-500/20 to-emerald-500/25 border border-emerald-400/40 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
              Official WhatsApp Number
            </div>
            <div className="font-mono text-xl sm:text-2xl font-black text-white tracking-wider mt-0.5">
              {OFFICIAL_WHATSAPP}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              copied
                ? "bg-emerald-500 text-slate-950 shadow-sm"
                : "bg-white/15 hover:bg-white/25 text-white border border-white/20"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <a
          href={`https://wa.me/${OFFICIAL_WHATSAPP_INTL}?text=${encodeURIComponent(waMessage)}`}
          target="_blank"
          rel="noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-b from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-emerald-950/40 transition-all"
        >
          <MessageCircle className="w-4 h-4 fill-slate-950" />
          <span>Get Payment Details on WhatsApp ({OFFICIAL_WHATSAPP})</span>
        </a>
      </div>

      {/* 3 Simple Steps */}
      <div className="relative rounded-2xl bg-white/5 border border-white/10 p-4 text-xs text-slate-200 space-y-1.5">
        <div className="font-black text-white text-[11px] uppercase tracking-wider mb-1">
          How Activation Works
        </div>
        <ol className="list-decimal list-inside space-y-1 text-[11px] text-slate-300 leading-relaxed">
          <li>Message us on WhatsApp <strong className="text-white font-mono">{OFFICIAL_WHATSAPP}</strong> to get payment details.</li>
          <li>Send your <strong className="text-emerald-300">Rs. {amount}</strong> payment screenshot directly on WhatsApp.</li>
          <li>Your PaperWala account is verified &amp; activated immediately.</li>
        </ol>
      </div>

      <div className="relative flex items-center justify-center gap-1.5 text-[11px] text-slate-300/90 text-center">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span>Fast activation &amp; full support via WhatsApp {OFFICIAL_WHATSAPP}</span>
      </div>
    </div>
  );
}

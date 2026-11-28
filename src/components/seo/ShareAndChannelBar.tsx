"use client";

import React, { useState } from "react";
import { Share2, Copy, Check, MessageCircle } from "lucide-react";

interface ShareAndChannelBarProps {
  title: string;
  url: string;
  hashtags?: string;
}

export function ShareAndChannelBar({ title, url, hashtags }: ShareAndChannelBarProps) {
  const [copied, setCopied] = useState(false);

  const shareText = hashtags ? `${title}\n${hashtags}` : title;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`;
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;

  const channelUrl =
    process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL ||
    "https://whatsapp.com/channel/0029Vb9jwUeISTkTx0Vj5Z3d";

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-700 mr-1">
          <Share2 className="w-4 h-4 text-emerald-600" />
          <span>Share:</span>
        </span>
        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
        >
          WhatsApp
        </a>
        <a
          href={facebookShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors"
        >
          Facebook
        </a>
        <a
          href={xShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
        >
          X
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? "Copied" : "Copy Link"}</span>
        </button>
      </div>

      {channelUrl ? (
        <a
          href={channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-extrabold shadow-xs transition-all"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Join our WhatsApp channel</span>
        </a>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
          <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
          <span>Set NEXT_PUBLIC_WHATSAPP_CHANNEL_URL for WhatsApp channel CTA</span>
        </span>
      )}
    </div>
  );
}

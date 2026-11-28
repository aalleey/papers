"use client";

import React from "react";
import { RefreshCw } from "lucide-react";

export function OfflineRetryButton() {
  return (
    <button
      type="button"
      onClick={() => {
        if (typeof window !== "undefined") {
          window.location.reload();
        }
      }}
      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-b from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm shadow-[0_4px_0_0_#065f46,0_10px_20px_-4px_rgba(16,185,129,0.4)] active:translate-y-0.5 transition-all cursor-pointer"
    >
      <RefreshCw className="w-4 h-4" />
      <span>Try Again</span>
    </button>
  );
}

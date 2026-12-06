"use client";

import React from "react";
import { AlertTriangle, Loader2, RefreshCw, Sparkles } from "lucide-react";
import type { PaperBlueprintSnapshot } from "@/lib/board-blueprints";

interface PaperBlueprintBannerProps {
  blueprint: PaperBlueprintSnapshot;
  regenerating: boolean;
  error: string | null;
  onRegenerate: () => void;
  onFlatten: () => void;
}

export function PaperBlueprintBanner({
  blueprint,
  regenerating,
  error,
  onRegenerate,
  onFlatten,
}: PaperBlueprintBannerProps) {
  return (
    <div className="no-print max-w-[900px] mx-auto px-3 sm:px-4 pt-3">
      <div className="rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-emerald-50 px-3.5 py-2.5 shadow-xs flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-600 text-white font-bold text-[11px]">
              <Sparkles className="w-3 h-3" />
              Official Blueprint
            </span>
            <span className="font-bold text-slate-900">{blueprint.blueprintName}</span>
            <span className="text-[11px] font-semibold text-slate-500">
              • Target: {blueprint.targetTotalMarks} Marks ({blueprint.timeDuration})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRegenerate}
              disabled={regenerating}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
              title="Generate a fresh randomized set of questions following the same official board blueprint"
            >
              {regenerating ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <RefreshCw className="w-3 h-3" />
              )}
              <span>Regenerate Set</span>
            </button>
            <button
              type="button"
              onClick={onFlatten}
              className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-bold transition-colors cursor-pointer"
              title="Switch back to standard single-section editing"
            >
              Flatten Layout
            </button>
          </div>
        </div>

        {blueprint.warnings && blueprint.warnings.length > 0 && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] text-amber-900 flex items-start gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              {blueprint.warnings.map((w, i) => (
                <div key={i}>{w}</div>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-[11px] text-rose-800">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { SlidersHorizontal, X } from "lucide-react";

interface CustomPatternModalProps {
  isOpen: boolean;
  onClose: () => void;
  counts: { mcqs: number; shorts: number; longs: number };
  maxCounts: { mcqs: number; shorts: number; longs: number };
  onChange: (next: { mcqs: number; shorts: number; longs: number }) => void;
  onApply: () => void;
}

export function CustomPatternModal({
  isOpen,
  onClose,
  counts,
  maxCounts,
  onChange,
  onApply,
}: CustomPatternModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150 border border-indigo-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 font-black text-base text-slate-900">
            <SlidersHorizontal className="w-5 h-5 text-indigo-600" />
            <span>Custom Question Pattern</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed font-medium">
          Specify the exact number of questions to pick for each section:
        </p>

        <div className="space-y-4 text-xs font-semibold">
          <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200">
            <label className="block text-blue-900 mb-1">Multiple Choice Questions (MCQs):</label>
            <input
              type="number"
              min="0"
              max={maxCounts.mcqs}
              value={counts.mcqs}
              onChange={(e) => onChange({ ...counts, mcqs: Number(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg text-sm font-black focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-800"
            />
          </div>

          <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
            <label className="block text-emerald-900 mb-1">Short Questions:</label>
            <input
              type="number"
              min="0"
              max={maxCounts.shorts}
              value={counts.shorts}
              onChange={(e) => onChange({ ...counts, shorts: Number(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg text-sm font-black focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-slate-800"
            />
          </div>

          <div className="p-3 rounded-xl bg-purple-50/60 border border-purple-200">
            <label className="block text-purple-900 mb-1">Long / Detailed Questions:</label>
            <input
              type="number"
              min="0"
              max={maxCounts.longs}
              value={counts.longs}
              onChange={(e) => onChange({ ...counts, longs: Number(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg text-sm font-black focus:ring-2 focus:ring-purple-500 outline-none bg-white text-slate-800"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onApply}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs shadow-md transition-all active:scale-95 cursor-pointer"
          >
            Apply Selection
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { Check, CirclePlus, X } from "lucide-react";
import type { Question } from "@/lib/types";

export interface ManualQuestionDraft {
  type: Question["type"];
  text: string;
  marks: number;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: number;
}

interface ManualQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  draft: ManualQuestionDraft;
  onChange: (next: ManualQuestionDraft) => void;
  onAdd: () => void;
}

export function ManualQuestionModal({
  isOpen,
  onClose,
  draft,
  onChange,
  onAdd,
}: ManualQuestionModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="my-8 w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl border border-indigo-100">
        <div className="flex items-center justify-between bg-gradient-to-r from-indigo-950 via-indigo-800 to-violet-700 px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/15 p-2">
              <CirclePlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black">Add Question Manually</h2>
              <p className="text-xs text-indigo-100">
                It will be selected immediately and numbered automatically in the paper.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-indigo-100 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-4 p-6 text-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="font-bold text-slate-700">
              Section
              <select
                value={draft.type}
                onChange={(e) => onChange({ ...draft, type: e.target.value as Question["type"] })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-2.5 font-semibold"
              >
                <option value="mcq">MCQ</option>
                <option value="short">Short Question</option>
                <option value="long">Long Question</option>
              </select>
            </label>
            <label className="font-bold text-slate-700">
              Marks
              <input
                type="number"
                min="1"
                max="100"
                value={draft.marks}
                onChange={(e) => onChange({ ...draft, marks: Number(e.target.value) })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 p-2.5 font-semibold"
              />
            </label>
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
              <strong>Numbering:</strong>
              <br />
              Placed in sequence inside its section.
            </div>
          </div>
          <label className="block font-bold text-slate-700">
            Question text
            <textarea
              autoFocus
              rows={4}
              value={draft.text}
              onChange={(e) => onChange({ ...draft, text: e.target.value })}
              placeholder="Type your question here…"
              className="mt-1.5 w-full resize-y rounded-xl border border-slate-300 p-3 leading-relaxed focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
            />
          </label>
          {draft.type === "mcq" && (
            <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-black text-blue-950">Answer options</span>
                <label className="text-xs font-bold text-blue-800">
                  Correct answer{" "}
                  <select
                    value={draft.correctOption}
                    onChange={(e) => onChange({ ...draft, correctOption: Number(e.target.value) })}
                    className="ml-1 rounded-lg border border-blue-200 bg-white px-2 py-1"
                  >
                    <option value={1}>A</option>
                    <option value={2}>B</option>
                    <option value={3}>C</option>
                    <option value={4}>D</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(["optionA", "optionB", "optionC", "optionD"] as const).map((field, index) => (
                  <label key={field} className="font-bold text-slate-700">
                    {String.fromCharCode(65 + index)}
                    <input
                      value={draft[field]}
                      onChange={(e) => onChange({ ...draft, [field]: e.target.value })}
                      placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      className="ml-2 w-[calc(100%-28px)] rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-normal"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onAdd}
            disabled={!draft.text.trim() || (draft.type === "mcq" && !draft.optionA.trim())}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-black text-white shadow-md hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Add &amp; Select Question
          </button>
        </div>
      </div>
    </div>
  );
}

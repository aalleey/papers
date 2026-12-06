"use client";

import React from "react";
import { Bookmark, X } from "lucide-react";

export interface SavedPaperFavorite {
  id: string;
  title: string;
  savedAt: string;
  subjectTitle: string;
  classNameText: string;
  totalMarks: number;
  languageMode: "Bilingual" | "English" | "Urdu";
  headerStyle: "style1" | "style2";
  paperVersion: "A" | "B" | "C" | "D";
  institutionName: string;
  paperTypeBanner: string;
  syllabusText: string;
  timeDuration: string;
  paperDate: string;
  testNoText: string;
  mcqCount: number;
  shortCount: number;
  longCount: number;
}

interface SavedLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  favorites: SavedPaperFavorite[];
  onLoad: (fav: SavedPaperFavorite) => void;
  onDelete: (id: string) => void;
}

export function SavedLibraryModal({
  isOpen,
  onClose,
  favorites,
  onLoad,
  onDelete,
}: SavedLibraryModalProps) {
  if (!isOpen) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-emerald-600" />
            <h3 className="font-black text-slate-900 text-sm">
              Saved Papers Library ({favorites.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
          {favorites.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              No saved papers yet. Click <strong>⭐ Save</strong> in the top toolbar to save your current paper setup.
            </div>
          ) : (
            favorites.map((fav) => (
              <div
                key={fav.id}
                className="p-3 rounded-xl border border-slate-200 hover:border-emerald-300 bg-slate-50/70 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 text-xs truncate">{fav.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {fav.classNameText} &bull; {fav.languageMode} &bull; Marks: {fav.totalMarks} &bull;{" "}
                    {fav.savedAt}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoad(fav)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] cursor-pointer"
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(fav.id)}
                    className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Share2,
  X,
  ZoomIn,
  Check,
  Loader2,
  Printer,
} from "lucide-react";
import { hasUrduScript } from "./ESheetHeaderPreview";

export interface ESheetViewerBranding {
  mode: "practice" | "institute";
  instituteName?: string;
  address?: string;
  phone?: string;
  logoDataUrl?: string | null;
  primaryHex: string;
  accentHex: string;
}

export interface ESheetPageViewerProps {
  open: boolean;
  onClose: () => void;
  initialPage?: number;
  branding: ESheetViewerBranding;
  onDownloadPdf?: () => void | Promise<void>;
  isDownloading?: boolean;
  onPrintPdf?: () => void;
}

const TOTAL_PAGES = 34;

const ROMAN_PARTS = [
  "(i)",
  "(ii)",
  "(iii)",
  "(iv)",
  "(v)",
  "(vi)",
  "(vii)",
  "(viii)",
  "(ix)",
];

const SHORT_BLOCKS: string[] = [
  ...ROMAN_PARTS.map((r) => `Q. No. 2 ${r}`),
  ...ROMAN_PARTS.map((r) => `Q. No. 3 ${r}`),
  ...ROMAN_PARTS.map((r) => `Q. No. 4 ${r}`),
];

const QUICK_JUMPS = [
  { label: "Page 1 Title", page: 1, range: [1, 2] as const },
  { label: "Page 3 MCQ/Award", page: 3, range: [3, 4] as const },
  { label: "Pages 5–18 Short Qs", page: 5, range: [5, 18] as const },
  { label: "Pages 19–33 Long Qs", page: 19, range: [19, 33] as const },
  { label: "Page 34 Rough Work", page: 34, range: [34, 34] as const },
];

type ZoomLevel = "fit" | "125" | "150";

const ZOOM_LABELS: Record<ZoomLevel, string> = {
  fit: "Fit",
  "125": "125%",
  "150": "150%",
};

const ZOOM_NEXT: Record<ZoomLevel, ZoomLevel> = {
  fit: "125",
  "125": "150",
  "150": "fit",
};

function getPageSubtitle(page: number): string {
  if (page === 1) return "Title Page & Candidate OMR";
  if (page === 2) return "Back of Title Page";
  if (page === 3) return "MCQ Response & Award Sheet";
  if (page === 4) return "Back of MCQ Sheet";
  if (page >= 5 && page <= 18) return "Section I — Short Questions";
  if (page >= 19 && page <= 33) return "Section II — Long Questions";
  return "Rough Work";
}

function BubbleIcon({ type }: { type: "correct" | "cross" | "half" }) {
  if (type === "correct") {
    return (
      <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-900 align-middle mx-0.5" />
    );
  }
  if (type === "cross") {
    return (
      <span className="inline-flex items-center justify-center w-2.5 h-2.5 rounded-full border border-slate-900 text-[7px] font-bold leading-none align-middle mx-0.5">
        ×
      </span>
    );
  }
  return (
    <span
      className="inline-block w-2.5 h-2.5 rounded-full border border-slate-900 align-middle mx-0.5"
      style={{
        background:
          "linear-gradient(90deg, #0f172a 0%, #0f172a 50%, #ffffff 50%, #ffffff 100%)",
      }}
    />
  );
}

function OmrDigitGrid({
  title,
  cols,
  compact = false,
}: {
  title: string;
  cols: number;
  compact?: boolean;
}) {
  const colIndices = Array.from({ length: cols }, (_, i) => i);
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <div className="border border-slate-800 bg-white flex flex-col">
      <div
        className={`text-center font-bold border-b border-slate-800 px-1 leading-tight ${
          compact ? "text-[7px] py-0.5" : "text-[8.5px] py-0.5"
        }`}
      >
        {title}
      </div>
      {/* Write-in boxes */}
      <div
        className="grid border-b border-slate-800"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {colIndices.map((c) => (
          <div
            key={c}
            className={`${compact ? "h-3.5" : "h-4.5"} ${
              c < cols - 1 ? "border-r border-slate-800" : ""
            }`}
          />
        ))}
      </div>
      {/* Digit bubbles 0-9 */}
      <div className="p-1 flex flex-col gap-[2.5px]">
        {digits.map((d) => (
          <div
            key={d}
            className="grid place-items-center"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {colIndices.map((c) => (
              <span
                key={c}
                className={`rounded-full border border-slate-500 text-slate-600 flex items-center justify-center font-sans leading-none ${
                  compact
                    ? "w-[11px] h-[11px] text-[6.5px]"
                    : "w-[13px] h-[13px] text-[7.5px]"
                }`}
              >
                {d}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function SheetHeader({
  page,
  branding,
}: {
  page: number;
  branding: ESheetViewerBranding;
}) {
  const isInstitute =
    branding.mode === "institute" && Boolean(branding.instituteName?.trim());
  const primary = branding.primaryHex || "#1b2a6b";
  const accent = branding.accentHex || "#c62828";

  if (isInstitute) {
    const name = branding.instituteName!.trim();
    const isUrdu = hasUrduScript(name);
    const addr = branding.address?.trim() || "";
    const phone = branding.phone?.trim() || "";
    const hasContact = Boolean(addr || phone);

    return (
      <div className="w-full text-center mb-2">
        <div className="flex items-center justify-center gap-2.5">
          {branding.logoDataUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={branding.logoDataUrl}
              alt="Institute Logo"
              className="w-9 h-9 object-contain shrink-0"
            />
          )}
          <div
            dir={isUrdu ? "rtl" : "ltr"}
            style={{ color: primary }}
            className={
              isUrdu
                ? "font-urdu font-bold text-base leading-loose"
                : "font-serif font-bold uppercase tracking-wide text-[16px] leading-tight"
            }
          >
            {name}
          </div>
        </div>
        {hasContact && (
          <div className="flex items-center justify-center gap-1.5 mt-0.5 text-[7.5px] text-slate-700">
            <span
              className="w-10 h-[1px]"
              style={{ backgroundColor: accent }}
            />
            <span style={{ color: accent }}>◆</span>
            <span>
              {addr}
              {addr && phone ? "  |  " : ""}
              {phone}
            </span>
            <span style={{ color: accent }}>◆</span>
            <span
              className="w-10 h-[1px]"
              style={{ backgroundColor: accent }}
            />
          </div>
        )}
        <div className="mt-1.5 space-y-[1.5px]">
          <div className="h-[2.5px] w-full" style={{ backgroundColor: accent }} />
          <div className="h-[1px] w-full" style={{ backgroundColor: primary }} />
        </div>
        {page === 1 && (
          <div className="mt-1.5 space-y-0.5">
            <div
              style={{ color: primary }}
              className="font-serif font-bold uppercase tracking-[0.12em] text-[13px] leading-none"
            >
              PRACTICE E-SHEET
            </div>
            <div style={{ color: accent }} className="text-[7.5px] font-semibold">
              (E-Sheet Pattern • Matric &amp; Inter • All Punjab Boards)
            </div>
            <div
              style={{ color: primary }}
              className="text-[6.5px] font-bold uppercase tracking-[0.12em]"
            >
              PRACTICE SHEET FOR ANNUAL EXAMINATION 2027
            </div>
          </div>
        )}
      </div>
    );
  }

  // Default Students' Practice E-Sheet Header (matches ref-esheet-page1-title.webp)
  return (
    <div className="w-full text-center mb-2">
      <div className="font-sans font-extrabold tracking-tight text-slate-950 text-[18px] leading-tight">
        STUDENTS&apos; PRACTICE E-SHEET
      </div>
      <div className="mt-1 inline-flex items-center rounded-full border border-[#6e1c24] overflow-hidden text-[7.5px] font-bold tracking-[0.14em] uppercase">
        <span className="bg-[#6e1c24] text-white px-3 py-0.5">
          FOR ALL PUNJAB BOARDS
        </span>
        <span className="bg-white text-[#6e1c24] px-3 py-0.5">
          MATRIC &amp; INTER
        </span>
      </div>
      {(page === 1 || page === 3) && (
        <div className="mt-1 text-[7.5px] text-slate-600 tracking-wide">
          Matric • Intermediate • Annual &amp; Supplementary Examinations
        </div>
      )}
    </div>
  );
}

function SheetWatermark({ branding }: { branding: ESheetViewerBranding }) {
  if (branding.mode === "institute" && branding.logoDataUrl) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={branding.logoDataUrl}
          alt=""
          className="w-56 h-56 object-contain opacity-[0.06] -rotate-12"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
    >
      <div className="-rotate-45 text-[42px] font-bold tracking-wider text-slate-900/[0.045] whitespace-nowrap">
        {branding.mode === "institute" && branding.instituteName?.trim()
          ? branding.instituteName.trim()
          : "paperwala.world"}
      </div>
    </div>
  );
}

function SheetFooter({
  page,
  branding,
}: {
  page: number;
  branding: ESheetViewerBranding;
}) {
  const isInstitute =
    branding.mode === "institute" && Boolean(branding.instituteName?.trim());
  const accent = branding.accentHex || "#6e1c24";

  return (
    <div className="mt-auto pt-2 w-full text-center">
      {isInstitute ? (
        <>
          <div
            className="w-full h-[1px] mb-1 opacity-70"
            style={{ backgroundColor: accent }}
          />
          <div className="flex items-center justify-between text-[7.5px] text-slate-600">
            <span className="font-semibold truncate max-w-[65%]">
              {branding.instituteName?.trim()}
            </span>
            <span>
              {page % 2 === 0 ? "paperwala.world  |  " : ""}Page {page} of{" "}
              {TOTAL_PAGES}
            </span>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-[1px] bg-[#6e1c24]/60" />
            <div className="text-[7.5px] font-bold tracking-wider text-[#6e1c24] uppercase">
              THIS E-SHEET IS FOR STUDENTS&apos; PRACTICE ONLY
            </div>
            <div className="flex-1 h-[1px] bg-[#6e1c24]/60" />
          </div>
          <div className="mt-0.5 text-[7px] text-slate-600">
            Not an official document of any Board &nbsp;|&nbsp; Free download:
            paperwala.world &nbsp;|&nbsp; Page {page} of {TOTAL_PAGES}
          </div>
        </>
      )}
    </div>
  );
}

function Page1Body() {
  return (
    <div className="flex-1 flex flex-col text-slate-900">
      {/* Subject Line */}
      <div className="flex items-end gap-2 mt-2 mb-3 pl-[18%] pr-2">
        <span className="font-bold text-[11px] shrink-0">Subject:</span>
        <div className="flex-1 border-b border-slate-800 h-3" />
      </div>

      {/* Main Grid: Left Sidebar + Right Workspace */}
      <div className="flex gap-3 flex-1">
        {/* Left Vertical Sidebar Strip */}
        <div className="w-[15%] shrink-0 pt-5">
          <div className="border border-slate-800 divide-y divide-slate-800 text-[8px] bg-white">
            <div className="p-1.5 text-center font-semibold">
              <div>Date</div>
              <div className="h-9" />
            </div>
            <div className="p-1.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span>Matric</span>
                <span className="w-3.5 h-3.5 rounded-full border border-slate-800 flex items-center justify-center text-[6.5px] font-bold">
                  M
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Inter</span>
                <span className="w-3.5 h-3.5 rounded-full border border-slate-800 flex items-center justify-center text-[6.5px] font-bold">
                  I
                </span>
              </div>
            </div>
            <div className="p-1.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span>Part 1</span>
                <span className="w-3.5 h-3.5 rounded-full border border-slate-800 flex items-center justify-center text-[6.5px] font-bold">
                  1
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Part 2</span>
                <span className="w-3.5 h-3.5 rounded-full border border-slate-800 flex items-center justify-center text-[6.5px] font-bold">
                  2
                </span>
              </div>
            </div>
            <div className="p-1.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span>Annual</span>
                <span className="w-3.5 h-3.5 rounded-full border border-slate-800 flex items-center justify-center text-[6.5px] font-bold">
                  A
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Supply</span>
                <span className="w-3.5 h-3.5 rounded-full border border-slate-800 flex items-center justify-center text-[6.5px] font-bold">
                  S
                </span>
              </div>
            </div>
            <div className="p-1.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span>Morning</span>
                <span className="w-3.5 h-3.5 rounded-full border border-slate-800 flex items-center justify-center text-[6.5px] font-bold">
                  M
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Evening</span>
                <span className="w-3.5 h-3.5 rounded-full border border-slate-800 flex items-center justify-center text-[6.5px] font-bold">
                  E
                </span>
              </div>
            </div>
            <div className="p-1.5 text-center font-semibold">
              <div>Subject</div>
              <div className="h-9" />
            </div>
          </div>
        </div>

        {/* Right Area */}
        <div className="flex-1 flex flex-col gap-2.5 min-w-0">
          {/* Date boxes + Morning/Evening */}
          <div className="flex items-end justify-between gap-2 pl-2">
            <div className="flex items-end gap-1.5">
              <span className="text-[8.5px] font-semibold pb-0.5">Date:</span>
              <div className="flex flex-col">
                <div className="grid grid-cols-8 text-center text-[6.5px] font-bold text-slate-700 mb-0.5">
                  {["D", "D", "M", "M", "Y", "Y", "Y", "Y"].map((ch, idx) => (
                    <span key={idx} className="w-4">
                      {ch}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-8 border border-slate-800">
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`w-4 h-4 ${
                        idx < 7 ? "border-r border-slate-800" : ""
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-0.5 text-[7.5px] pr-6">
              <div className="flex items-center justify-between gap-1.5">
                <span>Morning</span>
                <span className="w-3 h-3 rounded-full border border-slate-800 flex items-center justify-center text-[6px] font-bold">
                  M
                </span>
              </div>
              <div className="flex items-center justify-between gap-1.5">
                <span>Evening</span>
                <span className="w-3 h-3 rounded-full border border-slate-800 flex items-center justify-center text-[6px] font-bold">
                  E
                </span>
              </div>
            </div>
          </div>

          {/* Center OMR Grids + Urdu Instructions */}
          <div className="grid grid-cols-[1.15fr_0.82fr_1.35fr] gap-2 items-start">
            <OmrDigitGrid title="Roll No." cols={6} />
            <OmrDigitGrid title="Paper Code" cols={4} />
            {/* Urdu Instructions */}
            <div
              dir="rtl"
              className="font-urdu text-[7.5px] leading-[1.9] text-slate-900 space-y-0.5 pr-0.5"
            >
              <div className="font-bold text-[9px]">ہدایات</div>
              <div>• اُمیدوار کو صرف نیلے یا کالے پین / مارکر استعمال کرنے کی اجازت ہے۔</div>
              <div>• اس بات کا خاص خیال رکھیں کہ دائرہ مکمل پُر ہو اور سیاہی دائرے سے باہر نہ نکلے۔</div>
              <div className="flex items-center gap-1 flex-wrap text-[7px]">
                <span>مثال (۱) صحیح</span>
                <BubbleIcon type="correct" />
                <span>(۲) غلط</span>
                <BubbleIcon type="cross" />
                <span>(۳) غلط</span>
                <BubbleIcon type="half" />
              </div>
              <div>• کاغذ کو موڑنا یا سٹیپل کرنا منع ہے۔</div>
              <div>• دائروں کے اوپر دی گئی مخصوص جگہ پر Roll No. اور Paper Code لکھیے اور نیچے دیئے گئے دائروں کو پُر کریں۔</div>
              <div className="font-bold pt-0.5">نوٹ:</div>
              <div>• ایک سے زیادہ دائروں کو پُر کرنے / کاٹ کر پُر کرنے کی صورت میں مذکورہ جواب / رول نمبر / پیپر کوڈ غلط تصور ہوگا۔</div>
            </div>
          </div>

          {/* Lower-right INSTRUCTIONS Box + Candidate Details Table */}
          <div className="border border-slate-900 bg-white text-[7.5px]">
            <div className="p-2 border-b border-slate-900 space-y-0.5">
              <div className="text-center font-extrabold text-[10px] tracking-wide mb-1">
                INSTRUCTIONS
              </div>
              <div>• Use BLUE/BLACK ball pen or marker ONLY.</div>
              <div>• Fill/Shade the circle completely.</div>
              <div>
                • EXAMPLE &nbsp; (I) CORRECT <BubbleIcon type="correct" /> &nbsp;
                (II) INCORRECT <BubbleIcon type="cross" /> &nbsp; (III) INCORRECT{" "}
                <BubbleIcon type="half" />
              </div>
              <div>
                • Folding, Stapling, Cutting and putting unnecessary signs and
                identification on the sheet is strictly NOT allowed.
              </div>
              <div>
                • Please write the Roll No. Paper Code in the space allocated
                above the circles and carefully fill/shade the circles.
              </div>
              <div className="pt-1 font-bold text-[6.8px] leading-snug">
                DISCLAIMER:{" "}
                <span className="font-semibold">
                  IN CASE OF INCOMPLETE/CANCELLATION/MULTIPLE FILLING OF
                  CIRCLES, THE ANSWER SHALL BE DECLARED AS WRONG.
                </span>
              </div>
            </div>

            {/* Candidate Details Rows */}
            <div className="divide-y divide-slate-800 text-[7.5px]">
              <div className="px-2 py-1 h-7">Name:</div>
              <div className="px-2 py-1 h-7">Father&apos;s Name:</div>
              <div className="px-2 py-1 h-7">Roll Number (in words):</div>
              <div className="px-2 py-1 h-7">Signature of Candidate:</div>
            </div>
          </div>
          <div className="ml-8 mr-4 -mt-2.5 border border-t-0 border-slate-900 px-2 py-1 h-6 text-[7.5px] bg-white">
            Signature of Deputy Superintendent:
          </div>
        </div>
      </div>
    </div>
  );
}

function BlankDoNotWriteBody() {
  return (
    <div className="flex-1 flex items-center justify-center select-none">
      <div className="-rotate-45 text-center font-sans font-extrabold tracking-[0.16em] text-[24px] text-slate-300 uppercase">
        DO NOT WRITE ON THIS PAGE
      </div>
    </div>
  );
}

function Page3Body() {
  const mcqCols = [
    [1, 2, 3, 4, 5, 6],
    [7, 8, 9, 10, 11, 12],
    [13, 14, 15, 16, 17, 18],
    [19, 20, 21, 22, 23, 24],
  ];
  const awardCols = [
    { label: "MCQs", digits: 2 },
    { label: "Q 2", digits: 2 },
    { label: "Q 3", digits: 2 },
    { label: "Q 4", digits: 2 },
    { label: "Q 5", digits: 2 },
    { label: "Q 6", digits: 2 },
    { label: "Q 7", digits: 2 },
    { label: "Q 8", digits: 2 },
    { label: "Q 9", digits: 2 },
    { label: "Total", digits: 3 },
  ];

  return (
    <div className="flex-1 flex flex-col gap-2 text-slate-900">
      {/* Top Row: Instructions + Paper Code & Sub-Examiner ID */}
      <div className="grid grid-cols-[1.55fr_0.55fr_0.75fr] gap-2 items-start">
        <div className="space-y-1.5">
          {/* English Instructions */}
          <div className="border border-slate-800 p-1.5 text-[6.8px] leading-tight space-y-0.5 bg-white">
            <div className="text-center font-extrabold text-[9px]">
              INSTRUCTIONS
            </div>
            <div>• Use BLUE/BLACK ball pen or marker ONLY.</div>
            <div>• Fill/Shade the circle completely.</div>
            <div>
              • EXAMPLE (I) CORRECT <BubbleIcon type="correct" /> (II) INCORRECT{" "}
              <BubbleIcon type="cross" /> (III) INCORRECT{" "}
              <BubbleIcon type="half" />
            </div>
            <div>
              • Folding, Stapling, Cutting and putting unnecessary signs on the
              sheet is strictly NOT allowed.
            </div>
            <div className="font-bold text-[6.3px]">
              DISCLAIMER: IN CASE OF INCOMPLETE/CANCELLATION/MULTIPLE FILLING OF
              CIRCLES, THE ANSWER SHALL BE DECLARED AS WRONG.
            </div>
          </div>

          {/* Dashed Urdu Instructions */}
          <div className="border border-dashed border-slate-700 p-1.5 bg-white grid grid-cols-[auto_1fr] gap-2 items-start">
            <div className="border border-slate-700 p-1 text-[6.5px] space-y-1 text-center">
              <div className="flex items-center gap-1">
                <BubbleIcon type="correct" />
                <span className="font-urdu">(۱) صحیح</span>
              </div>
              <div className="flex items-center gap-1">
                <BubbleIcon type="cross" />
                <span className="font-urdu">(۲) غلط</span>
              </div>
              <div className="flex items-center gap-1">
                <BubbleIcon type="half" />
                <span className="font-urdu">(۳) غلط</span>
              </div>
            </div>
            <div
              dir="rtl"
              className="font-urdu text-[6.8px] leading-[1.85] text-right"
            >
              <div className="font-bold text-[8px]">ہدایات</div>
              <div>• اُمیدوار کو صرف نیلے یا کالے پین / مارکر استعمال کرنے کی اجازت ہے۔</div>
              <div>• دائرہ مکمل پُر ہو اور سیاہی دائرے سے باہر نہ نکلے۔</div>
              <div>• کاغذ کو موڑنا یا سٹیپل کرنا منع ہے۔</div>
            </div>
          </div>
        </div>

        <OmrDigitGrid title="Paper Code" cols={4} compact />
        <OmrDigitGrid title="Sub-Examiner Board I.D" cols={6} compact />
      </div>

      {/* MCQs RESPONSE PART */}
      <div>
        <div className="flex items-center justify-center gap-2 mb-0.5">
          <span className="font-extrabold text-[10px]">
            MCQs RESPONSE PART
          </span>
          <span className="text-[6.8px] font-bold">
            (TO BE FILLED BY THE STUDENT)
          </span>
          <span dir="rtl" className="font-urdu text-[8px] font-bold">
            (اُمیدوار خود پُر کرے)
          </span>
        </div>
        <div className="border border-slate-900 bg-white">
          <div className="text-center text-[7px] font-bold py-0.5 border-b border-slate-900 tracking-wide">
            PLEASE CAREFULLY READ THE QUESTIONS AND FILL THE ANSWER CORRECTLY
          </div>
          <div className="grid grid-cols-4 divide-x divide-slate-800">
            {mcqCols.map((col, cIdx) => (
              <div key={cIdx} className="p-1.5 space-y-1">
                {col.map((qNum) => (
                  <div
                    key={qNum}
                    className="flex items-center justify-between text-[7px] font-bold"
                  >
                    <span className="w-4">{qNum}.</span>
                    <div className="flex items-center gap-1.5">
                      {["A", "B", "C", "D"].map((opt) => (
                        <span
                          key={opt}
                          className="w-3.5 h-3.5 rounded-full border border-slate-600 text-slate-700 flex items-center justify-center text-[6.5px] font-medium"
                        >
                          {opt}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AWARD SHEET */}
      <div className="border border-slate-900 p-1.5 bg-white">
        <div className="flex items-center justify-center gap-2 mb-1">
          <span className="font-extrabold text-[10px]">AWARD SHEET</span>
          <span className="text-[6.5px] font-bold">
            (FOR OFFICIAL USE IN MARKING CENTRE)
          </span>
          <span dir="rtl" className="font-urdu text-[8px] font-bold">
            (صرف ممتحن پُر کرے)
          </span>
        </div>
        <div className="grid grid-cols-10 gap-1">
          {awardCols.map((col) => (
            <div
              key={col.label}
              className="border border-slate-700 flex flex-col"
            >
              <div className="text-center font-bold text-[6.5px] border-b border-slate-700 py-0.5 leading-none">
                {col.label}
              </div>
              <div className="text-center text-[5.5px] border-b border-slate-700 py-0.5 leading-none text-slate-600">
                Marks
              </div>
              <div
                className="grid border-b border-slate-700"
                style={{
                  gridTemplateColumns: `repeat(${col.digits}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: col.digits }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-2.5 ${
                      i < col.digits - 1 ? "border-r border-slate-700" : ""
                    }`}
                  />
                ))}
              </div>
              <div className="p-0.5 flex flex-col gap-[1.5px]">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <div
                    key={d}
                    className="grid place-items-center"
                    style={{
                      gridTemplateColumns: `repeat(${col.digits}, minmax(0, 1fr))`,
                    }}
                  >
                    {Array.from({ length: col.digits }).map((_, i) => (
                      <span
                        key={i}
                        className="w-[8.5px] h-[8.5px] rounded-full border border-slate-500 text-[5px] text-slate-600 flex items-center justify-center leading-none"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Signature of Sub-Examiner */}
      <div className="flex items-end gap-2 pt-1 text-[7.5px] font-medium">
        <span>Signature of Sub-Examiner:</span>
        <div className="w-44 border-b border-slate-800" />
      </div>
    </div>
  );
}

function UrduAnswerInstruction({ sectionLabel }: { sectionLabel?: string }) {
  return (
    <div className="text-center mb-2">
      <div
        dir="rtl"
        className="font-urdu text-[8.5px] text-slate-800 leading-relaxed"
      >
        جس سوال کا جواب دینا مطلوب ہے اس کی دی گئی جگہ پر جواب بیرونی نشانات اور
        سطور کے اندر محدود رکھیں۔
      </div>
      {sectionLabel && (
        <div className="font-sans font-bold text-[9.5px] text-slate-900 mt-0.5">
          {sectionLabel}
        </div>
      )}
    </div>
  );
}

function ShortQuestionPageBody({ page }: { page: number }) {
  const offset = (page - 5) * 2;
  const firstLabel = SHORT_BLOCKS[offset];
  const secondLabel = SHORT_BLOCKS[offset + 1];

  const renderBlock = (label: string) => (
    <div className="flex-1 flex flex-col justify-between py-1">
      <div className="flex items-end gap-2">
        <span className="font-bold text-[10px] text-slate-900 shrink-0 leading-none">
          {label}
        </span>
        <div className="flex-1 border-b border-slate-700" />
      </div>
      {Array.from({ length: 9 }).map((_, idx) => (
        <div key={idx} className="w-full border-b border-slate-700 h-5" />
      ))}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col">
      <UrduAnswerInstruction
        sectionLabel={page === 5 ? "(Section I) - Short Questions" : undefined}
      />
      <div className="flex-1 flex flex-col gap-5 px-2">
        {firstLabel && renderBlock(firstLabel)}
        {secondLabel ? (
          renderBlock(secondLabel)
        ) : (
          <div className="flex-1" />
        )}
      </div>
    </div>
  );
}

function LongQuestionPageBody({ page }: { page: number }) {
  const idx = page - 19; // 0..14
  const qNum = 5 + Math.floor(idx / 3); // 5..9
  const subPage = (idx % 3) + 1; // 1..3

  return (
    <div className="flex-1 flex flex-col">
      <UrduAnswerInstruction
        sectionLabel={page === 19 ? "(Section II) - Long Questions" : undefined}
      />
      <div className="flex-1 flex flex-col justify-between px-2 pb-1">
        <div className="flex items-end gap-2">
          <span className="text-[10px] text-slate-900 shrink-0 leading-none">
            <strong className="font-bold">Q. No. {qNum}</strong>{" "}
            <span className="text-[9px]">Page {subPage} of 3</span>
          </span>
          <div className="flex-1 border-b border-slate-700" />
        </div>
        {Array.from({ length: 19 }).map((_, i) => (
          <div key={i} className="w-full border-b border-slate-700 h-5" />
        ))}
      </div>
    </div>
  );
}

function RoughWorkPageBody() {
  return (
    <div className="flex-1 flex flex-col">
      <UrduAnswerInstruction />
      <div className="relative flex-1 mt-2 mx-1 border border-slate-800 bg-white">
        <span className="absolute -top-2.5 left-2 bg-white px-1.5 font-bold text-[10px] text-slate-900">
          Rough Work
        </span>
      </div>
    </div>
  );
}

export function ESheetPageCanvas({
  page,
  branding,
  className = "",
}: {
  page: number;
  branding: ESheetViewerBranding;
  className?: string;
}) {
  return (
    <div
      className={`paper-sheet relative bg-white text-slate-900 w-[595px] h-[842px] px-7 py-5 flex flex-col shadow-xl border border-slate-200 overflow-hidden select-none ${className}`}
    >
      <SheetWatermark branding={branding} />
      <div className="relative z-10 flex flex-col flex-1 h-full">
        <SheetHeader page={page} branding={branding} />
        {page === 1 && <Page1Body />}
        {(page === 2 || page === 4) && <BlankDoNotWriteBody />}
        {page === 3 && <Page3Body />}
        {page >= 5 && page <= 18 && <ShortQuestionPageBody page={page} />}
        {page >= 19 && page <= 33 && <LongQuestionPageBody page={page} />}
        {page === 34 && <RoughWorkPageBody />}
        <SheetFooter page={page} branding={branding} />
      </div>
    </div>
  );
}

function ESheetPageViewerInner({
  onClose,
  initialPage = 1,
  branding,
  onDownloadPdf,
  isDownloading = false,
  onPrintPdf,
}: Omit<ESheetPageViewerProps, "open">) {
  const [page, setPage] = useState<number>(
    Math.min(TOTAL_PAGES, Math.max(1, initialPage))
  );
  const [zoom, setZoom] = useState<ZoomLevel>("fit");
  const [copiedShare, setCopiedShare] = useState(false);

  const goPrev = useCallback(() => {
    setPage((p) => Math.max(1, p - 1));
  }, []);

  const goNext = useCallback(() => {
    setPage((p) => Math.min(TOTAL_PAGES, p + 1));
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        goPrev();
      } else if (e.key === "ArrowRight") {
        goNext();
      }
    };
    window.addEventListener("keydown", handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, goPrev, goNext]);

  const handleShare = async () => {
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : "";
    const shareTitle =
      branding.mode === "institute" && branding.instituteName?.trim()
        ? `${branding.instituteName.trim()} — 34-Page Practice E-Sheet`
        : "Punjab Board 34-Page Practice E-Sheet (2027) — PaperWala";

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: shareTitle, url: shareUrl });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedShare(true);
        window.setTimeout(() => setCopiedShare(false), 2000);
      }
    } catch {
      // User cancelled share dialog or clipboard unavailable
    }
  };

  const scaleFactor = zoom === "fit" ? 1 : zoom === "125" ? 1.25 : 1.5;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Online 34-Page E-Sheet Viewer"
      className="fixed inset-0 z-[100] flex flex-col bg-slate-950/90 backdrop-blur-sm"
    >
      {/* Top Toolbar */}
      <div className="shrink-0 bg-slate-900 border-b border-slate-800 px-3 sm:px-5 py-2.5 text-white">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Left: Page Counter + Prev/Next */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={page <= 1}
              aria-label="Previous page"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-xs font-bold tabular-nums">
              Page {page} <span className="text-slate-400">of {TOTAL_PAGES}</span>
            </div>
            <button
              type="button"
              onClick={goNext}
              disabled={page >= TOTAL_PAGES}
              aria-label="Next page"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <span className="hidden md:inline text-xs text-slate-400 font-medium pl-1">
              {getPageSubtitle(page)}
            </span>
          </div>

          {/* Right: Zoom, Download, Print, Share, Close */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setZoom((z) => ZOOM_NEXT[z])}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              title="Toggle zoom level"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span>{ZOOM_LABELS[zoom]}</span>
            </button>

            {onPrintPdf && (
              <button
                type="button"
                onClick={onPrintPdf}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            )}

            {onDownloadPdf && (
              <button
                type="button"
                onClick={onDownloadPdf}
                disabled={isDownloading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-xs font-bold text-white transition-colors"
              >
                {isDownloading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>Download PDF</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
            >
              {copiedShare ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline text-emerald-400">
                    Copied
                  </span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close viewer"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick-Jump Pills */}
        <div className="max-w-7xl mx-auto mt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {QUICK_JUMPS.map((jump) => {
            const active = page >= jump.range[0] && page <= jump.range[1];
            return (
              <button
                key={jump.label}
                type="button"
                onClick={() => setPage(jump.page)}
                className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                  active
                    ? "bg-amber-400 text-slate-950"
                    : "bg-slate-800/90 text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
              >
                {jump.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable A4 Canvas Viewport */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 flex justify-center items-start">
        <div
          className="origin-top transition-transform duration-150"
          style={{
            transform: `scale(${scaleFactor})`,
            width: 595,
            minWidth: 595,
            marginBottom: scaleFactor > 1 ? `${(scaleFactor - 1) * 842}px` : 0,
          }}
        >
          <ESheetPageCanvas page={page} branding={branding} />
        </div>
      </div>

      {/* Bottom Mobile-Friendly Page Scrubber */}
      <div className="shrink-0 bg-slate-900/95 border-t border-slate-800 px-4 py-2 text-white">
        <div className="max-w-xl mx-auto flex items-center gap-3">
          <span className="text-[11px] font-semibold text-slate-400 tabular-nums w-12">
            P. 1
          </span>
          <input
            type="range"
            min={1}
            max={TOTAL_PAGES}
            value={page}
            onChange={(e) => setPage(Number(e.target.value))}
            aria-label="Jump to page number"
            className="flex-1 accent-amber-400 cursor-pointer"
          />
          <span className="text-[11px] font-semibold text-slate-400 tabular-nums w-12 text-right">
            P. {TOTAL_PAGES}
          </span>
        </div>
      </div>
    </div>
  );
}

export function ESheetPageViewer(props: ESheetPageViewerProps) {
  if (!props.open) return null;
  return <ESheetPageViewerInner {...props} />;
}

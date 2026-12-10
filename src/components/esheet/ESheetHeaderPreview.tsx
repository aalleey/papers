"use client";

import React from "react";
import { MapPin, Phone } from "lucide-react";

export interface ESheetHeaderPreviewProps {
  instituteName: string;
  address?: string;
  phone?: string;
  logoDataUrl?: string | null;
  primaryHex: string;
  accentHex: string;
  showCardFrame?: boolean;
  className?: string;
}

const URDU_REGEX = /[\u0600-\u06FF]/;

export function hasUrduScript(text: string): boolean {
  return URDU_REGEX.test(text);
}

export function ESheetHeaderPreview({
  instituteName,
  address = "",
  phone = "",
  logoDataUrl = null,
  primaryHex,
  accentHex,
  showCardFrame = true,
  className = "",
}: ESheetHeaderPreviewProps) {
  const trimmedName = instituteName.trim();
  const displayName = trimmedName || "YOUR INSTITUTE NAME";
  const isUrduName = hasUrduScript(displayName);
  const nameLen = displayName.length;

  const trimmedAddr = address.trim();
  const trimmedPhone = phone.trim();
  const hasContact = Boolean(trimmedAddr || trimmedPhone);
  const singleContactLine =
    Boolean(trimmedAddr && trimmedPhone) &&
    trimmedAddr.length + trimmedPhone.length < 58;

  // Auto-scale institute name based on length (matching reference >30 and >44 thresholds)
  let nameSizeClass = isUrduName
    ? "text-xl sm:text-2xl leading-[2.1]"
    : "text-xl sm:text-[26px] leading-tight";
  if (nameLen > 44) {
    nameSizeClass = isUrduName
      ? "text-base sm:text-lg leading-[2]"
      : "text-sm sm:text-base leading-snug";
  } else if (nameLen > 30) {
    nameSizeClass = isUrduName
      ? "text-lg sm:text-xl leading-[2]"
      : "text-base sm:text-xl leading-snug";
  }

  const innerContent = (
    <div className="paper-sheet bg-white text-slate-900 w-full select-none">
      {showCardFrame && (
        <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-3">
          PREVIEW: TOP OF PAGE 1, AS IT WILL PRINT
        </div>
      )}

      {/* Top Row: Optional Logo + Centered Institute Name */}
      <div className="relative flex items-center justify-center gap-3 min-h-[44px] px-1">
        {logoDataUrl && (
          <div className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoDataUrl}
              alt="Institute Logo"
              className="max-w-full max-h-full object-contain"
            />
          </div>
        )}
        <div className="flex-1 min-w-0 text-center">
          <div
            dir={isUrduName ? "rtl" : "ltr"}
            style={{ color: primaryHex }}
            className={[
              isUrduName
                ? "font-urdu font-bold"
                : "font-serif font-bold uppercase tracking-[0.04em]",
              nameSizeClass,
              "line-clamp-2 break-words",
            ].join(" ")}
          >
            {displayName}
          </div>
        </div>
        {/* Invisible spacer on right to keep name centered when logo is present on wider screens */}
        {logoDataUrl && (
          <div
            aria-hidden="true"
            className="hidden sm:block shrink-0 w-14 h-1"
          />
        )}
      </div>

      {/* Decorative Address & Phone Line */}
      {hasContact && (
        <div className="mt-2 flex flex-col items-center gap-1 px-2">
          <div className="w-full max-w-[92%] flex items-center justify-center gap-2">
            {/* Left ornamental line + diamond */}
            <div className="flex-1 max-w-[96px] flex items-center">
              <span
                className="flex-1 h-[1.5px]"
                style={{ backgroundColor: accentHex }}
              />
              <span
                className="ml-1 text-[8px] leading-none"
                style={{ color: accentHex }}
                aria-hidden="true"
              >
                ◆
              </span>
            </div>

            {/* Contact Text */}
            {singleContactLine ? (
              <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs font-medium text-slate-700">
                <span
                  dir={hasUrduScript(trimmedAddr) ? "rtl" : "ltr"}
                  className={`inline-flex items-center gap-1 ${
                    hasUrduScript(trimmedAddr) ? "font-urdu leading-relaxed" : ""
                  }`}
                >
                  <span
                    className="inline-flex items-center justify-center w-4 h-4 rounded-full text-white shrink-0"
                    style={{ backgroundColor: accentHex }}
                  >
                    <MapPin className="w-2.5 h-2.5" />
                  </span>
                  <span>{trimmedAddr}</span>
                </span>
                <span className="text-slate-400 font-bold">|</span>
                <span className="inline-flex items-center gap-1">
                  <span
                    className="inline-flex items-center justify-center w-4 h-4 rounded-full text-white shrink-0"
                    style={{ backgroundColor: accentHex }}
                  >
                    <Phone className="w-2.5 h-2.5" />
                  </span>
                  <span dir="ltr">{trimmedPhone}</span>
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-0.5 text-[11px] sm:text-xs font-medium text-slate-700 text-center">
                {trimmedAddr && (
                  <span
                    dir={hasUrduScript(trimmedAddr) ? "rtl" : "ltr"}
                    className={`inline-flex items-center gap-1 ${
                      hasUrduScript(trimmedAddr)
                        ? "font-urdu leading-relaxed"
                        : ""
                    }`}
                  >
                    <span
                      className="inline-flex items-center justify-center w-4 h-4 rounded-full text-white shrink-0"
                      style={{ backgroundColor: accentHex }}
                    >
                      <MapPin className="w-2.5 h-2.5" />
                    </span>
                    <span>{trimmedAddr}</span>
                  </span>
                )}
                {trimmedPhone && (
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="inline-flex items-center justify-center w-4 h-4 rounded-full text-white shrink-0"
                      style={{ backgroundColor: accentHex }}
                    >
                      <Phone className="w-2.5 h-2.5" />
                    </span>
                    <span dir="ltr">{trimmedPhone}</span>
                  </span>
                )}
              </div>
            )}

            {/* Right diamond + ornamental line */}
            <div className="flex-1 max-w-[96px] flex items-center">
              <span
                className="mr-1 text-[8px] leading-none"
                style={{ color: accentHex }}
                aria-hidden="true"
              >
                ◆
              </span>
              <span
                className="flex-1 h-[1.5px]"
                style={{ backgroundColor: accentHex }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Double Horizontal Rule: 3px accent + 1px primary */}
      <div className="mt-3 space-y-[2.5px]">
        <div className="w-full h-[3px]" style={{ backgroundColor: accentHex }} />
        <div
          className="w-full h-[1px]"
          style={{ backgroundColor: primaryHex }}
        />
      </div>

      {/* Title Block */}
      <div className="mt-2.5 text-center space-y-1">
        <div
          style={{ color: primaryHex }}
          className="font-serif font-bold uppercase text-lg sm:text-[22px] tracking-[0.12em] leading-none"
        >
          PRACTICE E-SHEET
        </div>
        <div
          style={{ color: accentHex }}
          className="text-[11px] sm:text-xs font-semibold tracking-wide"
        >
          (E-Sheet Pattern • Matric &amp; Inter • All Punjab Boards)
        </div>
        <div className="pt-1 flex justify-center">
          <div
            className="w-44 sm:w-60 h-[1px] opacity-60"
            style={{ backgroundColor: primaryHex }}
          />
        </div>
        <div
          style={{ color: primaryHex }}
          className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] pt-0.5"
        >
          PRACTICE SHEET FOR ANNUAL EXAMINATION 2027
        </div>
      </div>
    </div>
  );

  if (!showCardFrame) {
    return <div className={className}>{innerContent}</div>;
  }

  return (
    <div
      className={`paper-sheet rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs ${className}`}
    >
      {innerContent}
    </div>
  );
}

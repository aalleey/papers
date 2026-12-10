"use client";

import React from "react";

interface PaperEditorPrintStylesProps {
  paperSize: "a4" | "letter" | "legal";
  testDensity: "1_per_page" | "2_per_page";
  fitToOnePage: boolean;
  printShortLongSeparatePage: boolean;
  autoPrintZoom: number;
}

export function PaperEditorPrintStyles({
  paperSize,
  testDensity,
  fitToOnePage,
  printShortLongSeparatePage,
  autoPrintZoom,
}: PaperEditorPrintStylesProps) {
  const pageSizeName =
    paperSize === "letter" ? "letter" : paperSize === "legal" ? "legal" : "A4";
  const orientation = testDensity === "2_per_page" ? "landscape" : "portrait";
  const pageMargin = testDensity === "2_per_page" ? "5mm 6mm" : "8mm 8mm";

  const densityStyles =
    testDensity === "2_per_page"
      ? `
      .duplex-container {
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        column-gap: 5mm !important;
        row-gap: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      .duplex-column {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        box-sizing: border-box !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      .duplex-column:first-child {
        padding-right: 2.5mm !important;
        border-right: 1.5px dashed #000000 !important;
      }
      .duplex-column:last-child {
        padding-left: 2.5mm !important;
      }
      .paper-sheet {
        padding: 3mm 3.5mm !important;
        border: 1.5px solid #000 !important;
        ${
          fitToOnePage && !printShortLongSeparatePage && autoPrintZoom < 1
            ? `zoom: ${autoPrintZoom} !important;`
            : ""
        }
      }
    `
      : `
      .single-test-container {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
      }
      .paper-sheet {
        padding: 4.5mm 5.5mm !important;
        ${
          fitToOnePage && !printShortLongSeparatePage
            ? `
          page-break-inside: avoid !important;
          break-inside: avoid !important;
          ${autoPrintZoom < 1 ? `zoom: ${autoPrintZoom} !important;` : ""}
        `
            : ""
        }
      }
    `;

  return (
    <style
      id="dynamic-paper-print-styles"
      dangerouslySetInnerHTML={{
        __html: `
          @media print {
            @page {
              size: ${pageSizeName} ${orientation} !important;
              margin: ${pageMargin} !important;
            }
            html, body {
              width: 100% !important;
              max-width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
              background: #ffffff !important;
              overflow-x: hidden !important;
            }
            .paper-sheet,
            .paper-sheet *,
            #printable-paper,
            #printable-paper * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .paper-sheet,
            #paper-outer-container {
              width: 100% !important;
              max-width: 100% !important;
              min-width: 0 !important;
              box-sizing: border-box !important;
              margin: 0 !important;
              box-shadow: none !important;
            }
            .paper-sheet table,
            .paper-table,
            .bubble-sheet-table,
            .bilingual-table,
            .fb-table,
            .answer-key-table {
              width: 100% !important;
              max-width: 100% !important;
              min-width: 0 !important;
              table-layout: fixed !important;
              box-sizing: border-box !important;
            }
            .paper-sheet td,
            .paper-sheet th {
              overflow-wrap: break-word !important;
              word-wrap: break-word !important;
            }
            .bubble-sheet-container {
              width: 100% !important;
              max-width: 100% !important;
              overflow: visible !important;
            }
            .bubble-sheet-table td {
              padding: 2px 1px !important;
              font-size: 8.5px !important;
            }
            .bubble-circle {
              width: 12px !important;
              height: 12px !important;
              font-size: 7px !important;
              margin: 0 1px !important;
            }
            ${densityStyles}
          }
        `,
      }}
    />
  );
}

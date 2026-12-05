"use client";

import { toCanvas } from "html-to-image";
import { jsPDF } from "jspdf";

export interface ExportPdfOptions {
  element: HTMLElement;
  filename: string;
  paperSize?: "a4" | "letter" | "legal";
  orientation?: "portrait" | "landscape";
  marginMm?: number;
  fitToOnePage?: boolean;
}

export async function exportElementToPdf({
  element,
  filename,
  paperSize = "a4",
  orientation = "portrait",
  marginMm = 6,
  fitToOnePage = true,
}: ExportPdfOptions): Promise<void> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // continue even if a webfont fails to report ready
    }
  }

  const canvas = await toCanvas(element, {
    pixelRatio: 2,
    backgroundColor: "#ffffff",
    cacheBust: true,
    filter: (node) => {
      if (node instanceof HTMLElement && node.classList.contains("no-print")) {
        return false;
      }
      return true;
    },
  });

  if (!canvas.width || !canvas.height) {
    throw new Error("Could not render paper canvas for PDF export.");
  }

  const pdf = new jsPDF({
    orientation,
    unit: "mm",
    format: paperSize,
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const printableWidth = Math.max(10, pageWidth - marginMm * 2);
  const printableHeight = Math.max(10, pageHeight - marginMm * 2);

  const imgWidthMm = printableWidth;
  const imgHeightMm = (canvas.height * imgWidthMm) / canvas.width;

  // Fit entire paper content proportionally onto a single PDF page when fitToOnePage is enabled
  if (fitToOnePage || imgHeightMm <= printableHeight * 1.03) {
    const scale = Math.min(printableWidth / canvas.width, printableHeight / canvas.height);
    const drawW = canvas.width * scale;
    const drawH = canvas.height * scale;
    const offsetX = marginMm + (printableWidth - drawW) / 2;
    const imgData = canvas.toDataURL("image/png");
    pdf.addImage(imgData, "PNG", offsetX, marginMm, drawW, drawH, undefined, "FAST");
  } else {
    // Slice canvas across multiple PDF pages cleanly
    const pxPerMm = canvas.width / imgWidthMm;
    const pageSliceHeightPx = Math.max(1, Math.floor(printableHeight * pxPerMm));

    let yOffsetPx = 0;
    let pageIndex = 0;

    while (yOffsetPx < canvas.height) {
      const sliceHeightPx = Math.min(pageSliceHeightPx, canvas.height - yOffsetPx);
      const sliceCanvas = document.createElement("canvas");
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = sliceHeightPx;

      const ctx = sliceCanvas.getContext("2d");
      if (!ctx) {
        throw new Error("Failed to acquire 2D canvas context for PDF slicing.");
      }

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(
        canvas,
        0,
        yOffsetPx,
        canvas.width,
        sliceHeightPx,
        0,
        0,
        canvas.width,
        sliceHeightPx
      );

      if (pageIndex > 0) {
        pdf.addPage(paperSize, orientation);
      }

      const sliceHeightMm = sliceHeightPx / pxPerMm;
      const sliceData = sliceCanvas.toDataURL("image/png");
      pdf.addImage(sliceData, "PNG", marginMm, marginMm, imgWidthMm, sliceHeightMm, undefined, "FAST");

      yOffsetPx += sliceHeightPx;
      pageIndex += 1;
    }
  }

  const cleanName = filename.trim() || "PaperWala_Exam";
  const safeFilename = cleanName.toLowerCase().endsWith(".pdf")
    ? cleanName
    : `${cleanName}.pdf`;
  pdf.save(safeFilename);
}

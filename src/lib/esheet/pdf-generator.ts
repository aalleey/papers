import { jsPDF } from "jspdf";
import { combinePhones } from "./phone-format";
import { getThemeById, hasUrduScript, hexToRgb } from "./themes";
import type {
  GeneratedESheetPdf,
  InstituteConfig,
  PdfProgressUpdate,
} from "./types";

const PAGE_W = 210; // A4 portrait width (mm)
const PAGE_H = 297; // A4 portrait height (mm)
const TOTAL_PAGES = 34 as const;
const MARGIN_X = 14;

const URDU_ANSWER_INSTRUCTION =
  "جس سوال کا جواب دینا مطلوب ہے اس کی دی گئی جگہ پر جواب بیرونی نشانات اور سطور کے اندر محدود رکھیں۔";

const URDU_MCQ_STUDENT = "(اُمیدوار خود پُر کرے)";
const URDU_AWARD_EXAMINER = "(صرف ممتحن پُر کرے)";

const SHORT_QUESTION_LABELS: readonly string[] = (() => {
  const romans = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix"];
  const labels: string[] = [];
  for (const q of [2, 3, 4]) {
    for (const r of romans) {
      labels.push(`Q. No. ${q} (${r})`);
    }
  }
  return labels;
})();

interface RasterStrip {
  dataUrl: string;
  widthMm: number;
  heightMm: number;
}

interface PdfRenderContext {
  doc: jsPDF;
  config: InstituteConfig;
  isInstitute: boolean;
  primaryRgb: [number, number, number];
  accentRgb: [number, number, number];
  combinedPhones: string;
  urduFontFamily: string;
  stripCache: Map<string, RasterStrip>;
  fadedLogoWatermark: RasterStrip | null;
  fadedUrduWatermark: RasterStrip | null;
}

function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

function resolveUrduFontFamily(): string {
  const fallback =
    '"Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Nafees Web Naskh", serif';
  if (typeof window === "undefined" || typeof document === "undefined") {
    return fallback;
  }
  try {
    const computed =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-urdu")
        .trim() ||
      getComputedStyle(document.body).getPropertyValue("--font-urdu").trim();
    if (computed) {
      return `${computed}, ${fallback}`;
    }
  } catch {
    // Ignore style lookup errors
  }
  return fallback;
}

/**
 * Rasterizes a single-line Urdu/RTL string onto a transparent high-DPI canvas
 * and caches it for fast reuse across pages.
 */
function renderTextStrip(
  ctx: PdfRenderContext,
  cacheKey: string,
  text: string,
  options: {
    fontSizePt: number;
    color: string;
    bold?: boolean;
    maxWidthMm?: number;
    rtl?: boolean;
  }
): RasterStrip | null {
  const cached = ctx.stripCache.get(cacheKey);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const scale = 4; // High-DPI (~288+ DPI equivalent)
  const pxPerMm = 3.7795275591;
  const fontPx = Math.round((options.fontSizePt * 96) / 72) * scale;
  const fontWeight = options.bold ? "700" : "400";
  const fontSpec = `${fontWeight} ${fontPx}px ${ctx.urduFontFamily}`;

  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d");
  if (!measureCtx) return null;
  measureCtx.font = fontSpec;
  const metrics = measureCtx.measureText(text);

  const padX = Math.round(fontPx * 0.45);
  const padY = Math.round(fontPx * 0.65);
  const textW = Math.ceil(metrics.width);
  const canvasW = Math.max(16, textW + padX * 2);
  const canvasH = Math.max(16, Math.ceil(fontPx * 2.3) + padY);

  const canvas = document.createElement("canvas");
  canvas.width = canvasW;
  canvas.height = canvasH;
  const c = canvas.getContext("2d");
  if (!c) return null;

  c.clearRect(0, 0, canvasW, canvasH);
  c.font = fontSpec;
  c.fillStyle = options.color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (options.rtl !== false) {
    c.direction = "rtl";
  }
  c.fillText(text, canvasW / 2, canvasH / 2);

  let widthMm = canvasW / (pxPerMm * scale);
  let heightMm = canvasH / (pxPerMm * scale);

  if (options.maxWidthMm && widthMm > options.maxWidthMm) {
    const ratio = options.maxWidthMm / widthMm;
    widthMm = options.maxWidthMm;
    heightMm *= ratio;
  }

  const strip: RasterStrip = {
    dataUrl: canvas.toDataURL("image/png"),
    widthMm,
    heightMm,
  };
  ctx.stripCache.set(cacheKey, strip);
  return strip;
}

/**
 * Renders the multi-line Urdu instructions panel (Page 1 right column or Page 3
 * dashed box) onto a transparent high-DPI canvas with crisp bubble examples.
 */
function renderUrduInstructionsBlock(
  ctx: PdfRenderContext,
  variant: "page1" | "page3",
  targetWidthMm: number,
  targetHeightMm: number
): RasterStrip | null {
  const key = `urdu-instructions-${variant}`;
  const cached = ctx.stripCache.get(key);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const pxPerMm = 3.7795275591;
  const scale = 3.2;
  const w = Math.round(targetWidthMm * pxPerMm * scale);
  const h = Math.round(targetHeightMm * pxPerMm * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  if (!c) return null;

  c.clearRect(0, 0, w, h);
  c.fillStyle = "#111111";
  c.strokeStyle = "#111111";
  c.direction = "rtl";

  const drawExampleBubble = (
    cx: number,
    cy: number,
    r: number,
    kind: "correct" | "cross" | "half"
  ) => {
    c.save();
    c.lineWidth = Math.max(1.5, r * 0.22);
    c.strokeStyle = "#111111";
    c.fillStyle = "#111111";
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    if (kind === "correct") {
      c.fill();
      c.stroke();
    } else if (kind === "cross") {
      c.stroke();
      const d = r * 0.72;
      c.beginPath();
      c.moveTo(cx - d, cy - d);
      c.lineTo(cx + d, cy + d);
      c.moveTo(cx + d, cy - d);
      c.lineTo(cx - d, cy + d);
      c.stroke();
    } else {
      c.stroke();
      c.beginPath();
      c.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
      c.closePath();
      c.fill();
    }
    c.restore();
  };

  if (variant === "page1") {
    const titleSize = Math.round(h * 0.068);
    const bodySize = Math.round(h * 0.044);
    const rightX = w - 12;
    const bulletX = w - 10;
    const textX = w - 28;
    let y = titleSize * 1.1;

    c.textAlign = "right";
    c.textBaseline = "middle";
    c.font = `700 ${titleSize}px ${ctx.urduFontFamily}`;
    c.fillText("ہدایات", rightX, y);
    y += bodySize * 2.15;

    const drawBullet = (by: number) => {
      c.beginPath();
      c.arc(bulletX, by, Math.max(3, bodySize * 0.14), 0, Math.PI * 2);
      c.fill();
    };

    c.font = `400 ${bodySize}px ${ctx.urduFontFamily}`;
    drawBullet(y);
    c.fillText("اُمیدوار کو صرف نیلے یا کالے پین / مارکر استعمال کرنے کی اجازت ہے۔", textX, y);
    y += bodySize * 2.05;

    drawBullet(y);
    c.fillText("اس بات کا خاص خیال رکھیں کہ دائرہ مکمل پُر ہو اور سیاہی دائرے سے", textX, y);
    y += bodySize * 1.75;
    c.fillText("باہر نہ نکلے۔", textX, y);
    y += bodySize * 2.0;

    // Example row: (3) غلط ◐   (2) غلط ⊗   (1) صحیح ●   مثال
    const r = Math.max(8, bodySize * 0.34);
    c.font = `400 ${Math.round(bodySize * 0.92)}px ${ctx.urduFontFamily}`;
    c.fillText("مثال", textX, y);
    c.fillText("(1) صحیح", textX - w * 0.14, y);
    drawExampleBubble(textX - w * 0.33, y, r, "correct");
    c.fillText("(2) غلط", textX - w * 0.41, y);
    drawExampleBubble(textX - w * 0.60, y, r, "cross");
    c.fillText("(3) غلط", textX - w * 0.68, y);
    drawExampleBubble(textX - w * 0.87, y, r, "half");
    y += bodySize * 2.1;

    c.font = `400 ${bodySize}px ${ctx.urduFontFamily}`;
    drawBullet(y);
    c.fillText("کاغذ کو موڑنا یا سٹیپل کرنا منع ہے۔", textX, y);
    y += bodySize * 2.0;

    drawBullet(y);
    c.fillText("دائروں کے اوپر دی گئی مخصوص جگہ پر Roll No.", textX, y);
    y += bodySize * 1.85;
    c.fillText("اور Paper Code لکھیئے اور نیچے دیئے گئے دائروں کو اس", textX, y);
    y += bodySize * 1.85;
    c.fillText("طرح پُر کریں کہ ہر خانے میں ایک ہندسہ آئے۔", textX, y);
    y += bodySize * 2.1;

    c.font = `700 ${Math.round(bodySize * 1.05)}px ${ctx.urduFontFamily}`;
    c.fillText("نوٹ:", rightX, y);
    y += bodySize * 1.85;

    c.font = `400 ${bodySize}px ${ctx.urduFontFamily}`;
    drawBullet(y);
    c.fillText("ایک سے زیادہ دائروں کو پُر کرنے / کاٹ کر پُر کرنے", textX, y);
    y += bodySize * 1.85;
    c.fillText("کی صورت میں مذکورہ جواب / رول نمبر / پیپر کوڈ غلط", textX, y);
    y += bodySize * 1.85;
    c.fillText("تصور ہوگا، جس کی تمام ذمہ داری طالب علم پر ہوگی۔", textX, y);
  } else {
    // Page 3 compact dashed box layout: example box on left, Urdu text on right
    const titleSize = Math.round(h * 0.115);
    const bodySize = Math.round(h * 0.072);
    const rightX = w - 16;
    const bulletX = w - 14;
    const textX = w - 34;

    // Left example mini-table
    const exX = 14;
    const exY = 18;
    const exW = Math.round(w * 0.21);
    const exH = Math.round(h * 0.44);
    const rowH = exH / 3;

    c.save();
    c.lineWidth = 2.5;
    c.strokeRect(exX, exY, exW, exH);
    c.beginPath();
    c.moveTo(exX, exY + rowH);
    c.lineTo(exX + exW, exY + rowH);
    c.moveTo(exX, exY + rowH * 2);
    c.lineTo(exX + exW, exY + rowH * 2);
    c.stroke();

    c.font = `700 ${Math.round(bodySize * 1.1)}px ${ctx.urduFontFamily}`;
    c.textAlign = "right";
    c.textBaseline = "middle";
    c.fillText("مثال", exX + exW + Math.round(w * 0.085), exY + rowH * 0.55);

    const exR = Math.max(9, bodySize * 0.36);
    c.font = `400 ${Math.round(bodySize * 0.92)}px ${ctx.urduFontFamily}`;
    c.fillText("(1) صحیح", exX + exW - 10, exY + rowH * 0.5);
    drawExampleBubble(exX + exR + 12, exY + rowH * 0.5, exR, "correct");

    c.fillText("(2) غلط", exX + exW - 10, exY + rowH * 1.5);
    drawExampleBubble(exX + exR + 12, exY + rowH * 1.5, exR, "cross");

    c.fillText("(3) غلط", exX + exW - 10, exY + rowH * 2.5);
    drawExampleBubble(exX + exR + 12, exY + rowH * 2.5, exR, "half");
    c.restore();

    // Right side Urdu instructions
    let y = titleSize * 0.95;
    c.textAlign = "right";
    c.textBaseline = "middle";
    c.font = `700 ${titleSize}px ${ctx.urduFontFamily}`;
    c.fillText("ہدایات", rightX, y);
    y += bodySize * 1.65;

    const drawBullet = (by: number) => {
      c.beginPath();
      c.arc(bulletX, by, Math.max(3, bodySize * 0.13), 0, Math.PI * 2);
      c.fill();
    };

    c.font = `400 ${bodySize}px ${ctx.urduFontFamily}`;
    drawBullet(y);
    c.fillText("اُمیدوار کو صرف نیلے یا کالے پین / مارکر استعمال کرنے کی اجازت ہے۔", textX, y);
    y += bodySize * 1.85;

    drawBullet(y);
    c.fillText("اس بات کا خاص خیال رکھیں کہ دائرہ مکمل پُر ہو اور سیاہی دائرے سے باہر نہ نکلے۔", textX, y);
    y += bodySize * 1.85;

    drawBullet(y);
    c.fillText("کاغذ کو موڑنا یا سٹیپل کرنا منع ہے۔", textX, y);
    y += bodySize * 1.85;

    drawBullet(y);
    c.fillText("دائروں کے اوپر دی گئی مخصوص جگہ پر Roll No. اور Paper Code لکھیئے اور نیچے دیئے گئے دائروں کو اس", textX, y);
    y += bodySize * 1.65;
    c.fillText("طرح پُر کریں کہ ہر خانے میں ایک ہندسہ آئے۔", textX, y);
    y += bodySize * 1.75;

    c.font = `700 ${Math.round(bodySize * 1.05)}px ${ctx.urduFontFamily}`;
    c.fillText("نوٹ:", rightX, y);
    c.font = `400 ${bodySize}px ${ctx.urduFontFamily}`;
    drawBullet(y + bodySize * 0.9);
    c.fillText("ایک سے زیادہ دائروں کو پُر کرنے / کاٹ کر پُر کرنے کی صورت میں مذکورہ جواب / رول نمبر / پیپر کوڈ غلط تصور ہوگا", textX - 24, y + bodySize * 0.9);
    c.fillText("جس کی تمام ذمہ داری طالب علم پر ہوگی۔", textX - 24, y + bodySize * 2.45);
  }

  const strip: RasterStrip = {
    dataUrl: canvas.toDataURL("image/png"),
    widthMm: targetWidthMm,
    heightMm: targetHeightMm,
  };
  ctx.stripCache.set(key, strip);
  return strip;
}

/**
 * Creates a pre-faded (~7% opacity) watermark PNG from the uploaded institute logo
 * so every page can stamp it reliably across all PDF viewers.
 */
async function createFadedLogoWatermark(
  logoDataUrl: string,
  logoWidth: number,
  logoHeight: number
): Promise<RasterStrip | null> {
  if (typeof document === "undefined") return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const srcW = img.naturalWidth || logoWidth || 256;
      const srcH = img.naturalHeight || logoHeight || 256;
      const maxPx = 420;
      const scale = Math.min(1, maxPx / Math.max(srcW, srcH));
      const w = Math.max(1, Math.round(srcW * scale));
      const h = Math.max(1, Math.round(srcH * scale));

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const c = canvas.getContext("2d");
      if (!c) {
        resolve(null);
        return;
      }

      c.clearRect(0, 0, w, h);
      c.globalAlpha = 0.08;
      c.drawImage(img, 0, 0, w, h);

      const maxMm = 92;
      const aspect = w / h;
      let widthMm = maxMm;
      let heightMm = maxMm / aspect;
      if (heightMm > maxMm) {
        heightMm = maxMm;
        widthMm = maxMm * aspect;
      }

      resolve({
        dataUrl: canvas.toDataURL("image/png"),
        widthMm,
        heightMm,
      });
    };
    img.onerror = () => resolve(null);
    img.src = logoDataUrl;
  });
}

function createFadedUrduWatermark(
  ctx: PdfRenderContext,
  text: string
): RasterStrip | null {
  if (typeof document === "undefined") return null;

  const size = 680;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext("2d");
  if (!c) return null;

  c.clearRect(0, 0, size, size);
  c.translate(size / 2, size / 2);
  c.rotate(-Math.PI / 4);
  c.fillStyle = "rgba(180, 180, 180, 0.16)";
  c.font = `700 68px ${ctx.urduFontFamily}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.direction = "rtl";
  c.fillText(text, 0, 0, size * 0.92);

  return {
    dataUrl: canvas.toDataURL("image/png"),
    widthMm: 135,
    heightMm: 135,
  };
}

function drawWatermark(ctx: PdfRenderContext) {
  const { doc, config, isInstitute } = ctx;

  if (isInstitute && ctx.fadedLogoWatermark) {
    const wm = ctx.fadedLogoWatermark;
    doc.addImage(
      wm.dataUrl,
      "PNG",
      (PAGE_W - wm.widthMm) / 2,
      (PAGE_H - wm.heightMm) / 2 + 4,
      wm.widthMm,
      wm.heightMm,
      "wm-logo",
      "FAST"
    );
    return;
  }

  if (isInstitute && ctx.fadedUrduWatermark) {
    const wm = ctx.fadedUrduWatermark;
    doc.addImage(
      wm.dataUrl,
      "PNG",
      (PAGE_W - wm.widthMm) / 2,
      (PAGE_H - wm.heightMm) / 2 + 4,
      wm.widthMm,
      wm.heightMm,
      "wm-urdu",
      "FAST"
    );
    return;
  }

  const label = isInstitute
    ? config.instituteName.trim() || "paperwala.world"
    : "paperwala.world";

  doc.saveGraphicsState();
  doc.setTextColor(238, 238, 238);
  const fontSize = label.length > 26 ? 30 : label.length > 18 ? 38 : 48;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(fontSize);
  doc.text(label, PAGE_W / 2, PAGE_H / 2 + 12, {
    align: "center",
    angle: 45,
  });
  doc.restoreGraphicsState();
}

function drawDiamondLine(
  doc: jsPDF,
  x1: number,
  x2: number,
  y: number,
  rgb: [number, number, number],
  diamondAt: "left" | "right"
) {
  if (x2 <= x1 + 3) return;
  doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
  doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  doc.setLineWidth(0.35);

  const d = 1.0;
  if (diamondAt === "right") {
    doc.line(x1, y, x2 - d * 2, y);
    const cx = x2 - d;
    doc.triangle(cx, y - d, cx + d, y, cx, y + d, "F");
    doc.triangle(cx, y - d, cx - d, y, cx, y + d, "F");
  } else {
    doc.line(x1 + d * 2, y, x2, y);
    const cx = x1 + d;
    doc.triangle(cx, y - d, cx + d, y, cx, y + d, "F");
    doc.triangle(cx, y - d, cx - d, y, cx, y + d, "F");
  }
}

/**
 * Draws the shared header on every page and returns the Y coordinate where
 * page body content may safely begin.
 */
function drawHeader(ctx: PdfRenderContext, pageNum: number): number {
  const { doc, config, isInstitute, primaryRgb, accentRgb, combinedPhones } = ctx;
  const isTitlePage = pageNum === 1;

  if (!isInstitute) {
    const maroon: [number, number, number] = [122, 31, 43];

    if (isTitlePage) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(17, 17, 17);
      doc.text("STUDENTS' PRACTICE E-SHEET", PAGE_W / 2, 21, { align: "center" });

      // Pill badge
      const pillW = 128;
      const pillH = 6.2;
      const pillX = (PAGE_W - pillW) / 2;
      const pillY = 25;
      const midX = pillX + pillW / 2;

      doc.setFillColor(maroon[0], maroon[1], maroon[2]);
      doc.roundedRect(pillX, pillY, pillW / 2 + 2, pillH, 3.1, 3.1, "F");
      doc.setFillColor(255, 255, 255);
      doc.rect(midX, pillY, pillW / 2, pillH, "F");
      doc.setDrawColor(maroon[0], maroon[1], maroon[2]);
      doc.setLineWidth(0.35);
      doc.roundedRect(pillX, pillY, pillW, pillH, 3.1, 3.1, "S");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.2);
      doc.setTextColor(255, 255, 255);
      doc.text("FOR ALL PUNJAB BOARDS", pillX + pillW * 0.25, pillY + 4.3, {
        align: "center",
      });
      doc.setTextColor(maroon[0], maroon[1], maroon[2]);
      doc.text("MATRIC & INTER", pillX + pillW * 0.75, pillY + 4.3, {
        align: "center",
      });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(45, 45, 45);
      doc.text(
        "Matric  •  Intermediate  •  Annual & Supplementary Examinations",
        PAGE_W / 2,
        36.2,
        { align: "center" }
      );
      return 41;
    }

    // Compact practice header for Pages 2-34
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14.5);
    doc.setTextColor(17, 17, 17);
    doc.text("STUDENTS' PRACTICE E-SHEET", PAGE_W / 2, 13.8, { align: "center" });

    const pillW = 94;
    const pillH = 4.6;
    const pillX = (PAGE_W - pillW) / 2;
    const pillY = 16.2;
    const midX = pillX + pillW / 2;

    doc.setFillColor(maroon[0], maroon[1], maroon[2]);
    doc.roundedRect(pillX, pillY, pillW / 2 + 1.5, pillH, 2.3, 2.3, "F");
    doc.setFillColor(255, 255, 255);
    doc.rect(midX, pillY, pillW / 2, pillH, "F");
    doc.setDrawColor(maroon[0], maroon[1], maroon[2]);
    doc.setLineWidth(0.3);
    doc.roundedRect(pillX, pillY, pillW, pillH, 2.3, 2.3, "S");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.6);
    doc.setTextColor(255, 255, 255);
    doc.text("FOR ALL PUNJAB BOARDS", pillX + pillW * 0.25, pillY + 3.25, {
      align: "center",
    });
    doc.setTextColor(maroon[0], maroon[1], maroon[2]);
    doc.text("MATRIC & INTER", pillX + pillW * 0.75, pillY + 3.25, {
      align: "center",
    });

    if (pageNum === 3) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(45, 45, 45);
      doc.text(
        "Matric  •  Intermediate  •  Annual & Supplementary Examinations",
        PAGE_W / 2,
        24.6,
        { align: "center" }
      );
      return 27.5;
    }

    return 23.5;
  }

  // ---- Institute Mode Header ----
  const instName = config.instituteName.trim() || "INSTITUTE PRACTICE E-SHEET";
  const address = config.address.trim();
  const isUrduName = hasUrduScript(instName);
  const hasLogo = Boolean(config.logoDataUrl);

  if (isTitlePage) {
    let logoRightX = MARGIN_X;
    if (hasLogo && config.logoDataUrl) {
      const maxBox = 17;
      const ratio =
        config.logoWidth > 0 && config.logoHeight > 0
          ? config.logoWidth / config.logoHeight
          : 1;
      let drawW = maxBox;
      let drawH = maxBox / ratio;
      if (drawH > maxBox) {
        drawH = maxBox;
        drawW = maxBox * ratio;
      }
      const lx = MARGIN_X;
      const ly = 8.5 + (maxBox - drawH) / 2;
      doc.addImage(config.logoDataUrl, "PNG", lx, ly, drawW, drawH, "inst-logo", "FAST");
      logoRightX = lx + drawW + 4;
    }

    const textCenterX = hasLogo ? (logoRightX + (PAGE_W - MARGIN_X)) / 2 : PAGE_W / 2;
    const maxTextW = hasLogo ? PAGE_W - MARGIN_X - logoRightX - 2 : PAGE_W - MARGIN_X * 2;

    let cursorY = 16.5;

    if (isUrduName) {
      const theme = getThemeById(config.themeId);
      const strip = renderTextStrip(ctx, `inst-name-p1-${instName}`, instName, {
        fontSizePt: instName.length > 34 ? 17 : 21,
        color: theme.primary,
        bold: true,
        maxWidthMm: maxTextW,
        rtl: true,
      });
      if (strip) {
        doc.addImage(
          strip.dataUrl,
          "PNG",
          textCenterX - strip.widthMm / 2,
          6.5,
          strip.widthMm,
          strip.heightMm,
          "inst-name-p1",
          "FAST"
        );
        cursorY = Math.max(19.5, 6.5 + strip.heightMm + 1.5);
      }
    } else {
      const upperName = instName.toUpperCase();
      const nameSize =
        upperName.length > 44 ? 13 : upperName.length > 30 ? 16 : 20.5;
      doc.setFont("times", "bold");
      doc.setFontSize(nameSize);
      doc.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
      const lines = doc.splitTextToSize(upperName, maxTextW).slice(0, 2) as string[];
      if (lines.length === 1) {
        doc.text(lines[0], textCenterX, 16.5, { align: "center" });
        cursorY = 22;
      } else {
        doc.text(lines[0], textCenterX, 13.8, { align: "center" });
        doc.text(lines[1], textCenterX, 19.6, { align: "center" });
        cursorY = 24;
      }
    }

    // Address & phone decorative line
    const hasAddr = address.length > 0;
    const hasPhone = combinedPhones.length > 0;
    if (hasAddr || hasPhone) {
      const oneLine = hasAddr && hasPhone && address.length + combinedPhones.length < 58;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.2);
      doc.setTextColor(55, 55, 55);

      if (oneLine || (hasAddr && !hasPhone) || (!hasAddr && hasPhone)) {
        const contactLine =
          hasAddr && hasPhone
            ? `${address}   |   ${combinedPhones}`
            : hasAddr
            ? address
            : combinedPhones;

        if (hasUrduScript(contactLine)) {
          const cStrip = renderTextStrip(ctx, `contact-p1-${contactLine}`, contactLine, {
            fontSizePt: 8.5,
            color: "#373737",
            maxWidthMm: maxTextW - 14,
            rtl: true,
          });
          if (cStrip) {
            doc.addImage(
              cStrip.dataUrl,
              "PNG",
              textCenterX - cStrip.widthMm / 2,
              cursorY - cStrip.heightMm * 0.6,
              cStrip.widthMm,
              cStrip.heightMm,
              "contact-p1",
              "FAST"
            );
          }
        } else {
          doc.text(contactLine, textCenterX, cursorY, { align: "center" });
          const textW = doc.getTextWidth(contactLine);
          const leftEnd = textCenterX - textW / 2 - 2.5;
          const rightStart = textCenterX + textW / 2 + 2.5;
          const lineSpan = 16;
          drawDiamondLine(
            doc,
            Math.max(MARGIN_X + 6, leftEnd - lineSpan),
            leftEnd,
            cursorY - 0.9,
            accentRgb,
            "right"
          );
          drawDiamondLine(
            doc,
            rightStart,
            Math.min(PAGE_W - MARGIN_X - 6, rightStart + lineSpan),
            cursorY - 0.9,
            accentRgb,
            "left"
          );
        }
        cursorY += 4.2;
      } else {
        // Two lines: address on top, phone below
        if (hasUrduScript(address)) {
          const aStrip = renderTextStrip(ctx, `addr-p1-${address}`, address, {
            fontSizePt: 8,
            color: "#373737",
            maxWidthMm: maxTextW - 8,
            rtl: true,
          });
          if (aStrip) {
            doc.addImage(
              aStrip.dataUrl,
              "PNG",
              textCenterX - aStrip.widthMm / 2,
              cursorY - aStrip.heightMm * 0.55,
              aStrip.widthMm,
              aStrip.heightMm,
              "addr-p1",
              "FAST"
            );
          }
        } else {
          doc.text(address, textCenterX, cursorY, { align: "center" });
        }
        cursorY += 3.8;
        doc.text(combinedPhones, textCenterX, cursorY, { align: "center" });
        cursorY += 3.8;
      }
    } else {
      cursorY += 2.2;
    }

    // Double horizontal rule (accent thick + primary thin)
    const ruleY = Math.max(26.5, cursorY);
    doc.setFillColor(accentRgb[0], accentRgb[1], accentRgb[2]);
    doc.rect(MARGIN_X, ruleY, PAGE_W - MARGIN_X * 2, 0.95, "F");
    doc.setDrawColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
    doc.setLineWidth(0.35);
    doc.line(MARGIN_X, ruleY + 1.65, PAGE_W - MARGIN_X, ruleY + 1.65);

    // Title block beneath double rule
    doc.setFont("times", "bold");
    doc.setFontSize(14);
    doc.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
    doc.text("PRACTICE E-SHEET", PAGE_W / 2, ruleY + 7.2, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.2);
    doc.setTextColor(accentRgb[0], accentRgb[1], accentRgb[2]);
    doc.text(
      "(E-Sheet Pattern  •  Matric & Inter  •  All Punjab Boards)",
      PAGE_W / 2,
      ruleY + 11.4,
      { align: "center" }
    );

    doc.setDrawColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
    doc.setLineWidth(0.25);
    doc.line(PAGE_W / 2 - 36, ruleY + 13.2, PAGE_W / 2 + 36, ruleY + 13.2);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.6);
    doc.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
    doc.text(
      "PRACTICE SHEET FOR ANNUAL EXAMINATION 2027",
      PAGE_W / 2,
      ruleY + 16.8,
      { align: "center" }
    );

    return ruleY + 19.5;
  }

  // Compact institute header on Pages 2-34
  let logoRightX = MARGIN_X;
  if (hasLogo && config.logoDataUrl) {
    const maxBox = 11.5;
    const ratio =
      config.logoWidth > 0 && config.logoHeight > 0
        ? config.logoWidth / config.logoHeight
        : 1;
    let drawW = maxBox;
    let drawH = maxBox / ratio;
    if (drawH > maxBox) {
      drawH = maxBox;
      drawW = maxBox * ratio;
    }
    const lx = MARGIN_X;
    const ly = 6.5 + (maxBox - drawH) / 2;
    doc.addImage(config.logoDataUrl, "PNG", lx, ly, drawW, drawH, "inst-logo", "FAST");
    logoRightX = lx + drawW + 3;
  }

  const textCenterX = hasLogo ? (logoRightX + (PAGE_W - MARGIN_X)) / 2 : PAGE_W / 2;
  const maxTextW = hasLogo ? PAGE_W - MARGIN_X - logoRightX - 2 : PAGE_W - MARGIN_X * 2;

  if (isUrduName) {
    const theme = getThemeById(config.themeId);
    const strip = renderTextStrip(ctx, `inst-name-compact-${instName}`, instName, {
      fontSizePt: 13.5,
      color: theme.primary,
      bold: true,
      maxWidthMm: maxTextW,
      rtl: true,
    });
    if (strip) {
      doc.addImage(
        strip.dataUrl,
        "PNG",
        textCenterX - strip.widthMm / 2,
        5.5,
        strip.widthMm,
        strip.heightMm,
        "inst-name-compact",
        "FAST"
      );
    }
  } else {
    const upperName = instName.toUpperCase();
    const compactSize = upperName.length > 44 ? 10 : upperName.length > 32 ? 11.5 : 13;
    doc.setFont("times", "bold");
    doc.setFontSize(compactSize);
    doc.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
    const singleLine = doc.splitTextToSize(upperName, maxTextW)[0] as string;
    doc.text(singleLine, textCenterX, 12.2, { align: "center" });
  }

  const compactContact = [address, combinedPhones].filter(Boolean).join("  |  ");
  if (compactContact) {
    if (hasUrduScript(compactContact)) {
      const strip = renderTextStrip(ctx, `contact-compact-${compactContact}`, compactContact, {
        fontSizePt: 7,
        color: "#444444",
        maxWidthMm: maxTextW,
        rtl: true,
      });
      if (strip) {
        doc.addImage(
          strip.dataUrl,
          "PNG",
          textCenterX - strip.widthMm / 2,
          13.2,
          strip.widthMm,
          strip.heightMm,
          "contact-compact",
          "FAST"
        );
      }
    } else {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(70, 70, 70);
      const clipped = doc.splitTextToSize(compactContact, maxTextW)[0] as string;
      doc.text(clipped, textCenterX, 16.6, { align: "center" });
    }
  }

  // Compact double rule
  const ruleY = 18.8;
  doc.setFillColor(accentRgb[0], accentRgb[1], accentRgb[2]);
  doc.rect(MARGIN_X, ruleY, PAGE_W - MARGIN_X * 2, 0.7, "F");
  doc.setDrawColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
  doc.setLineWidth(0.28);
  doc.line(MARGIN_X, ruleY + 1.25, PAGE_W - MARGIN_X, ruleY + 1.25);

  return pageNum === 3 ? 25.5 : 23.5;
}

function drawFooter(ctx: PdfRenderContext, pageNum: number) {
  const { doc, config, isInstitute, primaryRgb, accentRgb } = ctx;

  if (!isInstitute) {
    const maroon: [number, number, number] = [122, 31, 43];
    const lineY = 285.2;

    doc.setDrawColor(maroon[0], maroon[1], maroon[2]);
    doc.setLineWidth(0.3);
    doc.line(18, lineY, 61, lineY);
    doc.line(149, lineY, 192, lineY);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(maroon[0], maroon[1], maroon[2]);
    doc.text("THIS E-SHEET IS FOR STUDENTS' PRACTICE ONLY", PAGE_W / 2, lineY + 1, {
      align: "center",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(80, 80, 80);
    doc.text(
      `Not an official document of any Board  |  Free download: paperwala.world  |  Page ${pageNum} of ${TOTAL_PAGES}`,
      PAGE_W / 2,
      290.2,
      { align: "center" }
    );
    return;
  }

  const instName = config.instituteName.trim() || "Practice E-Sheet";
  doc.setDrawColor(accentRgb[0], accentRgb[1], accentRgb[2]);
  doc.setLineWidth(0.3);
  doc.line(MARGIN_X, 284.5, PAGE_W - MARGIN_X, 284.5);

  if (hasUrduScript(instName)) {
    const pageLabel = `Page ${pageNum} of ${TOTAL_PAGES}`;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
    doc.text(pageLabel, PAGE_W - MARGIN_X, 289.5, { align: "right" });

    const strip = renderTextStrip(ctx, `footer-urdu-${instName}`, instName, {
      fontSizePt: 8,
      color: getThemeById(config.themeId).primary,
      bold: false,
      maxWidthMm: 120,
      rtl: true,
    });
    if (strip) {
      doc.addImage(
        strip.dataUrl,
        "PNG",
        MARGIN_X,
        285.2,
        strip.widthMm,
        strip.heightMm,
        "footer-urdu",
        "FAST"
      );
    }
  } else {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
    doc.text(`${instName}  |  Page ${pageNum} of ${TOTAL_PAGES}`, PAGE_W / 2, 289.5, {
      align: "center",
    });
  }
}

/**
 * Draws a single OMR bubble circle with a centered label inside.
 */
function drawBubble(
  doc: jsPDF,
  cx: number,
  cy: number,
  r: number,
  label: string,
  options?: {
    strokeGray?: number;
    textGray?: number;
    fontSize?: number;
    bold?: boolean;
  }
) {
  const strokeGray = options?.strokeGray ?? 120;
  const textGray = options?.textGray ?? 105;
  const fontSize = options?.fontSize ?? 6.2;

  doc.setDrawColor(strokeGray, strokeGray, strokeGray);
  doc.setLineWidth(0.24);
  doc.circle(cx, cy, r, "S");

  doc.setFont("helvetica", options?.bold ? "bold" : "normal");
  doc.setFontSize(fontSize);
  doc.setTextColor(textGray, textGray, textGray);
  doc.text(label, cx, cy + fontSize * 0.125, { align: "center" });
}

/**
 * Draws a small example bubble icon (filled, crossed, or half-filled) for instructions.
 */
function drawExampleBubbleIcon(
  doc: jsPDF,
  cx: number,
  cy: number,
  r: number,
  kind: "correct" | "cross" | "half"
) {
  doc.setDrawColor(17, 17, 17);
  doc.setFillColor(17, 17, 17);
  doc.setLineWidth(0.28);

  if (kind === "correct") {
    doc.circle(cx, cy, r, "FD");
  } else if (kind === "cross") {
    doc.circle(cx, cy, r, "S");
    const d = r * 0.72;
    doc.line(cx - d, cy - d, cx + d, cy + d);
    doc.line(cx + d, cy - d, cx - d, cy + d);
  } else {
    doc.circle(cx, cy, r, "S");
    // Approximate right-half fill using clipped polygon segments
    const steps = 10;
    const lines: [number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / steps;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) {
        lines.push([px, py]);
      } else {
        const prevA = -Math.PI / 2 + (Math.PI * (i - 1)) / steps;
        const prevX = cx + Math.cos(prevA) * r;
        const prevY = cy + Math.sin(prevA) * r;
        lines.push([px - prevX, py - prevY]);
      }
    }
    const start = lines[0];
    doc.lines(lines.slice(1), start[0], start[1], [1, 1], "F", true);
  }
}

/**
 * Draws a multi-column 0-9 OMR grid (Roll No., Paper Code, Sub-Examiner Board I.D).
 */
function drawOmrDigitGrid(
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  cols: number,
  titleLines: string[],
  headerH: number,
  writeBoxH: number,
  bubbleRadius: number
) {
  doc.setDrawColor(17, 17, 17);
  doc.setLineWidth(0.38);
  doc.rect(x, y, width, height, "S");

  // Header divider
  doc.line(x, y + headerH, x + width, y + headerH);
  // Write-in boxes divider
  const boxBottomY = y + headerH + writeBoxH;
  doc.line(x, boxBottomY, x + width, boxBottomY);

  // Title text
  doc.setFont("helvetica", "bold");
  doc.setFontSize(titleLines.length > 1 ? 7.6 : 8.2);
  doc.setTextColor(17, 17, 17);
  if (titleLines.length === 1) {
    doc.text(titleLines[0], x + width / 2, y + headerH * 0.68, { align: "center" });
  } else {
    doc.text(titleLines[0], x + width / 2, y + headerH * 0.42, { align: "center" });
    doc.text(titleLines[1], x + width / 2, y + headerH * 0.82, { align: "center" });
  }

  // Write-in column separators
  const colW = width / cols;
  doc.setLineWidth(0.3);
  for (let c = 1; c < cols; c++) {
    const cx = x + c * colW;
    doc.line(cx, y + headerH, cx, boxBottomY);
  }

  // 10 rows (0-9)
  const gridH = height - headerH - writeBoxH;
  const rowStep = gridH / 10;
  for (let r = 0; r < 10; r++) {
    const cy = boxBottomY + rowStep * (r + 0.5);
    for (let c = 0; c < cols; c++) {
      const cx = x + colW * (c + 0.5);
      drawBubble(doc, cx, cy, bubbleRadius, String(r), {
        strokeGray: 135,
        textGray: 115,
        fontSize: bubbleRadius * 3.1,
      });
    }
  }
}

/**
 * Draws the shared English INSTRUCTIONS block used on Page 1 and Page 3.
 */
function drawEnglishInstructionsBox(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  options: { dashed?: boolean; compact?: boolean }
) {
  doc.setDrawColor(17, 17, 17);
  doc.setLineWidth(options.dashed ? 0.3 : 0.42);
  if (options.dashed) {
    doc.setLineDashPattern([1.2, 1.0], 0);
  }
  doc.rect(x, y, w, h, "S");
  if (options.dashed) {
    doc.setLineDashPattern([], 0);
  }

  const compact = Boolean(options.compact);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(compact ? 11 : 12);
  doc.setTextColor(17, 17, 17);
  doc.text("INSTRUCTIONS", x + w / 2, y + (compact ? 5.2 : 6.2), { align: "center" });

  const fontSize = compact ? 7.3 : 7.8;
  const lineH = compact ? 3.55 : 4.25;
  const bx = x + 3.2;
  const tx = x + 6.2;
  let cy = y + (compact ? 9.5 : 11.4);

  const drawDot = (dy: number) => {
    doc.setFillColor(17, 17, 17);
    doc.circle(bx, dy - 0.9, 0.75, "F");
  };

  doc.setFont("helvetica", "normal");
  doc.setFontSize(fontSize);

  drawDot(cy);
  doc.text("Use BLUE/BLACK ball pen or marker ONLY.", tx, cy);
  cy += lineH;

  drawDot(cy);
  doc.text("Fill/Shade the circle completely.", tx, cy);
  cy += lineH;

  // Example line with vector bubbles
  drawDot(cy);
  doc.text("EXAMPLE  (I) CORRECT", tx, cy);
  const bR = 1.45;
  drawExampleBubbleIcon(doc, tx + (compact ? 35 : 37.5), cy - 0.9, bR, "correct");
  doc.text("(II) INCORRECT", tx + (compact ? 39.5 : 42.5), cy);
  drawExampleBubbleIcon(doc, tx + (compact ? 64 : 68.5), cy - 0.9, bR, "cross");
  doc.text("(III) INCORRECT", tx + (compact ? 68.5 : 73.5), cy);
  drawExampleBubbleIcon(doc, tx + (compact ? 94 : 100.5), cy - 0.9, bR, "half");
  cy += lineH;

  drawDot(cy);
  const foldLines = doc.splitTextToSize(
    "Folding, Stapling, Cutting and putting unnecessary signs and identification on the sheet is strictly NOT allowed.",
    w - 9
  ) as string[];
  for (const line of foldLines) {
    doc.text(line, tx, cy);
    cy += lineH * 0.92;
  }
  cy += 0.5;

  drawDot(cy);
  const codeLines = doc.splitTextToSize(
    "Please write the Roll No. Paper Code in the space allocated above the circles and carefully fill/shade the circles.",
    w - 9
  ) as string[];
  for (const line of codeLines) {
    doc.text(line, tx, cy);
    cy += lineH * 0.92;
  }

  cy += compact ? 1.0 : 1.8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(compact ? 6.9 : 7.3);
  const discLines = doc.splitTextToSize(
    "DISCLAIMER: IN CASE OF INCOMPLETE/CANCELLATION/MULTIPLE FILLING OF CIRCLES, THE ANSWER SHALL BE DECLARED AS WRONG.",
    w - 5.5
  ) as string[];
  for (const line of discLines) {
    doc.text(line, x + 2.8, cy);
    cy += compact ? 3.2 : 3.6;
  }
}

function drawPage1Title(ctx: PdfRenderContext) {
  const { doc } = ctx;
  drawWatermark(ctx);
  const headerBottom = drawHeader(ctx, 1);

  // Subject line
  const subjectY = Math.max(55, headerBottom + 7);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(17, 17, 17);
  doc.text("Subject:", 58, subjectY);
  doc.setDrawColor(17, 17, 17);
  doc.setLineWidth(0.35);
  doc.line(79, subjectY + 0.8, 192, subjectY + 0.8);

  // Date boxes & Morning/Evening bubbles (top right above OMR)
  const dateY = Math.max(82, subjectY + 23);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text("Date:", 76, dateY + 4.5);

  const dateLabels = ["D", "D", "M", "M", "Y", "Y", "Y", "Y"];
  const boxX0 = 87;
  const boxW = 5.2;
  const boxH = 6.6;
  doc.setFontSize(7.5);
  doc.setLineWidth(0.3);
  for (let i = 0; i < 8; i++) {
    const bx = boxX0 + i * boxW;
    doc.text(dateLabels[i], bx + boxW / 2, dateY - 1.2, { align: "center" });
    doc.rect(bx, dateY, boxW, boxH, "S");
  }

  // Morning / Evening bubbles
  const shiftX = boxX0 + 8 * boxW + 3;
  doc.setFontSize(7.5);
  doc.text("Morning", shiftX, dateY + 2.2);
  drawBubble(doc, shiftX + 14.5, dateY + 1.3, 1.9, "M", {
    strokeGray: 25,
    textGray: 25,
    fontSize: 5.5,
    bold: true,
  });
  doc.text("Evening", shiftX, dateY + 6.4);
  drawBubble(doc, shiftX + 14.5, dateY + 5.5, 1.9, "E", {
    strokeGray: 25,
    textGray: 25,
    fontSize: 5.5,
    bold: true,
  });

  // Left vertical sidebar strip
  const sbX = 24;
  const sbY = dateY + 13;
  const sbW = 26.5;
  const sbH = 138;
  doc.setDrawColor(17, 17, 17);
  doc.setLineWidth(0.4);
  doc.rect(sbX, sbY, sbW, sbH, "S");

  const sbRowLines = [9, 31, 49, 67, 85, 103, 113];
  for (const offset of sbRowLines) {
    doc.line(sbX, sbY + offset, sbX + sbW, sbY + offset);
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(17, 17, 17);
  doc.text("Date", sbX + sbW / 2, sbY + 6.2, { align: "center" });

  const sidebarItems: { label: string; code: string; offsetY: number }[] = [
    { label: "Matric", code: "M", offsetY: 37.5 },
    { label: "Inter", code: "I", offsetY: 45 },
    { label: "Part 1", code: "1", offsetY: 55.5 },
    { label: "Part 2", code: "2", offsetY: 63 },
    { label: "Annual", code: "A", offsetY: 73.5 },
    { label: "Supply", code: "S", offsetY: 81 },
    { label: "Morning", code: "M", offsetY: 91.5 },
    { label: "Evening", code: "E", offsetY: 99 },
  ];

  doc.setFontSize(8.5);
  for (const item of sidebarItems) {
    doc.text(item.label, sbX + 3, sbY + item.offsetY);
    drawBubble(doc, sbX + sbW - 4.8, sbY + item.offsetY - 1.1, 2.0, item.code, {
      strokeGray: 20,
      textGray: 20,
      fontSize: 5.6,
      bold: true,
    });
  }

  doc.setFontSize(10);
  doc.text("Subject", sbX + sbW / 2, sbY + 109.5, { align: "center" });

  // Center OMR Grids: Roll No. (6 cols) & Paper Code (4 cols)
  const omrY = dateY + 11.5;
  const omrH = 56;
  drawOmrDigitGrid(doc, 74.5, omrY, 30, omrH, 6, ["Roll No."], 5.2, 6.6, 1.75);
  drawOmrDigitGrid(doc, 108, omrY, 20.5, omrH, 4, ["Paper Code"], 5.2, 6.6, 1.75);

  // Right column Urdu ہدایات
  const urduBlock = renderUrduInstructionsBlock(ctx, "page1", 62, 66);
  if (urduBlock) {
    doc.addImage(
      urduBlock.dataUrl,
      "PNG",
      133,
      dateY + 3,
      urduBlock.widthMm,
      urduBlock.heightMm,
      "p1-urdu",
      "FAST"
    );
  }

  // Lower-right INSTRUCTIONS box
  const instY = omrY + omrH + 6;
  const instH = 51;
  drawEnglishInstructionsBox(doc, 77, instY, 117, instH, {
    dashed: false,
    compact: false,
  });

  // Candidate Details Table
  const tblY = instY + instH;
  const rowH = 12.6;
  const fields = [
    "Name:",
    "Father's Name:",
    "Roll Number (in words):",
    "Signature of Candidate:",
  ];
  doc.setDrawColor(17, 17, 17);
  doc.setLineWidth(0.42);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(17, 17, 17);

  for (let i = 0; i < fields.length; i++) {
    const ry = tblY + i * rowH;
    doc.rect(77, ry, 117, rowH, "S");
    doc.text(fields[i], 80, ry + 4.6);
  }

  // Signature of Deputy Superintendent box
  const dsY = tblY + fields.length * rowH;
  doc.rect(91, dsY, 88, 10.5, "S");
  doc.text("Signature of Deputy Superintendent:", 93, dsY + 4.3);

  drawFooter(ctx, 1);
}

function drawBlankDoNotWritePage(ctx: PdfRenderContext, pageNum: number) {
  const { doc } = ctx;
  drawWatermark(ctx);
  drawHeader(ctx, pageNum);

  doc.saveGraphicsState();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.setTextColor(200, 200, 200);
  doc.text("DO NOT WRITE ON THIS PAGE", PAGE_W / 2, PAGE_H / 2 + 6, {
    align: "center",
    angle: 45,
  });
  doc.restoreGraphicsState();

  drawFooter(ctx, pageNum);
}

function drawPage3McqAndAward(ctx: PdfRenderContext) {
  const { doc } = ctx;
  drawWatermark(ctx);
  const topY = drawHeader(ctx, 3);

  // Top-left English INSTRUCTIONS (dashed)
  const leftX = 16;
  const leftW = 109;
  const engH = 42;
  drawEnglishInstructionsBox(doc, leftX, topY, leftW, engH, {
    dashed: true,
    compact: true,
  });

  // Top-left Urdu ہدایات (dashed)
  const urduBoxY = topY + engH + 2;
  const urduBoxH = 40;
  doc.setDrawColor(17, 17, 17);
  doc.setLineWidth(0.3);
  doc.setLineDashPattern([1.2, 1.0], 0);
  doc.rect(leftX, urduBoxY, leftW, urduBoxH, "S");
  doc.setLineDashPattern([], 0);

  const urduStrip = renderUrduInstructionsBlock(
    ctx,
    "page3",
    leftW - 2,
    urduBoxH - 2
  );
  if (urduStrip) {
    doc.addImage(
      urduStrip.dataUrl,
      "PNG",
      leftX + 1,
      urduBoxY + 1,
      urduStrip.widthMm,
      urduStrip.heightMm,
      "p3-urdu",
      "FAST"
    );
  }

  // Top-right OMR grids: Paper Code (4 cols) & Sub-Examiner Board I.D (6 cols)
  const omrTotalH = engH + 2 + urduBoxH;
  drawOmrDigitGrid(
    doc,
    129,
    topY,
    27,
    omrTotalH,
    4,
    ["Paper Code"],
    9.5,
    9.5,
    1.95
  );
  drawOmrDigitGrid(
    doc,
    160,
    topY,
    35,
    omrTotalH,
    6,
    ["Sub-Examiner", "Board I.D"],
    9.5,
    9.5,
    1.85
  );

  // Middle: MCQs RESPONSE PART
  const mcqTitleY = topY + omrTotalH + 10.5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(17, 17, 17);
  doc.text("MCQs RESPONSE PART", 38, mcqTitleY);

  doc.setFontSize(6.6);
  doc.text("(TO BE FILLED BY THE STUDENT)", 92, mcqTitleY - 0.5);

  const studentUrdu = renderTextStrip(ctx, "mcq-student-urdu", URDU_MCQ_STUDENT, {
    fontSizePt: 9,
    color: "#111111",
    bold: true,
    maxWidthMm: 36,
    rtl: true,
  });
  if (studentUrdu) {
    doc.addImage(
      studentUrdu.dataUrl,
      "PNG",
      138,
      mcqTitleY - studentUrdu.heightMm * 0.65,
      studentUrdu.widthMm,
      studentUrdu.heightMm,
      "mcq-student-urdu",
      "FAST"
    );
  }

  // Banner box
  const bannerY = mcqTitleY + 3.2;
  const gridW = 179;
  doc.setDrawColor(17, 17, 17);
  doc.setLineWidth(0.35);
  doc.rect(leftX, bannerY, gridW, 6.2, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.2);
  doc.setTextColor(17, 17, 17);
  doc.text(
    "PLEASE CAREFULLY READ THE QUESTIONS AND FILL THE ANSWER CORRECTLY",
    leftX + gridW / 2,
    bannerY + 4.3,
    { align: "center" }
  );

  // 24 MCQs: 4 columns x 6 rows
  const mcqGridY = bannerY + 6.2;
  const mcqGridH = 44.5;
  doc.rect(leftX, mcqGridY, gridW, mcqGridH, "S");

  const colBlockW = gridW / 4;
  const rowStep = mcqGridH / 6;
  const options = ["A", "B", "C", "D"];

  for (let col = 0; col < 4; col++) {
    const colX = leftX + col * colBlockW;
    if (col > 0) {
      doc.setDrawColor(17, 17, 17);
      doc.setLineWidth(0.32);
      doc.line(colX, mcqGridY, colX, mcqGridY + mcqGridH);
    }

    for (let row = 0; row < 6; row++) {
      const qNum = col * 6 + row + 1;
      const cy = mcqGridY + rowStep * (row + 0.5);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(17, 17, 17);
      doc.text(`${qNum}.`, colX + 2.2, cy + 0.9);

      for (let o = 0; o < 4; o++) {
        const bx = colX + 12.2 + o * 8.6;
        drawBubble(doc, bx, cy, 2.15, options[o], {
          strokeGray: 95,
          textGray: 55,
          fontSize: 6.4,
          bold: true,
        });
      }
    }
  }

  // Bottom: AWARD SHEET
  const awardY = mcqGridY + mcqGridH + 5.5;
  const awardH = 74;
  doc.setDrawColor(17, 17, 17);
  doc.setLineWidth(0.38);
  doc.rect(leftX, awardY, gridW, awardH, "S");

  const awardHeadingY = awardY + 7.2;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(17, 17, 17);
  doc.text("AWARD SHEET", 38, awardHeadingY);

  doc.setFontSize(6.8);
  doc.text("(FOR OFFICIAL USE IN MARKING CENTRE)", 78, awardHeadingY - 0.5);

  const examinerUrdu = renderTextStrip(
    ctx,
    "award-examiner-urdu",
    URDU_AWARD_EXAMINER,
    {
      fontSizePt: 9,
      color: "#111111",
      bold: true,
      maxWidthMm: 36,
      rtl: true,
    }
  );
  if (examinerUrdu) {
    doc.addImage(
      examinerUrdu.dataUrl,
      "PNG",
      141,
      awardHeadingY - examinerUrdu.heightMm * 0.65,
      examinerUrdu.widthMm,
      examinerUrdu.heightMm,
      "award-examiner-urdu",
      "FAST"
    );
  }

  // 10 columns: MCQs, Q2..Q9 (2-digit) + Total (3-digit)
  const awardCols: { label: string; digits: 2 | 3 }[] = [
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

  const colStartX = leftX + 4.5;
  const colY = awardY + 10.5;
  const colH = 60;
  const stdColW = 14.5;
  const totalColW = 19.6;
  const colGap = 2.1;

  const titleH = 5.2;
  const marksH = 4.2;
  const writeH = 5.4;

  let curX = colStartX;
  for (const col of awardCols) {
    const cw = col.digits === 3 ? totalColW : stdColW;

    doc.setDrawColor(17, 17, 17);
    doc.setLineWidth(0.3);
    doc.rect(curX, colY, cw, colH, "S");
    doc.line(curX, colY + titleH, curX + cw, colY + titleH);
    doc.line(curX, colY + titleH + marksH, curX + cw, colY + titleH + marksH);
    const bubbleTopY = colY + titleH + marksH + writeH;
    doc.line(curX, bubbleTopY, curX + cw, bubbleTopY);

    // Header label
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.4);
    doc.setTextColor(17, 17, 17);
    doc.text(col.label, curX + cw / 2, colY + 3.8, { align: "center" });

    // Marks subheader
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.6);
    doc.text("Marks", curX + cw / 2, colY + titleH + 3.1, { align: "center" });

    // Write-in digit boxes
    const digitW = cw / col.digits;
    for (let d = 1; d < col.digits; d++) {
      doc.line(
        curX + d * digitW,
        colY + titleH + marksH,
        curX + d * digitW,
        bubbleTopY
      );
    }

    // 0-9 bubbles
    const bGridH = colH - (titleH + marksH + writeH);
    const bRowStep = bGridH / 10;
    const bR = col.digits === 3 ? 1.65 : 1.78;
    for (let r = 0; r < 10; r++) {
      const cy = bubbleTopY + bRowStep * (r + 0.5);
      for (let d = 0; d < col.digits; d++) {
        const cx = curX + digitW * (d + 0.5);
        drawBubble(doc, cx, cy, bR, String(r), {
          strokeGray: 135,
          textGray: 110,
          fontSize: 5.2,
        });
      }
    }

    curX += cw + colGap;
  }

  // Signature of Sub-Examiner
  const sigY = awardY + awardH + 14;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(17, 17, 17);
  doc.text("Signature of Sub-Examiner:", leftX + 2, sigY);
  doc.setDrawColor(17, 17, 17);
  doc.setLineWidth(0.32);
  doc.line(leftX + 43, sigY + 0.6, leftX + 104, sigY + 0.6);

  drawFooter(ctx, 3);
}

function drawUrduAnswerTopInstruction(ctx: PdfRenderContext, topY: number) {
  const strip = renderTextStrip(
    ctx,
    "urdu-answer-instruction",
    URDU_ANSWER_INSTRUCTION,
    {
      fontSizePt: 9.5,
      color: "#111111",
      bold: false,
      maxWidthMm: 140,
      rtl: true,
    }
  );
  if (strip) {
    ctx.doc.addImage(
      strip.dataUrl,
      "PNG",
      (PAGE_W - strip.widthMm) / 2,
      topY + 1.5,
      strip.widthMm,
      strip.heightMm,
      "urdu-answer-instruction",
      "FAST"
    );
  }
}

function drawShortQuestionPage(ctx: PdfRenderContext, pageNum: number) {
  const { doc } = ctx;
  drawWatermark(ctx);
  const topY = drawHeader(ctx, pageNum);
  drawUrduAnswerTopInstruction(ctx, topY);

  if (pageNum === 5) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(17, 17, 17);
    doc.text("(Section I) - Short Questions", PAGE_W / 2, topY + 16, {
      align: "center",
    });
  }

  const blockStartIndex = (pageNum - 5) * 2;
  const blocksOnPage = pageNum === 18 ? 1 : 2;

  const lineStartX = 20;
  const lineEndX = 194;
  const lineSpacing = 10.2;
  const blockTopYs = [53, 169];

  for (let b = 0; b < blocksOnPage; b++) {
    const label = SHORT_QUESTION_LABELS[blockStartIndex + b];
    if (!label) continue;
    const startY = blockTopYs[b];

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.8);
    doc.setTextColor(17, 17, 17);
    doc.text(label, lineStartX + 2, startY - 0.8);
    const labelW = doc.getTextWidth(label);

    doc.setDrawColor(35, 35, 35);
    doc.setLineWidth(0.25);

    for (let line = 0; line < 10; line++) {
      const ly = startY + line * lineSpacing;
      const x1 = line === 0 ? lineStartX + 2 + labelW + 4 : lineStartX;
      doc.line(x1, ly, lineEndX, ly);
    }
  }

  drawFooter(ctx, pageNum);
}

function drawLongQuestionPage(ctx: PdfRenderContext, pageNum: number) {
  const { doc } = ctx;
  drawWatermark(ctx);
  const topY = drawHeader(ctx, pageNum);
  drawUrduAnswerTopInstruction(ctx, topY);

  if (pageNum === 19) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(17, 17, 17);
    doc.text("(Section II) - Long Questions", PAGE_W / 2, topY + 16, {
      align: "center",
    });
  }

  const offset = pageNum - 19;
  const qNum = 5 + Math.floor(offset / 3);
  const partNum = (offset % 3) + 1;

  const lineStartX = 20;
  const lineEndX = 194;
  const startY = 53;
  const lineSpacing = 11.2;

  const qPrefix = `Q. No. ${qNum}`;
  const partSuffix = ` Page ${partNum} of 3`;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.8);
  doc.setTextColor(17, 17, 17);
  doc.text(qPrefix, lineStartX + 2, startY - 0.8);
  const prefixW = doc.getTextWidth(qPrefix);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(partSuffix, lineStartX + 2 + prefixW, startY - 0.8);
  const suffixW = doc.getTextWidth(partSuffix);

  doc.setDrawColor(35, 35, 35);
  doc.setLineWidth(0.25);

  for (let line = 0; line < 20; line++) {
    const ly = startY + line * lineSpacing;
    const x1 = line === 0 ? lineStartX + 2 + prefixW + suffixW + 4 : lineStartX;
    doc.line(x1, ly, lineEndX, ly);
  }

  drawFooter(ctx, pageNum);
}

function drawPage34RoughWork(ctx: PdfRenderContext) {
  const { doc } = ctx;
  drawWatermark(ctx);
  const topY = drawHeader(ctx, 34);
  drawUrduAnswerTopInstruction(ctx, topY);

  const boxX = 16;
  const boxY = 54;
  const boxW = 178;
  const boxH = 216;

  doc.setDrawColor(25, 25, 25);
  doc.setLineWidth(0.35);
  doc.rect(boxX, boxY, boxW, boxH, "S");

  // White notch at top-left for "Rough Work" title
  doc.setFillColor(255, 255, 255);
  doc.rect(boxX + 2, boxY - 4, 30, 8, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(17, 17, 17);
  doc.text("Rough Work", boxX + 3.5, boxY + 1);

  drawFooter(ctx, 34);
}

export function buildESheetFilename(config: InstituteConfig): string {
  if (config.mode === "practice") {
    return "PaperWala-Practice-E-Sheet-34-Pages.pdf";
  }
  const slug = config.instituteName
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

  return slug ? `${slug}-E-Sheet-34-Pages.pdf` : "Institute-E-Sheet-34-Pages.pdf";
}

/**
 * Generates the complete 34-page A4 Portrait Punjab Board pattern E-Sheet PDF
 * 100% client-side using jsPDF with high-DPI cached Urdu Nastaliq rendering.
 */
export async function generateESheetPdf(
  config: InstituteConfig,
  onProgress?: (update: PdfProgressUpdate) => void
): Promise<GeneratedESheetPdf> {
  onProgress?.({
    stage: "preparing",
    percent: 4,
    label: "Preparing fonts and layout...",
  });

  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts
    }
  }
  await yieldToBrowser();

  const isInstitute = config.mode === "institute";
  const theme = getThemeById(isInstitute ? config.themeId : "maroon");
  const primaryRgb = hexToRgb(theme.primary);
  const accentRgb = hexToRgb(theme.accent);
  const combinedPhones = combinePhones(config.phone1, config.phone2);

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  doc.setProperties({
    title: isInstitute
      ? `${config.instituteName.trim() || "Institute"} Practice E-Sheet (34 Pages)`
      : "Students' Practice E-Sheet (34 Pages) - PaperWala",
    subject: "Punjab Boards On-Screen Marking (OSM) E-Sheet Answer Book",
    creator: "PaperWala (paperwala.world)",
  });

  const ctx: PdfRenderContext = {
    doc,
    config,
    isInstitute,
    primaryRgb,
    accentRgb,
    combinedPhones,
    urduFontFamily: resolveUrduFontFamily(),
    stripCache: new Map(),
    fadedLogoWatermark: null,
    fadedUrduWatermark: null,
  };

  if (isInstitute && config.logoDataUrl) {
    ctx.fadedLogoWatermark = await createFadedLogoWatermark(
      config.logoDataUrl,
      config.logoWidth,
      config.logoHeight
    );
  } else if (isInstitute && hasUrduScript(config.instituteName)) {
    ctx.fadedUrduWatermark = createFadedUrduWatermark(
      ctx,
      config.instituteName.trim()
    );
  }

  onProgress?.({
    stage: "drawing",
    percent: 10,
    label: "Drawing page 1 of 34...",
    page: 1,
  });
  await yieldToBrowser();

  for (let page = 1; page <= TOTAL_PAGES; page++) {
    if (page > 1) {
      doc.addPage("a4", "portrait");
    }

    if (page === 1) {
      drawPage1Title(ctx);
    } else if (page === 2 || page === 4) {
      drawBlankDoNotWritePage(ctx, page);
    } else if (page === 3) {
      drawPage3McqAndAward(ctx);
    } else if (page >= 5 && page <= 18) {
      drawShortQuestionPage(ctx, page);
    } else if (page >= 19 && page <= 33) {
      drawLongQuestionPage(ctx, page);
    } else {
      drawPage34RoughWork(ctx);
    }

    if (page === 1 || page === 3 || page % 3 === 0 || page === TOTAL_PAGES) {
      const percent = Math.min(92, 10 + Math.round((page / TOTAL_PAGES) * 82));
      onProgress?.({
        stage: "drawing",
        percent,
        label: `Drawing page ${page} of ${TOTAL_PAGES}...`,
        page,
      });
      await yieldToBrowser();
    }
  }

  onProgress?.({
    stage: "finishing",
    percent: 96,
    label: "Finalizing 34-page PDF...",
  });
  await yieldToBrowser();

  const blob = doc.output("blob");
  const url = URL.createObjectURL(blob);
  const filename = buildESheetFilename(config);

  onProgress?.({
    stage: "finishing",
    percent: 100,
    label: "Your E-Sheet is ready",
  });

  return {
    blob,
    url,
    filename,
    sizeBytes: blob.size,
    pageCount: TOTAL_PAGES,
  };
}

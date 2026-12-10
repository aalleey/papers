import type { ProcessedLogo } from "./types";

export const MAX_LOGO_BYTES = 6 * 1024 * 1024; // 6 MB
export const ALLOWED_LOGO_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
] as const;

const MAX_DIMENSION = 512;

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not decode the selected image file."));
    };
    img.src = objectUrl;
  });
}

function colorDistance(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Detects if corners form a plain/white background, flood-fills from the edges
 * to softly remove background pixels into transparency, trims excess transparent
 * padding, and returns a crisp PNG data URL (max 512px) for preview and PDF use.
 */
export async function processLogoFile(file: File): Promise<ProcessedLogo> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    throw new Error("Logo processing is only available in the browser.");
  }

  if (file.size > MAX_LOGO_BYTES) {
    throw new Error("Logo file must be 6 MB or smaller.");
  }

  const normalizedType = file.type.toLowerCase();
  const isAllowedType =
    (ALLOWED_LOGO_TYPES as readonly string[]).includes(normalizedType) ||
    /\.(png|jpe?g|webp)$/i.test(file.name);

  if (!isAllowedType) {
    throw new Error("Please upload a PNG, JPG, or WEBP logo image.");
  }

  const img = await loadImageFromFile(file);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) {
    throw new Error("Invalid image dimensions.");
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(srcW, srcH));
  const w = Math.max(1, Math.round(srcW * scale));
  const h = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable.");
  }

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Sample the 4 corners to determine whether the logo has a solid white / near-white background
  const cornerCoords: [number, number][] = [
    [0, 0],
    [w - 1, 0],
    [0, h - 1],
    [w - 1, h - 1],
  ];

  const opaqueLightCorners: [number, number, number][] = [];
  for (const [cx, cy] of cornerCoords) {
    const idx = (cy * w + cx) * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const a = data[idx + 3];
    // Consider a corner "plain/white" if opaque and fairly light (or uniform near-white)
    if (a > 200 && r >= 215 && g >= 215 && b >= 215) {
      opaqueLightCorners.push([r, g, b]);
    }
  }

  // If at least 3 corners are light/white, perform border flood-fill removal
  if (opaqueLightCorners.length >= 3) {
    const bgR = Math.round(
      opaqueLightCorners.reduce((s, c) => s + c[0], 0) / opaqueLightCorners.length
    );
    const bgG = Math.round(
      opaqueLightCorners.reduce((s, c) => s + c[1], 0) / opaqueLightCorners.length
    );
    const bgB = Math.round(
      opaqueLightCorners.reduce((s, c) => s + c[2], 0) / opaqueLightCorners.length
    );

    const HARD_THRESHOLD = 36;
    const SOFT_THRESHOLD = 72;

    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const tryEnqueue = (x: number, y: number) => {
      const p = y * w + x;
      if (visited[p]) return;
      const idx = p * 4;
      const a = data[idx + 3];
      if (a <= 15) {
        visited[p] = 1;
        queue[tail++] = p;
        return;
      }
      const dist = colorDistance(data[idx], data[idx + 1], data[idx + 2], bgR, bgG, bgB);
      if (dist <= SOFT_THRESHOLD) {
        visited[p] = 1;
        queue[tail++] = p;
      }
    };

    // Seed flood-fill from all 4 borders
    for (let x = 0; x < w; x++) {
      tryEnqueue(x, 0);
      tryEnqueue(x, h - 1);
    }
    for (let y = 1; y < h - 1; y++) {
      tryEnqueue(0, y);
      tryEnqueue(w - 1, y);
    }

    while (head < tail) {
      const p = queue[head++];
      const x = p % w;
      const y = (p - x) / w;
      const idx = p * 4;

      const dist = colorDistance(data[idx], data[idx + 1], data[idx + 2], bgR, bgG, bgB);
      if (dist <= HARD_THRESHOLD) {
        data[idx + 3] = 0;
        // Propagate to 4-neighbors
        if (x > 0) tryEnqueue(x - 1, y);
        if (x < w - 1) tryEnqueue(x + 1, y);
        if (y > 0) tryEnqueue(x, y - 1);
        if (y < h - 1) tryEnqueue(x, y + 1);
      } else if (dist <= SOFT_THRESHOLD) {
        // Soft edge feathering without propagating deep into foreground
        const ratio = (dist - HARD_THRESHOLD) / (SOFT_THRESHOLD - HARD_THRESHOLD);
        data[idx + 3] = Math.round(data[idx + 3] * ratio);
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  // Trim excess transparent padding
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const alpha = data[(y * w + x) * 4 + 3];
      if (alpha > 12) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Fallback if entire image became transparent
  if (maxX < minX || maxY < minY) {
    return {
      dataUrl: canvas.toDataURL("image/png"),
      width: w,
      height: h,
    };
  }

  const pad = 2;
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(w - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(h - cropY, maxY - minY + 1 + pad * 2);

  const outCanvas = document.createElement("canvas");
  outCanvas.width = cropW;
  outCanvas.height = cropH;
  const outCtx = outCanvas.getContext("2d");
  if (!outCtx) {
    return {
      dataUrl: canvas.toDataURL("image/png"),
      width: w,
      height: h,
    };
  }

  outCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

  return {
    dataUrl: outCanvas.toDataURL("image/png"),
    width: cropW,
    height: cropH,
  };
}

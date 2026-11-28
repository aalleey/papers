import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { ImageResponse } = require("next/dist/compiled/@vercel/og/index.node.js");

const outDir = path.resolve(process.cwd(), "public", "icons");
fs.mkdirSync(outDir, { recursive: true });

function createStandardIconElement(size) {
  const radius = Math.round(size * 0.22);
  const borderWidth = Math.max(4, Math.round(size * 0.032));
  const pwSize = Math.round(size * 0.44);
  const subSize = Math.round(size * 0.105);
  const subMarginTop = Math.round(size * 0.035);

  return {
    type: "div",
    props: {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(145deg, #34d399 0%, #059669 52%, #064e3b 100%)",
        borderRadius: `${radius}px`,
        border: `${borderWidth}px solid #fbbf24`,
        boxSizing: "border-box",
      },
      children: [
        {
          type: "span",
          props: {
            style: {
              fontSize: `${pwSize}px`,
              fontWeight: 900,
              color: "#ffffff",
              letterSpacing: `-${Math.max(2, Math.round(size * 0.02))}px`,
              lineHeight: 1,
            },
            children: "PW",
          },
        },
        {
          type: "span",
          props: {
            style: {
              fontSize: `${subSize}px`,
              fontWeight: 800,
              color: "#fef08a",
              letterSpacing: `${Math.max(1, Math.round(size * 0.012))}px`,
              marginTop: `${subMarginTop}px`,
            },
            children: "PAPERWALA",
          },
        },
      ],
    },
  };
}

/**
 * Full-bleed maskable & Apple Touch icon (NO rounded corners, NO transparent edges).
 * All critical content sits comfortably inside the inner 70% safe zone for Android adaptive masks.
 */
function createFullBleedIconElement(size, safePaddingRatio = 0.14) {
  const padding = Math.round(size * safePaddingRatio);
  const innerRadius = Math.round(size * 0.14);
  const innerBorder = Math.max(3, Math.round(size * 0.018));
  const pwSize = Math.round(size * 0.34);
  const subSize = Math.round(size * 0.082);
  const subMarginTop = Math.round(size * 0.028);

  return {
    type: "div",
    props: {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(145deg, #10b981 0%, #059669 50%, #064e3b 100%)",
        padding: `${padding}px`,
        boxSizing: "border-box",
      },
      children: [
        {
          type: "div",
          props: {
            style: {
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: `${innerRadius}px`,
              border: `${innerBorder}px solid rgba(251, 191, 36, 0.9)`,
              background: "rgba(6, 78, 59, 0.22)",
              boxSizing: "border-box",
            },
            children: [
              {
                type: "span",
                props: {
                  style: {
                    fontSize: `${pwSize}px`,
                    fontWeight: 900,
                    color: "#ffffff",
                    letterSpacing: `-${Math.max(1, Math.round(size * 0.016))}px`,
                    lineHeight: 1,
                  },
                  children: "PW",
                },
              },
              {
                type: "span",
                props: {
                  style: {
                    fontSize: `${subSize}px`,
                    fontWeight: 800,
                    color: "#fef08a",
                    letterSpacing: `${Math.max(1, Math.round(size * 0.01))}px`,
                    marginTop: `${subMarginTop}px`,
                  },
                  children: "PAPERWALA",
                },
              },
            ],
          },
        },
      ],
    },
  };
}

function createMobileScreenshotElement() {
  return {
    type: "div",
    props: {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "linear-gradient(180deg, #ecfdf5 0%, #f8fafc 45%, #ffffff 100%)",
        padding: "44px 36px",
        boxSizing: "border-box",
      },
      children: [
        // Top Header Pill
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "#ffffff",
              borderRadius: "22px",
              padding: "16px 20px",
              border: "2px solid #d1fae5",
            },
            children: [
              {
                type: "div",
                props: {
                  style: { display: "flex", alignItems: "center", gap: "12px" },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: {
                          width: "44px",
                          height: "44px",
                          borderRadius: "12px",
                          background: "linear-gradient(145deg, #34d399, #059669, #064e3b)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#ffffff",
                          fontWeight: 900,
                          fontSize: "20px",
                          border: "2px solid #fbbf24",
                        },
                        children: "PW",
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { display: "flex", flexDirection: "column" },
                        children: [
                          {
                            type: "span",
                            props: {
                              style: { fontSize: "22px", fontWeight: 900, color: "#0f172a" },
                              children: "PaperWala",
                            },
                          },
                          {
                            type: "span",
                            props: {
                              style: { fontSize: "11px", fontWeight: 700, color: "#059669" },
                              children: "BOARD EXAM STUDIO",
                            },
                          },
                        ],
                      },
                    },
                  ],
                },
              },
              {
                type: "div",
                props: {
                  style: {
                    background: "#059669",
                    color: "#ffffff",
                    fontSize: "13px",
                    fontWeight: 800,
                    padding: "8px 14px",
                    borderRadius: "12px",
                  },
                  children: "PWA APP",
                },
              },
            ],
          },
        },
        // Hero section
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              flexDirection: "column",
              gap: "18px",
              marginTop: "24px",
            },
            children: [
              {
                type: "span",
                props: {
                  style: {
                    fontSize: "14px",
                    fontWeight: 800,
                    color: "#047857",
                    background: "#d1fae5",
                    padding: "8px 16px",
                    borderRadius: "999px",
                    alignSelf: "flex-start",
                  },
                  children: "BISE & FBISE OFFICIAL PATTERN",
                },
              },
              {
                type: "span",
                props: {
                  style: {
                    fontSize: "42px",
                    fontWeight: 900,
                    color: "#0f172a",
                    lineHeight: 1.12,
                  },
                  children: "Create Board Exam Papers in 60 Seconds",
                },
              },
              {
                type: "span",
                props: {
                  style: {
                    fontSize: "20px",
                    fontWeight: 500,
                    color: "#475569",
                    lineHeight: 1.45,
                  },
                  children:
                    "9th, 10th, FSc & ICS question bank with Bilingual English-Urdu, OMR sheets, 1-Page PDF & Word (.docx) export.",
                },
              },
            ],
          },
        },
        // Feature Cards
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              marginTop: "12px",
            },
            children: [
              {
                type: "div",
                props: {
                  style: {
                    background: "#ffffff",
                    borderRadius: "20px",
                    padding: "20px 22px",
                    border: "2px solid #e2e8f0",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  },
                  children: [
                    {
                      type: "span",
                      props: {
                        style: { fontSize: "20px", fontWeight: 800, color: "#065f46" },
                        children: "Board Question Bank",
                      },
                    },
                    {
                      type: "span",
                      props: {
                        style: { fontSize: "15px", color: "#64748b" },
                        children: "Chapter-wise MCQs, Short & Long Questions for all 9 Punjab Boards & FBISE.",
                      },
                    },
                  ],
                },
              },
              {
                type: "div",
                props: {
                  style: {
                    background: "#ffffff",
                    borderRadius: "20px",
                    padding: "20px 22px",
                    border: "2px solid #e2e8f0",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  },
                  children: [
                    {
                      type: "span",
                      props: {
                        style: { fontSize: "20px", fontWeight: 800, color: "#065f46" },
                        children: "AI Quick Paper & OCR Scan",
                      },
                    },
                    {
                      type: "span",
                      props: {
                        style: { fontSize: "15px", color: "#64748b" },
                        children: "Snap a textbook photo or type any topic for instant bilingual exam papers.",
                      },
                    },
                  ],
                },
              },
              {
                type: "div",
                props: {
                  style: {
                    background: "linear-gradient(135deg, #059669 0%, #0f766e 100%)",
                    borderRadius: "20px",
                    padding: "20px 22px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  },
                  children: [
                    {
                      type: "span",
                      props: {
                        style: { fontSize: "20px", fontWeight: 800, color: "#ffffff" },
                        children: "Live Paper Studio & Print",
                      },
                    },
                    {
                      type: "span",
                      props: {
                        style: { fontSize: "15px", color: "#d1fae5" },
                        children: "School header, Versions A/B/C/D, OMR bubbles, PDF & editable Word (.docx).",
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
        // Footer URL
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              justifyContent: "center",
              fontSize: "16px",
              fontWeight: 700,
              color: "#059669",
            },
            children: "www.paperwala.world",
          },
        },
      ],
    },
  };
}

async function renderToFile(filename, element, width, height) {
  const response = new ImageResponse(element, { width, height });
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const outPath = path.join(outDir, filename);
  fs.writeFileSync(outPath, buffer);

  // Verify PNG signature & IHDR dimensions
  const isPng = buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const ihdrWidth = buffer.readUInt32BE(16);
  const ihdrHeight = buffer.readUInt32BE(20);
  if (!isPng || ihdrWidth !== width || ihdrHeight !== height) {
    throw new Error(`Invalid PNG generated for ${filename}: ${ihdrWidth}x${ihdrHeight}`);
  }
  console.log(`Generated ${filename}: ${ihdrWidth}x${ihdrHeight} (${buffer.length} bytes)`);
}

async function main() {
  await renderToFile("icon-192.png", createStandardIconElement(192), 192, 192);
  await renderToFile("icon-512.png", createStandardIconElement(512), 512, 512);
  await renderToFile("icon-maskable-192.png", createFullBleedIconElement(192, 0.14), 192, 192);
  await renderToFile("icon-maskable-512.png", createFullBleedIconElement(512, 0.14), 512, 512);
  await renderToFile("apple-touch-icon.png", createFullBleedIconElement(180, 0.08), 180, 180);
  await renderToFile("screenshot-mobile.png", createMobileScreenshotElement(), 540, 960);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

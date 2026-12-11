import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

const BOARD_PILLS = [
  {
    label: "9th & 10th (Matric)",
    bg: "rgba(16, 185, 129, 0.22)",
    border: "rgba(52, 211, 153, 0.65)",
    color: "#6ee7b7",
  },
  {
    label: "1st & 2nd Year (FSc / ICS)",
    bg: "rgba(6, 182, 212, 0.22)",
    border: "rgba(34, 211, 238, 0.65)",
    color: "#67e8f9",
  },
  {
    label: "All Punjab BISE",
    bg: "rgba(245, 158, 11, 0.22)",
    border: "rgba(251, 191, 36, 0.65)",
    color: "#fde68a",
  },
  {
    label: "Federal FBISE",
    bg: "rgba(168, 85, 247, 0.24)",
    border: "rgba(192, 132, 252, 0.65)",
    color: "#e9d5ff",
  },
];

const FEATURE_ROWS = [
  [
    { label: "Test Series 2027 & Schedules", dot: "#34d399", border: "rgba(52, 211, 153, 0.45)" },
    { label: "AI Quick Paper & Image OCR", dot: "#f472b6", border: "rgba(244, 114, 182, 0.45)" },
  ],
  [
    { label: "Bilingual English & Urdu", dot: "#38bdf8", border: "rgba(56, 189, 248, 0.45)" },
    { label: "Smart Syllabus & Pairing 2027", dot: "#fbbf24", border: "rgba(251, 191, 36, 0.45)" },
  ],
  [
    { label: "Online MCQ Tests & OMR Sheets", dot: "#a78bfa", border: "rgba(167, 139, 250, 0.45)" },
    { label: "1-Page PDF, 2-Up & Word (.docx)", dot: "#fb7185", border: "rgba(251, 113, 133, 0.45)" },
  ],
  [
    { label: "4 Shuffled Codes & Answer Keys", dot: "#2dd4bf", border: "rgba(45, 212, 191, 0.45)" },
    { label: "Institute Logo, Name & Watermark", dot: "#facc15", border: "rgba(250, 204, 21, 0.45)" },
  ],
];

export function renderPaperWalaOgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          padding: "32px 42px",
          background:
            "linear-gradient(135deg, #0f172a 0%, #1e1b4b 34%, #0f3d5e 68%, #064e3b 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
          overflow: "hidden",
        }}
      >
        {/* Luminous Colorful Background Glows */}
        <div
          style={{
            position: "absolute",
            top: "-110px",
            left: "-80px",
            width: "420px",
            height: "420px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(16,185,129,0.42) 0%, rgba(16,185,129,0) 72%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "-90px",
            right: "180px",
            width: "380px",
            height: "380px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(236,72,153,0.34) 0%, rgba(236,72,153,0) 72%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-120px",
            right: "-60px",
            width: "460px",
            height: "460px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(6,182,212,0.38) 0%, rgba(6,182,212,0) 72%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-100px",
            left: "260px",
            width: "340px",
            height: "340px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(245,158,11,0.28) 0%, rgba(245,158,11,0) 72%)",
            display: "flex",
          }}
        />

        {/* Subtle Inner Frame */}
        <div
          style={{
            position: "absolute",
            top: "14px",
            left: "14px",
            right: "14px",
            bottom: "14px",
            borderRadius: "24px",
            border: "1.5px solid rgba(255,255,255,0.16)",
            display: "flex",
          }}
        />

        {/* Main 2-Column Content */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "stretch",
            gap: "28px",
            flex: 1,
            position: "relative",
          }}
        >
          {/* LEFT COLUMN */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "690px",
            }}
          >
            {/* Brand Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div
                  style={{
                    width: "68px",
                    height: "68px",
                    borderRadius: "18px",
                    background:
                      "linear-gradient(145deg, #10b981 0%, #06b6d4 52%, #2563eb 100%)",
                    border: "3px solid #fbbf24",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 10px 26px rgba(0,0,0,0.4)",
                  }}
                >
                  <span style={{ fontSize: "30px", fontWeight: 900, color: "#ffffff", lineHeight: 1 }}>
                    PW
                  </span>
                  <span style={{ fontSize: "10px", fontWeight: 800, color: "#fef08a", marginTop: "2px" }}>
                    BISE
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontSize: "36px", fontWeight: 900, letterSpacing: "-1px", lineHeight: 1.05 }}>
                    PaperWala
                  </span>
                  <span style={{ fontSize: "13px", fontWeight: 800, color: "#67e8f9", letterSpacing: "1.8px", marginTop: "3px" }}>
                    ONLINE PAPER MAKER • EXAM STUDIO
                  </span>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "7px 14px",
                  borderRadius: "9999px",
                  background: "linear-gradient(90deg, #f59e0b 0%, #ec4899 100%)",
                  fontSize: "12px",
                  fontWeight: 900,
                  letterSpacing: "0.8px",
                  color: "#ffffff",
                  boxShadow: "0 6px 18px rgba(236,72,153,0.35)",
                }}
              >
                #1 IN PAKISTAN • 2026-27
              </div>
            </div>

            {/* Headline */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "6px" }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  fontSize: "44px",
                  fontWeight: 900,
                  lineHeight: 1.08,
                  letterSpacing: "-1.5px",
                  color: "#ffffff",
                }}
              >
                <span>Board-Pattern Exam Papers</span>
                <span style={{ color: "#fde047", marginLeft: "10px" }}>in 60 Seconds</span>
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#cbd5e1",
                  lineHeight: 1.35,
                }}
              >
                Complete Question Bank, AI Paper Studio, Test Series, Smart Syllabus &amp; Online MCQ Testing
              </div>
            </div>

            {/* Boards & Classes Pills */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {BOARD_PILLS.map((pill) => (
                <div
                  key={pill.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "6px 13px",
                    borderRadius: "9999px",
                    background: pill.bg,
                    border: `1.5px solid ${pill.border}`,
                    color: pill.color,
                    fontSize: "13px",
                    fontWeight: 800,
                  }}
                >
                  {pill.label}
                </div>
              ))}
            </div>

            {/* All Website Features (2x4 Grid via Flex Rows) */}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {FEATURE_ROWS.map((row, rIdx) => (
                <div key={rIdx} style={{ display: "flex", flexDirection: "row", gap: "10px" }}>
                  {row.map((feat) => (
                    <div
                      key={feat.label}
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "9px 13px",
                        borderRadius: "12px",
                        background: "rgba(255, 255, 255, 0.09)",
                        border: `1px solid ${feat.border}`,
                        fontSize: "14px",
                        fontWeight: 700,
                        color: "#f8fafc",
                      }}
                    >
                      <div
                        style={{
                          width: "10px",
                          height: "10px",
                          borderRadius: "9999px",
                          background: feat.dot,
                          display: "flex",
                        }}
                      />
                      <span>{feat.label}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: Live Mini A4 Paper Preview */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "396px",
              gap: "12px",
            }}
          >
            {/* Glowing Frame around A4 Sheet */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                padding: "10px",
                borderRadius: "20px",
                background:
                  "linear-gradient(145deg, rgba(52,211,153,0.28) 0%, rgba(56,189,248,0.22) 50%, rgba(236,72,153,0.26) 100%)",
                border: "1.5px solid rgba(255,255,255,0.28)",
                boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
              }}
            >
              {/* White A4 Sheet */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  background: "#ffffff",
                  borderRadius: "12px",
                  padding: "14px 16px",
                  color: "#111827",
                  justifyContent: "space-between",
                }}
              >
                {/* Mini 3-Col Institute Header */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                  <div
                    style={{
                      width: "44px",
                      height: "38px",
                      borderRadius: "8px",
                      border: "1.5px dashed #94a3b8",
                      background: "#f8fafc",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "8px",
                      fontWeight: 800,
                      color: "#64748b",
                    }}
                  >
                    LOGO
                  </div>
                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        padding: "4px 12px",
                        borderRadius: "8px",
                        border: "2px solid #16284c",
                        fontSize: "12px",
                        fontWeight: 900,
                        color: "#16284c",
                      }}
                    >
                      Your Institute Name
                    </div>
                    <span style={{ fontSize: "8px", color: "#64748b", marginTop: "2px" }}>
                      City Campus • BISE Pattern
                    </span>
                  </div>
                  <div
                    style={{
                      width: "56px",
                      borderRadius: "6px",
                      border: "1.5px solid #16284c",
                      display: "flex",
                      flexDirection: "column",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        background: "#16284c",
                        color: "#ffffff",
                        fontSize: "7px",
                        fontWeight: 800,
                        textAlign: "center",
                        padding: "2px 0",
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      MARKS
                    </div>
                    <div
                      style={{
                        height: "14px",
                        background: "#ffffff",
                        display: "flex",
                      }}
                    />
                    <div
                      style={{
                        background: "#eef1f6",
                        fontSize: "7px",
                        fontWeight: 800,
                        color: "#16284c",
                        padding: "2px 0",
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      out of 30
                    </div>
                  </div>
                </div>

                {/* Mini 3-Part Gold / Navy / Slate Ribbon */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    borderRadius: "4px",
                    overflow: "hidden",
                    fontSize: "9px",
                    fontWeight: 800,
                  }}
                >
                  <div style={{ background: "#c89d34", color: "#16284c", padding: "4px 8px", display: "flex" }}>
                    PHYSICS • 9TH
                  </div>
                  <div
                    style={{
                      flex: 1,
                      background: "#16284c",
                      color: "#ffffff",
                      padding: "4px 8px",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    CHAPTER 1 TEST
                  </div>
                  <div style={{ background: "#2a3b5c", color: "#ffffff", padding: "4px 8px", display: "flex" }}>
                    Code 4552
                  </div>
                </div>

                {/* Mini Metadata + Inline OMR Bubbles */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderBottom: "1.5px solid #16284c",
                    paddingBottom: "4px",
                    fontSize: "8px",
                    fontWeight: 700,
                    color: "#334155",
                  }}
                >
                  <span>Name: ___________</span>
                  <span>Roll No: ______</span>
                  <span>Time: 40m</span>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderBottom: "1px solid #cbd5e1",
                    paddingBottom: "5px",
                    fontSize: "8px",
                    fontWeight: 800,
                    color: "#16284c",
                  }}
                >
                  <span>1 ⒶⒷⒸⒹ</span>
                  <span>2 ⒶⒷⒸⒹ</span>
                  <span>3 ⒶⒷⒸⒹ</span>
                  <span>4 ⒶⒷⒸⒹ</span>
                  <span>5 ⒶⒷⒸⒹ</span>
                </div>

                {/* Mini Q.1 Section Bar */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    background: "#e6ebf4",
                    borderLeft: "4px solid #16284c",
                    padding: "4px 8px",
                    fontSize: "9px",
                    fontWeight: 800,
                    color: "#16284c",
                  }}
                >
                  <span>Q.1 Encircle the correct option.</span>
                  <span>7 × 1 = 7</span>
                </div>

                {/* Mini Sample MCQs */}
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "9px", color: "#1e293b" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "2px", borderBottom: "1px solid #edf0f5", paddingBottom: "4px" }}>
                    <span style={{ fontWeight: 700 }}>1. Which one is a non-physical quantity?</span>
                    <span style={{ color: "#475569", fontSize: "8px" }}>(A) Distance   (B) Colour   (C) Density   (D) Temperature</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "2px", borderBottom: "1px solid #edf0f5", paddingBottom: "4px" }}>
                    <span style={{ fontWeight: 700 }}>2. The SI unit of mass is:</span>
                    <span style={{ color: "#475569", fontSize: "8px" }}>(A) Newton   (B) Kilogram   (C) Meter   (D) Pound</span>
                  </div>
                </div>

                {/* Mini Q.2 Section Bar */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    background: "#e6ebf4",
                    borderLeft: "4px solid #16284c",
                    padding: "4px 8px",
                    fontSize: "9px",
                    fontWeight: 800,
                    color: "#16284c",
                  }}
                >
                  <span>Q.2 Write short answers.</span>
                  <span>7 × 2 = 14</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "3px", fontSize: "8.5px", color: "#334155" }}>
                  <span>(i) Differentiate between base and derived quantities.</span>
                  <span>(ii) Define prefixes with an example.</span>
                </div>

                {/* Mini Sheet Footer */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    borderTop: "1px solid #16284c",
                    paddingTop: "4px",
                    fontSize: "7.5px",
                    fontWeight: 700,
                    color: "#64748b",
                  }}
                >
                  <span>PaperWala Studio • Answer Key Included</span>
                  <span style={{ color: "#c89d34", fontWeight: 900 }}>READY TO PRINT</span>
                </div>
              </div>
            </div>

            {/* Bottom Stat Chips under Preview */}
            <div style={{ display: "flex", flexDirection: "row", gap: "8px" }}>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  justifyContent: "center",
                  padding: "7px 8px",
                  borderRadius: "10px",
                  background: "linear-gradient(90deg, rgba(16,185,129,0.28), rgba(5,150,105,0.28))",
                  border: "1px solid rgba(52,211,153,0.5)",
                  fontSize: "12px",
                  fontWeight: 800,
                  color: "#6ee7b7",
                }}
              >
                PDF &amp; .DOCX
              </div>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  justifyContent: "center",
                  padding: "7px 8px",
                  borderRadius: "10px",
                  background: "linear-gradient(90deg, rgba(56,189,248,0.28), rgba(37,99,235,0.28))",
                  border: "1px solid rgba(56,189,248,0.5)",
                  fontSize: "12px",
                  fontWeight: 800,
                  color: "#7dd3fc",
                }}
              >
                Bilingual
              </div>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  justifyContent: "center",
                  padding: "7px 8px",
                  borderRadius: "10px",
                  background: "linear-gradient(90deg, rgba(245,158,11,0.28), rgba(236,72,153,0.28))",
                  border: "1px solid rgba(251,191,36,0.5)",
                  fontSize: "12px",
                  fontWeight: 800,
                  color: "#fde68a",
                }}
              >
                Free Demo
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1.5px solid rgba(255,255,255,0.18)",
            paddingTop: "14px",
            marginTop: "12px",
            position: "relative",
          }}
        >
          <span style={{ fontSize: "16px", fontWeight: 700, color: "#e2e8f0" }}>
            Built for Schools • Academies • Teachers • Students across Pakistan
          </span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "6px 18px",
              borderRadius: "9999px",
              background: "linear-gradient(90deg, #10b981 0%, #06b6d4 100%)",
              color: "#022c22",
              fontSize: "16px",
              fontWeight: 900,
            }}
          >
            www.paperwala.world
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
    }
  );
}

"use client";

import React, { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

interface MathRendererProps {
  content: string;
  className?: string;
  inline?: boolean;
}

const MAX_KATEX_CACHE = 500;
const katexHtmlCache = new Map<string, string>();

const LATEX_CMD_REGEX =
  /\\(?:Delta|delta|times|frac|dfrac|tfrac|sqrt|cdot|pm|mp|div|theta|alpha|beta|gamma|omega|Omega|mu|pi|sigma|lambda|rho|phi|psi|epsilon|eta|tau|vec|hat|bar|overline|underline|circ|degree|leq|le|geq|ge|neq|ne|lt|gt|approx|propto|infty|sum|int|prod|lim|sin|cos|tan|cot|sec|csc|log|ln|exp|text|mathrm|mathbf|mathbb|mathcal|left|right|to|rightarrow|leftarrow|implies|iff|in|notin|subset|cup|cap|binom|quad|qquad)\b/;

const BINARY_OP_START = /^\\(?:times|cdot|div|pm|mp|leq|le|geq|ge|neq|ne|approx|propto)\b/;

const UNICODE_MATH_GLYPHS = /[−≤≥≠≈×÷±⋅·∑∫√Δδθπαβγω∞∈∉⋯…]/;

function mathSkeleton(s: string): string {
  return s
    .replace(/[\u2061-\u2064\u200B-\u200F\uFEFF]/g, "")
    .replace(/\\(?:frac|dfrac|tfrac|sum|int|prod|sqrt|binom|left|right|text|mathrm|mathbf|mathbb|mathcal|quad|qquad)(?![A-Za-z])/g, "")
    .replace(/\\(?:dots|cdots|ldots)(?![A-Za-z])/g, "...")
    .replace(/\\approx(?![A-Za-z])/g, "approx")
    .replace(/\\notin(?![A-Za-z])/g, "notin")
    .replace(/\\in(?![A-Za-z])/g, "in")
    .replace(/\\(?:leq|le)(?![A-Za-z])/g, "<=")
    .replace(/\\(?:geq|ge)(?![A-Za-z])/g, ">=")
    .replace(/\\(?:neq|ne)(?![A-Za-z])/g, "!=")
    .replace(/\\(?:times|cdot)(?![A-Za-z])/g, "*")
    .replace(/\\div(?![A-Za-z])/g, "/")
    .replace(/\\pm(?![A-Za-z])/g, "+-")
    .replace(/\\mp(?![A-Za-z])/g, "-+")
    .replace(/\\([A-Za-z]+)/g, "$1")
    .replace(/−/g, "-")
    .replace(/≤/g, "<=")
    .replace(/≥/g, ">=")
    .replace(/≠/g, "!=")
    .replace(/≈/g, "approx")
    .replace(/[⋯…]/g, "...")
    .replace(/∉/g, "notin")
    .replace(/∈/g, "in")
    .replace(/[×·⋅]/g, "*")
    .replace(/÷/g, "/")
    .replace(/±/g, "+-")
    .replace(/[∑∫√]/g, "")
    .replace(/Δ/g, "Delta")
    .replace(/δ/g, "delta")
    .replace(/π/g, "pi")
    .replace(/θ/g, "theta")
    .replace(/α/g, "alpha")
    .replace(/β/g, "beta")
    .replace(/γ/g, "gamma")
    .replace(/ω/g, "omega")
    .replace(/∞/g, "infty")
    .replace(/[(){}\^_\s]/g, "");
}

function repairConcatenatedKatex(trimmed: string): string | null {
  if (/[\u0600-\u06FF]/.test(trimmed)) return null;

  for (let i = 0; i < trimmed.length; i++) {
    if (!/\s/.test(trimmed[i])) continue;
    const left = trimmed.slice(0, i).trim();
    const right = trimmed.slice(i + 1).trim();
    if (left.length < 2 || right.length < 2 || left === right) continue;

    const rightHasLatex =
      right.includes("\\") ||
      /\^\{|\_\{|\^[A-Za-z0-9]|_[A-Za-z0-9]/.test(right);
    const leftHasUnicodeMath = UNICODE_MATH_GLYPHS.test(left);
    const leftSpacedCompactRight =
      /\s[+\-=<>!/*]\s/.test(left) && !/\s[+\-=<>!/*]\s/.test(right);

    if (!rightHasLatex && !leftHasUnicodeMath && !leftSpacedCompactRight) {
      continue;
    }

    const skelRight = mathSkeleton(right);
    if (skelRight.length >= 2 && mathSkeleton(left) === skelRight) {
      return `$${right}$`;
    }
  }

  return null;
}

/**
 * Repairs corrupted KaTeX text that was previously extracted from rendered HTML
 * (where MathML visual text and raw LaTeX <annotation> were concatenated, e.g.
 * "Δv/Δt \Delta v / \Delta t" or "1 + n x ≤ ( 1 + x ) n 1+nx \le (1+x)^n")
 * and wraps bare LaTeX expressions in $...$ so KaTeX renders them cleanly.
 */
function normalizeMathContent(raw: string): string {
  if (!raw) return raw;
  const trimmed = raw.trim();

  // Fast path: already has $ delimiters
  if (trimmed.includes("$")) {
    return raw;
  }

  // Repair concatenated MathML + LaTeX strings
  const repaired = repairConcatenatedKatex(trimmed);
  if (repaired) {
    return repaired;
  }

  const hasBareSupSub = /\^\{|\_\{/.test(trimmed);

  // Fast path: plain text without LaTeX commands or brace exponents/subscripts
  if (!LATEX_CMD_REGEX.test(trimmed) && !hasBareSupSub) {
    return raw;
  }

  const firstLatexIdx = trimmed.search(LATEX_CMD_REGEX);
  if (firstLatexIdx >= 0) {
    const before = trimmed.slice(0, firstLatexIdx);
    const latexTail = trimmed.slice(firstLatexIdx);

    const hasVisualMathGlyph = /[Δδ×÷±≤≥≠≈∝∞√∑∫°²³⁰¹⁴⁵⁶⁷⁸⁹θπαβγωμσλρ]/.test(before);
    if (hasVisualMathGlyph) {
      let prefixVar = "";
      if (BINARY_OP_START.test(latexTail)) {
        const spacedToken = before.match(/\s([A-Za-z0-9]+)\s*$/);
        if (spacedToken) {
          prefixVar = spacedToken[1];
        } else {
          const compactBefore = before.trim();
          const leadingToken = compactBefore.match(/^([A-Za-z0-9]+)/);
          if (leadingToken && compactBefore.endsWith(leadingToken[1])) {
            prefixVar = leadingToken[1];
          } else if (compactBefore.length > 0) {
            prefixVar = compactBefore.slice(-1);
          }
        }
      }
      const cleanedLatex = prefixVar ? `${prefixVar} ${latexTail}` : latexTail;
      const proseBefore = before.replace(/[Δδ×÷±≤≥≠≈∝∞√∑∫°²³⁰¹⁴⁵⁶⁷⁸⁹θπαβγωμσλρA-Za-z0-9/().^_\-+\s]/g, "");
      if (proseBefore.length === 0 && before.length < 40) {
        return `$${cleanedLatex.trim()}$`;
      }
    }

    // Bare LaTeX formula (e.g. "\Delta v / \Delta t" or "v \times t")
    if (trimmed.length <= 80 && !/[.?!]\s+[A-Z]/.test(trimmed) && !/[\u0600-\u06FF]/.test(trimmed)) {
      return `$${trimmed}$`;
    }
  }

  return raw;
}

function renderKatexCached(latex: string, displayMode: boolean): string {
  const key = `${displayMode ? "D" : "I"}:${latex}`;
  const cached = katexHtmlCache.get(key);
  if (cached !== undefined) {
    return cached;
  }

  const html = katex.renderToString(latex, {
    displayMode,
    throwOnError: false,
    output: "html",
  });

  if (katexHtmlCache.size >= MAX_KATEX_CACHE) {
    const firstKey = katexHtmlCache.keys().next().value;
    if (firstKey !== undefined) {
      katexHtmlCache.delete(firstKey);
    }
  }
  katexHtmlCache.set(key, html);
  return html;
}

export const MathRenderer = React.memo(function MathRenderer({
  content,
  className = "",
}: MathRendererProps) {
  const normalizedContent = useMemo(() => normalizeMathContent(content), [content]);
  const hasMath = Boolean(normalizedContent && normalizedContent.includes("$"));

  const renderedElements = useMemo(() => {
    if (!normalizedContent) return null;
    if (!hasMath) return normalizedContent;

    // Regex to detect $$display math$$ and $inline math$
    // Using positive lookahead or tokenization to accurately preserve order
    const tokens: { type: "text" | "inline_math" | "display_math"; value: string }[] = [];
    let remaining = normalizedContent;

    while (remaining.length > 0) {
      // Check display math $$...$$
      const displayMatch = remaining.match(/^\$\$([\s\S]+?)\$\$/);
      if (displayMatch) {
        tokens.push({ type: "display_math", value: displayMatch[1] });
        remaining = remaining.slice(displayMatch[0].length);
        continue;
      }

      // Check inline math $...$ (avoiding double $ or empty $)
      const inlineMatch = remaining.match(/^\$([^\$\n]+?)\$/);
      if (inlineMatch) {
        tokens.push({ type: "inline_math", value: inlineMatch[1] });
        remaining = remaining.slice(inlineMatch[0].length);
        continue;
      }

      // Find next dollar sign or end of string
      const nextDollar = remaining.indexOf("$");
      if (nextDollar === -1) {
        tokens.push({ type: "text", value: remaining });
        remaining = "";
      } else if (nextDollar === 0) {
        // Stray dollar sign not matching a closed pair
        tokens.push({ type: "text", value: "$" });
        remaining = remaining.slice(1);
      } else {
        tokens.push({ type: "text", value: remaining.slice(0, nextDollar) });
        remaining = remaining.slice(nextDollar);
      }
    }

    return tokens.map((token, index) => {
      if (token.type === "text") {
        return <span key={index}>{token.value}</span>;
      }

      const isDisplay = token.type === "display_math";
      try {
        const html = renderKatexCached(token.value, isDisplay);

        return (
          <span
            key={index}
            dir="ltr"
            style={{ direction: "ltr", unicodeBidi: "isolate" }}
            className={isDisplay ? "block my-2 text-center" : "inline-block px-0.5 align-baseline whitespace-nowrap"}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      } catch {
        return (
          <span key={index} className="text-red-500 font-mono text-sm">
            {token.type === "display_math" ? `$$${token.value}$$` : `$${token.value}$`}
          </span>
        );
      }
    });
  }, [normalizedContent, hasMath]);

  return <span className={`math-content ${className}`}>{renderedElements}</span>;
});

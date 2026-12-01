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
  /\\(?:Delta|delta|times|frac|dfrac|tfrac|sqrt|cdot|pm|mp|div|theta|alpha|beta|gamma|omega|Omega|mu|pi|sigma|lambda|rho|phi|psi|epsilon|eta|tau|vec|hat|bar|overline|underline|circ|degree|leq|geq|neq|approx|propto|infty|sum|int|sin|cos|tan|log|ln|text|mathrm|mathbf|left|right)\b/;

const BINARY_OP_START = /^\\(?:times|cdot|div|pm|mp|leq|geq|neq|approx|propto)\b/;

/**
 * Repairs corrupted KaTeX text that was previously extracted from rendered HTML
 * (where MathML visual text and raw LaTeX <annotation> were concatenated, e.g.
 * "Δv/Δt \Delta v / \Delta t" or "v × t v \times t") and wraps bare LaTeX expressions
 * in $...$ so KaTeX renders them cleanly.
 */
function normalizeMathContent(raw: string): string {
  if (!raw) return raw;
  const trimmed = raw.trim();

  // Fast path: already has $ delimiters
  if (trimmed.includes("$")) {
    return raw;
  }

  // Fast path: plain text without LaTeX commands
  if (!LATEX_CMD_REGEX.test(trimmed)) {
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

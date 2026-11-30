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

function renderKatexCached(latex: string, displayMode: boolean): string {
  const key = `${displayMode ? "D" : "I"}:${latex}`;
  const cached = katexHtmlCache.get(key);
  if (cached !== undefined) {
    return cached;
  }

  const html = katex.renderToString(latex, {
    displayMode,
    throwOnError: false,
    output: "htmlAndMathml",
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
  const hasMath = Boolean(content && content.includes("$"));

  const renderedElements = useMemo(() => {
    if (!content) return null;
    if (!hasMath) return content;

    // Regex to detect $$display math$$ and $inline math$
    // Using positive lookahead or tokenization to accurately preserve order
    const tokens: { type: "text" | "inline_math" | "display_math"; value: string }[] = [];
    let remaining = content;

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
            className={isDisplay ? "block my-2 text-center" : "inline-block px-0.5 align-baseline"}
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
  }, [content, hasMath]);

  return <span className={`math-content ${className}`}>{renderedElements}</span>;
});

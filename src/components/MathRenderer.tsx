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
  /\\(?:Delta|delta|times|frac|dfrac|tfrac|sqrt|cdot|pm|mp|div|theta|alpha|beta|gamma|omega|Omega|mu|pi|sigma|lambda|rho|phi|psi|epsilon|eta|tau|vec|hat|bar|overline|underline|circ|degree|leq|le|geq|ge|neq|ne|lt|gt|approx|propto|infty|sum|int|prod|lim|sin|cos|tan|cot|sec|csc|log|ln|exp|text|mathrm|mathbf|mathbb|mathcal|left|right|to|rightarrow|leftarrow|longrightarrow|longleftarrow|rightleftharpoons|implies|iff|in|notin|subset|cup|cap|binom|quad|qquad|begin|end|lvert|rvert|vert|mid)\b/;

const BINARY_OP_START = /^\\(?:times|cdot|div|pm|mp|leq|le|geq|ge|neq|ne|approx|propto)\b/;

const UNICODE_MATH_GLYPHS = /[−≤≥≠≈×÷±⋅·∑∫√Δδθπαβγω∞∈∉⋯…∣∘°′″⇌⟶→←\u20D7\u203E]/;

const MATH_FUNC_WORDS = /^(?:sin|cos|tan|cot|sec|csc|log|ln|lim|exp|det|mod|deg|max|min|arg|gcd|lcm|inf|sup|Re|Im)$/i;

function mathSkeleton(s: string): string {
  return s
    .replace(/[\u2061-\u2064\u200B-\u200F\uFEFF\u00A0]/g, "")
    .replace(/[\u0300-\u036F\u20D0-\u20FF\u203E\u00AF\u02C6]/g, "")
    // Canonicalize LaTeX superscript-before-subscript (e.g. \text{Al}^+_{\text{(g)}}) to match MathML subscript-before-superscript order
    .replace(/\^(\{[^}]+\}|[0-9]*[+-])_(\{(?:[^{}]|\{[^}]*\})+\}|[A-Za-z0-9()]+)/g, "_$2^$1")
    .replace(/\\(?:begin|end)\{[^}]+\}/g, "")
    .replace(/\\\\/g, "")
    .replace(/\\[\s,;!:]/g, "")
    .replace(/&/g, "")
    .replace(
      /\\(?:frac|dfrac|tfrac|sum|int|prod|sqrt|binom|left|right|text|mathrm|mathbf|boldsymbol|mathbb|mathcal|vec|hat|bar|overline|underline|tilde|dot|ddot|quad|qquad|limits|nolimits)(?![A-Za-z])/g,
      ""
    )
    .replace(/\\rightleftharpoons(?![A-Za-z])/g, "<=>")
    .replace(/⇌/g, "<=>")
    .replace(/\\(?:longrightarrow|rightarrow|to)(?![A-Za-z])/g, "->")
    .replace(/[⟶→]/g, "->")
    .replace(/\\(?:longleftarrow|leftarrow)(?![A-Za-z])/g, "<-")
    .replace(/[⟵←]/g, "<-")
    .replace(/\\(?:lvert|rvert|vert|mid)(?![A-Za-z])/g, "|")
    .replace(/\\\|/g, "|")
    .replace(/∣/g, "|")
    .replace(/\\(?:circ|degree)(?![A-Za-z])/g, "circ")
    .replace(/[∘°]/g, "circ")
    .replace(/′/g, "'")
    .replace(/″/g, "''")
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
    .replace(/[()[\]{}\^_\s]/g, "");
}

function hasPlainProseWord(s: string): boolean {
  const words = s.match(/[A-Za-z]{4,}/g);
  if (!words) return false;
  return words.some((w) => !MATH_FUNC_WORDS.test(w));
}

function repairConcatenatedKatex(trimmed: string): string | null {
  if (/[\u0600-\u06FF]/.test(trimmed)) return null;

  // Single-token or numeric verbatim duplicate from KaTeX extraction (e.g. "n n", "x x", "0 0", "2.5 2.5")
  const singleDup = trimmed.match(/^([A-Za-z]|[0-9]+(?:\.[0-9]+)?)\s+\1$/);
  if (singleDup) {
    return `$${singleDup[1]}$`;
  }

  for (let i = 0; i < trimmed.length; i++) {
    if (!/\s/.test(trimmed[i])) continue;
    const left = trimmed.slice(0, i).trim();
    const right = trimmed.slice(i + 1).trim();
    if (left.length < 2 || right.length < 2) continue;
    // Never start repaired LaTeX with a closing bracket/paren or dangling caret/underscore from the MathML side
    if (/^(?:[)\]}]|[\^_]\s)/.test(right)) continue;

    // Identical math expression repeated verbatim (e.g. "x < 1 x < 1", "A = B A = B", "A + B = B + A A + B = B + A")
    if (left === right) {
      if (/[=<>+\-*/^_|!()[\]]/.test(right) && !hasPlainProseWord(right)) {
        return `$${right}$`;
      }
      continue;
    }

    const rightHasLatex =
      right.includes("\\") ||
      /\^\{|\_\{|\^[A-Za-z0-9]|_[A-Za-z0-9]/.test(right);
    const leftHasUnicodeMath = UNICODE_MATH_GLYPHS.test(left);
    const leftSpaces = (left.match(/\s/g) || []).length;
    const rightSpaces = (right.match(/\s/g) || []).length;
    const leftMoreSpacesCompactRight =
      leftSpaces > rightSpaces &&
      /[0-9=<>+\-*/^_|!()[\]]/.test(right) &&
      !hasPlainProseWord(right);

    if (!rightHasLatex && !leftHasUnicodeMath && !leftMoreSpacesCompactRight) {
      continue;
    }

    const skelRight = mathSkeleton(right);
    const minSkelLen = rightHasLatex ? 1 : 2;
    if (skelRight.length >= minSkelLen && mathSkeleton(left) === skelRight) {
      return `$${right}$`;
    }
  }

  return null;
}

const PROSE_CONNECTOR_IN_MATH =
  /(\s+)(and|or|is|are|was|were|where|find|then|so|that|for|the|if|when|what|which|identify|calculate|prove|show|added|such|with)\b/i;

/**
 * Repairs inline `$` blocks that were never closed before plain English prose,
 * including cases where an EVEN number of `$` signs are missing their closing `$`
 * (e.g. "where $\frac{3\pi}{2} and $\pi , find $\sin(\alpha+\beta)$").
 */
function repairUnclosedMathBeforeProse(raw: string): string {
  let result = "";
  let i = 0;

  while (i < raw.length) {
    // Preserve $$...$$ display blocks intact
    if (raw[i] === "$" && raw[i + 1] === "$") {
      const end = raw.indexOf("$$", i + 2);
      if (end !== -1) {
        result += raw.slice(i, end + 2);
        i = end + 2;
        continue;
      }
    }

    if (raw[i] === "$") {
      const next = raw.indexOf("$", i + 1);
      if (next !== -1 && !raw.slice(i + 1, next).includes("\n")) {
        const inner = raw.slice(i + 1, next);
        // Strip \text{...} / \mathrm{...} before checking for accidental English prose
        const stripped = inner.replace(/\\(?:text|mathrm|mathbf|operatorname)\{[^}]*\}/g, (m) =>
          "_".repeat(m.length)
        );
        const proseMatch = stripped.match(PROSE_CONNECTOR_IN_MATH);
        if (proseMatch && proseMatch.index !== undefined && proseMatch.index > 0) {
          const splitIdx = proseMatch.index;
          const mathPart = inner.slice(0, splitIdx).replace(/[\s,]+$/, "");
          const trailingBetween = inner.slice(mathPart.length);
          if (mathPart.length > 0 && !/^\d{2,}(?:,\d{3})*(?:\.\d+)?$/.test(mathPart)) {
            result += `$${mathPart}$${trailingBetween}`;
            // Leave the `next` `$` to be processed in the next iteration as a fresh opening `$`
            i = next;
            continue;
          }
        }
        result += raw.slice(i, next + 1);
        i = next + 1;
        continue;
      }
    }

    result += raw[i];
    i++;
  }

  return result;
}

/**
 * Repairs strings with unclosed or unpaired single `$` delimiters:
 * 1) Unclosed `$` before plain English prose (even or odd count), e.g.:
 *    "where $\frac{3\pi}{2} and $\pi , find $\sin(\alpha+\beta)$"
 * 2) Missing opening `$` before LaTeX with a trailing `$`, e.g.:
 *    "Solve the equation: \frac{1}{3x} = 1 $" -> "Solve the equation: $\frac{1}{3x} = 1$"
 *    "Evaluate: \begin{vmatrix} 1 & 2 \\ 3 & 4 \end{vmatrix} $"
 * 3) Unclosed opening `$` before trailing punctuation/prose, e.g.:
 *    "valid if $|x| ?" -> "valid if $|x|$ ?"
 */
function repairUnpairedDollarSigns(raw: string): string {
  const preRepaired = repairUnclosedMathBeforeProse(raw);

  // Strip balanced $$...$$ blocks temporarily to count single $ signs accurately
  const withoutDisplay = preRepaired.replace(/\$\$[\s\S]+?\$\$/g, "");
  const singleDollars = withoutDisplay.match(/\$/g);
  if (!singleDollars || singleDollars.length % 2 === 0) {
    return preRepaired;
  }

  const trimmed = preRepaired.trim();
  if (trimmed === "$") {
    return preRepaired;
  }

  // Case A: Trailing `$` (possibly followed by punctuation) with LaTeX before it and missing opening `$`
  const trailingMatch = trimmed.match(/^([\s\S]*?)\s*\$([.,?!;]*)$/);
  if (trailingMatch && LATEX_CMD_REGEX.test(trailingMatch[1])) {
    const body = trailingMatch[1];
    const trailingPunct = trailingMatch[2] || "";

    // Find the first LaTeX command AFTER any already-closed `$...$` blocks
    const lastClosedDollar = body.lastIndexOf("$");
    const searchStart = lastClosedDollar !== -1 ? lastClosedDollar + 1 : 0;
    const relLatex = body.slice(searchStart).search(LATEX_CMD_REGEX);
    const firstLatex = relLatex !== -1 ? searchStart + relLatex : -1;

    if (firstLatex !== -1) {
      // Prefer splitting right after the last colon before firstLatex, as long as no `$` lies between
      const colonIdx = body.lastIndexOf(":", firstLatex);
      if (colonIdx !== -1 && colonIdx >= searchStart) {
        const prefix = body.slice(0, colonIdx + 1);
        const mathPart = body.slice(colonIdx + 1).trim();
        if (mathPart) {
          return `${prefix} $${mathPart}$${trailingPunct}`;
        }
      }

      if (firstLatex === 0) {
        return `$${body.trim()}$${trailingPunct}`;
      }

      const prefix = body.slice(0, firstLatex).trimEnd();
      const mathPart = body.slice(firstLatex).trim();
      if (mathPart) {
        return prefix ? `${prefix} $${mathPart}$${trailingPunct}` : `$${mathPart}$${trailingPunct}`;
      }
    }
  }

  // Case B: Unclosed opening `$` followed by short math token before punctuation or end of string
  // Scan single `$` positions so we catch an unclosed `$` even when later balanced `$...$` exist
  // (e.g. "If for $x , then the Left Hand Limit at $x=2$ is:")
  const unclosedInline = preRepaired.replace(
    /\$([^\s$,.?!;]{1,32}(?:\s*[=<>+\-*/]\s*[^\s$,.?!;]{1,20})?)(\s+[,.?!;])/,
    (match, mathTok: string, trailing: string) => {
      // Avoid touching currency amounts like "$50" or "$1,000"
      if (/^\d{2,}(?:,\d{3})*(?:\.\d+)?$/.test(mathTok) || /^\d+,\d{3}/.test(mathTok)) {
        return match;
      }
      return `$${mathTok}$${trailing}`;
    }
  );
  if (unclosedInline !== preRepaired) {
    return unclosedInline;
  }

  const lastDollar = preRepaired.lastIndexOf("$");
  if (lastDollar !== -1) {
    const after = preRepaired.slice(lastDollar + 1);
    if (!/^\s*(?:\d+(?:,\d{3})+|\d{2,})(?:\.\d+)?(?:\s|$|[.,?!;])/.test(after)) {
      const tokenMatch = after.match(
        /^([^\s$,.?!;]{1,32}(?:\s*[=<>+\-*/]\s*[^\s$,.?!;]{1,20})?)(\s*(?:[,.?!;]|$))/
      );
      if (tokenMatch && tokenMatch[1]) {
        const before = preRepaired.slice(0, lastDollar);
        const mathTok = tokenMatch[1];
        const rest = after.slice(mathTok.length);
        return `${before}$${mathTok}$${rest}`;
      }
    }
  }

  return preRepaired;
}

/**
 * Repairs control characters that happen when raw LaTeX like \frac, \beta, or \rightarrow
 * was unescaped through JSON (\f -> formfeed \x0C, \b -> backspace \x08, \t -> tab \x09, \r/\n -> ightarrow).
 */
function repairControlCharLatex(s: string): string {
  return s
    .replace(/\x08(?=eta\b|inom\b|egin\b|ar\b)/g, "\\b")
    .replace(/\x0c(?=rac\b)/g, "\\f")
    .replace(/\x09(?=heta\b|an\b|imes\b|ext\b|frac\b|au\b)/g, "\\t")
    .replace(/\x0d(?=ightarrow\b|ightleftharpoons\b|ight\b|ho\b)/g, "\\r")
    .replace(/\n(?=ightarrow\b|ightleftharpoons\b)/g, "\\r");
}

/**
 * Repairs corrupted KaTeX text that was previously extracted from rendered HTML
 * (where MathML visual text and raw LaTeX <annotation> were concatenated, e.g.
 * "Δv/Δt \Delta v / \Delta t" or "1 + n x ≤ ( 1 + x ) n 1+nx \le (1+x)^n")
 * and wraps bare LaTeX expressions in $...$ so KaTeX renders them cleanly.
 */
export function normalizeMathContent(raw: string): string {
  if (!raw) return raw;

  // Repair accidental JSON-unescaped control chars (\frac, \beta, \theta, \times, \tan, \rightarrow)
  let working = /[\x08\x09\x0c\x0d\n]/.test(raw) ? repairControlCharLatex(raw) : raw;

  // Convert standard LaTeX \( ... \) and \[ ... \] delimiters to $ ... $ / $$ ... $$
  if (working.includes("\\(") && working.includes("\\)")) {
    working = working.replace(/\\\(([\s\S]+?)\\\)/g, (_m, inner: string) => `$${inner.trim()}$`);
  }
  if (working.includes("\\[") && working.includes("\\]")) {
    working = working.replace(/\\\[([\s\S]+?)\\\]/g, (_m, inner: string) => `$$${inner.trim()}$$`);
  }

  const trimmed = working.trim();

  // Fast path: already has $ delimiters (repair unpaired $ if present)
  if (trimmed.includes("$")) {
    return repairUnpairedDollarSigns(working);
  }

  // Repair concatenated MathML + LaTeX strings
  const repaired = repairConcatenatedKatex(trimmed);
  if (repaired) {
    return repaired;
  }

  // Fast path: plain text without LaTeX commands
  if (!LATEX_CMD_REGEX.test(trimmed)) {
    // Handle standalone or inline bare caret exponents (e.g. "2 ^2", "4.3^2", "2^{n}") and braced subscripts (e.g. "x_{n}")
    if (
      (trimmed.includes("^") || trimmed.includes("_{")) &&
      !/[\u0600-\u06FF]/.test(trimmed) &&
      !/https?:/.test(trimmed)
    ) {
      const wrappedSupSub = working.replace(
        /([A-Za-z0-9.)]+)\s*(?:\^(\{[^}]+\}|[+-]?[A-Za-z0-9]+)|_(\{[^}]+\}))/g,
        (_m, base: string, sup: string | undefined, sub: string | undefined) => {
          if (sup !== undefined) {
            const formattedExp = sup.startsWith("{") ? sup : `{${sup}}`;
            return `$${base}^${formattedExp}$`;
          }
          return `$${base}_${sub}$`;
        }
      );
      if (wrappedSupSub !== working) {
        return wrappedSupSub;
      }
    }
    return working;
  }

  const firstLatexIdx = trimmed.search(LATEX_CMD_REGEX);
  if (firstLatexIdx >= 0) {
    const before = trimmed.slice(0, firstLatexIdx);
    const latexTail = trimmed.slice(firstLatexIdx);

    const hasVisualMathGlyph = /[Δδ×÷±≤≥≠≈∝∞√∑∫°∘²³⁰¹⁴⁵⁶⁷⁸⁹θπαβγωμσλρ∣⇌⟶→←]/.test(before);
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
      const proseBefore = before.replace(/[Δδ×÷±≤≥≠≈∝∞√∑∫°∘²³⁰¹⁴⁵⁶⁷⁸⁹θπαβγωμσλρ∣⇌⟶→←A-Za-z0-9/().^_\-+\s]/g, "");
      if (proseBefore.length === 0 && before.length < 40) {
        return `$${cleanedLatex.trim()}$`;
      }
    }

    // Bare LaTeX formula (e.g. "\Delta v / \Delta t" or "v \times t"), keeping leading English prose outside $...$
    if (trimmed.length <= 120 && !/[.?!]\s+[A-Z]/.test(trimmed) && !/[\u0600-\u06FF]/.test(trimmed)) {
      if (firstLatexIdx > 0 && hasPlainProseWord(before)) {
        const prefix = before.trimEnd();
        const mathPart = latexTail.trim();
        return prefix ? `${prefix} $${mathPart}$` : `$${mathPart}$`;
      }
      return `$${trimmed}$`;
    }
  }

  return working;
}

const KATEX_MACROS: Record<string, string> = {
  "\\overparen": "\\overset{\\frown}{#1}",
};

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
    macros: KATEX_MACROS,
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

      // Check inline math $...$ (avoiding double $, empty $, or currency pairs like "$50 and ... $10")
      const inlineMatch = remaining.match(/^\$([^\$\n]+?)\$/);
      if (inlineMatch) {
        const innerVal = inlineMatch[1];
        const looksLikeCurrencyProse =
          /^\d+(?:,\d{3})*(?:\.\d{1,2})?\s+[A-Za-z]{2,}/.test(innerVal) &&
          !innerVal.includes("\\") &&
          !/[=<>^_]/.test(innerVal);
        if (!looksLikeCurrencyProse) {
          tokens.push({ type: "inline_math", value: innerVal });
          remaining = remaining.slice(inlineMatch[0].length);
          continue;
        }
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
      const isWideMath =
        !isDisplay &&
        (token.value.includes("\\begin{") || token.value.length > 48);
      try {
        const html = renderKatexCached(token.value, isDisplay);

        return (
          <span
            key={index}
            dir="ltr"
            style={{ direction: "ltr", unicodeBidi: "isolate" }}
            className={
              isDisplay
                ? "block my-2 text-center max-w-full overflow-x-auto overflow-y-hidden py-1"
                : isWideMath
                ? "inline-block px-0.5 py-1 align-middle max-w-full overflow-x-auto overflow-y-hidden whitespace-nowrap"
                : "inline-block px-0.5 align-baseline whitespace-nowrap"
            }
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

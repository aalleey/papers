import type { Question } from "@/lib/types";

export interface BoardCitations {
  boards: string[];
  years: string[];
  tags: string[];
  count: number;
  isMostRepeated: boolean;
  importanceScore: number;
}

interface BoardPattern {
  canonical: string;
  shortLabel: string;
  regex: RegExp;
}

const BOARD_PATTERNS: BoardPattern[] = [
  { canonical: "Lahore", shortLabel: "LHR", regex: /\b(?:bise\s*)?(?:lahore|lhr)\b/gi },
  { canonical: "Gujranwala", shortLabel: "GRW", regex: /\b(?:bise\s*)?(?:gujranwala|grw|guj)\b/gi },
  { canonical: "Rawalpindi", shortLabel: "RWP", regex: /\b(?:bise\s*)?(?:rawalpindi|rwp|pindi)\b/gi },
  { canonical: "Faisalabad", shortLabel: "FSD", regex: /\b(?:bise\s*)?(?:faisalabad|fsd)\b/gi },
  { canonical: "Multan", shortLabel: "MLT", regex: /\b(?:bise\s*)?(?:multan|mlt|mtn)\b/gi },
  { canonical: "Sargodha", shortLabel: "SGD", regex: /\b(?:bise\s*)?(?:sargodha|sgd|srg)\b/gi },
  { canonical: "Bahawalpur", shortLabel: "BWP", regex: /\b(?:bise\s*)?(?:bahawalpur|bwp)\b/gi },
  {
    canonical: "DG Khan",
    shortLabel: "DGK",
    regex: /\b(?:bise\s*)?(?:d\.?\s*g\.?\s*khan|dera\s+ghazi\s+khan|dgk)\b/gi,
  },
  { canonical: "Sahiwal", shortLabel: "SWL", regex: /\b(?:bise\s*)?(?:sahiwal|swl|shw)\b/gi },
  { canonical: "FBISE", shortLabel: "FBISE", regex: /\b(?:fbise|federal(?:\s+board)?)\b/gi },
  { canonical: "Punjab", shortLabel: "Punjab", regex: /\b(?:punjab(?:\s+board)?|pbise)\b/gi },
];

const YEAR_REGEX = /\b(201[4-9]|202[0-7])\b/g;

const EXPLICIT_REPEATED_REGEX =
  /\b(?:most\s+repeated|frequently\s+repeated|repeated(?:\s+in\s+boards?)?|very\s+important|v\.?\s*imp\.?|high\s*yield|board\s+favou?rite|[2-9]\s*(?:times|x))\b/i;

const IMPORTANT_MARKER_REGEX = /\b(?:important|imp\.?|guess|board|past\s*paper)\b/i;

const REPEAT_COUNT_REGEX = /\b([2-9]|1[0-9])\s*(?:times|x)\b/i;

function combineQuestionSources(q: Question): string {
  const parts = [q.source_ref, q.source_note, q.concept_tag]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .map((v) => v.trim());
  return parts.join(" | ");
}

/**
 * Extracts board names, past-paper years (2014–2027), compact citation tags,
 * repetition status, and a composite importance score from a question's metadata.
 */
export function extractBoardCitations(q: Question): BoardCitations {
  const combined = combineQuestionSources(q);

  const boardsSet = new Set<string>();
  const yearsSet = new Set<string>();
  const pairedTagsSet = new Set<string>();

  if (combined) {
    // 1. Collect all unique boards
    for (const bp of BOARD_PATTERNS) {
      bp.regex.lastIndex = 0;
      if (bp.regex.test(combined)) {
        boardsSet.add(bp.canonical);
      }
    }

    // 2. Collect all unique years (2014–2027)
    YEAR_REGEX.lastIndex = 0;
    let yearMatch: RegExpExecArray | null;
    while ((yearMatch = YEAR_REGEX.exec(combined)) !== null) {
      yearsSet.add(yearMatch[1]);
    }

    // 3. Pair boards with adjacent years in each segment (e.g., "LHR 2022, 2023" or "GRW-2021")
    const segments = combined.split(/[;|/]+/);
    for (const segment of segments) {
      // Find board occurrences with positions
      const boardHits: { index: number; end: number; canonical: string; shortLabel: string }[] = [];
      for (const bp of BOARD_PATTERNS) {
        bp.regex.lastIndex = 0;
        let m: RegExpExecArray | null;
        while ((m = bp.regex.exec(segment)) !== null) {
          boardHits.push({
            index: m.index,
            end: m.index + m[0].length,
            canonical: bp.canonical,
            shortLabel: bp.shortLabel,
          });
        }
      }
      boardHits.sort((a, b) => a.index - b.index);

      if (boardHits.length > 0) {
        for (let i = 0; i < boardHits.length; i++) {
          const cur = boardHits[i];
          const nextStart = i + 1 < boardHits.length ? boardHits[i + 1].index : segment.length;
          const sliceAfter = segment.slice(cur.end, nextStart);
          YEAR_REGEX.lastIndex = 0;
          let ym: RegExpExecArray | null;
          let foundForBoard = false;
          while ((ym = YEAR_REGEX.exec(sliceAfter)) !== null) {
            pairedTagsSet.add(`${cur.shortLabel} ${ym[1]}`);
            foundForBoard = true;
          }
          // Handle "2023 Lahore" (year immediately before board)
          if (!foundForBoard) {
            const prevEnd = i > 0 ? boardHits[i - 1].end : 0;
            const sliceBefore = segment.slice(prevEnd, cur.index);
            const beforeYears = Array.from(sliceBefore.matchAll(/\b(201[4-9]|202[0-7])\b/g));
            if (beforeYears.length > 0) {
              const lastYear = beforeYears[beforeYears.length - 1][1];
              pairedTagsSet.add(`${cur.shortLabel} ${lastYear}`);
            }
          }
        }
      }
    }
  }

  const boards = Array.from(boardsSet);
  const years = Array.from(yearsSet).sort((a, b) => Number(b) - Number(a));

  // Build compact display tags
  const tags: string[] = [];
  if (pairedTagsSet.size > 0) {
    // Sort paired tags newest year first
    tags.push(
      ...Array.from(pairedTagsSet).sort((a, b) => {
        const ya = Number(a.match(/\d{4}/)?.[0] || 0);
        const yb = Number(b.match(/\d{4}/)?.[0] || 0);
        return yb - ya;
      })
    );
  } else if (boards.length > 0 && years.length > 0) {
    for (const b of boards) {
      const shortLabel = BOARD_PATTERNS.find((bp) => bp.canonical === b)?.shortLabel || b;
      for (const y of years) {
        tags.push(`${shortLabel} ${y}`);
      }
    }
  } else if (boards.length > 0) {
    tags.push(...boards);
  } else if (years.length > 0) {
    tags.push(...years.map((y) => `Board ${y}`));
  }

  // Detect explicit repetition counts or markers
  const explicitRepeated = combined ? EXPLICIT_REPEATED_REGEX.test(combined) : false;
  const repeatCountMatch = combined ? combined.match(REPEAT_COUNT_REGEX) : null;
  const explicitCount = repeatCountMatch ? Number(repeatCountMatch[1]) : 0;

  const citationCount = Math.max(
    pairedTagsSet.size,
    years.length,
    boards.length,
    explicitCount
  );

  const isMostRepeated = citationCount >= 2 || explicitRepeated;

  // Compute composite importance score for ranking
  let importanceScore = 0;

  if (isMostRepeated) importanceScore += 50;
  importanceScore += Math.min(citationCount, 8) * 14;
  importanceScore += Math.min(boards.length, 6) * 8;
  importanceScore += Math.min(years.length, 6) * 10;

  // Recency bonus for recent board exams
  if (years.length > 0) {
    const newestYear = Number(years[0]);
    if (newestYear >= 2024) importanceScore += 14;
    else if (newestYear >= 2022) importanceScore += 10;
    else if (newestYear >= 2019) importanceScore += 5;
  }

  // Source weight: past_paper and textbook exercise questions are highest priority for board exams
  if (q.source === "past_paper") importanceScore += 22;
  else if (q.source === "exercise") importanceScore += 18;
  else importanceScore += 4;

  if (combined && IMPORTANT_MARKER_REGEX.test(combined)) {
    importanceScore += 8;
  }

  // Slight tie-breaker for questions with answers/translations ready
  const hasAnswer = Boolean(q.translations?.some((t) => Boolean(t.answer && t.answer.trim())));
  if (hasAnswer) importanceScore += 2;

  return {
    boards,
    years,
    tags,
    count: citationCount,
    isMostRepeated,
    importanceScore,
  };
}

/**
 * Returns all unique past-paper years found across the given questions, sorted newest first.
 */
export function getAvailablePastPaperYears(questions: Question[]): string[] {
  const yearSet = new Set<string>();
  for (const q of questions) {
    const { years } = extractBoardCitations(q);
    for (const y of years) {
      yearSet.add(y);
    }
  }
  return Array.from(yearSet).sort((a, b) => Number(b) - Number(a));
}

/**
 * Selects up to `limit` (default 20) highest-importance questions balanced across
 * MCQs, Short Questions, and Long Questions, prioritizing most-repeated,
 * multi-board/recent past papers, and textbook exercise questions.
 */
export function selectTopImportantQuestions(questions: Question[], limit = 20): Question[] {
  if (!questions.length || limit <= 0) return [];
  const cap = Math.min(limit, questions.length);

  // Score every question once (stable index tie-breaker)
  const scored = questions.map((q, idx) => ({
    question: q,
    citations: extractBoardCitations(q),
    idx,
  }));

  const sortByImportance = (
    a: (typeof scored)[number],
    b: (typeof scored)[number]
  ) => {
    if (b.citations.importanceScore !== a.citations.importanceScore) {
      return b.citations.importanceScore - a.citations.importanceScore;
    }
    if (Number(b.citations.isMostRepeated) !== Number(a.citations.isMostRepeated)) {
      return Number(b.citations.isMostRepeated) - Number(a.citations.isMostRepeated);
    }
    if (b.citations.count !== a.citations.count) {
      return b.citations.count - a.citations.count;
    }
    return a.idx - b.idx;
  };

  const mcqs = scored.filter((s) => s.question.type === "mcq").sort(sortByImportance);
  const shorts = scored.filter((s) => s.question.type === "short").sort(sortByImportance);
  const longs = scored.filter((s) => s.question.type === "long").sort(sortByImportance);

  // Target balanced distribution (for 20: 8 MCQs, 9 Shorts, 3 Longs)
  let mcqTarget = Math.round(cap * 0.4);
  let longTarget = longs.length > 0 ? Math.max(1, Math.round(cap * 0.15)) : 0;
  let shortTarget = Math.max(0, cap - mcqTarget - longTarget);

  const pickedMcqs = mcqs.slice(0, mcqTarget);
  const pickedShorts = shorts.slice(0, shortTarget);
  const pickedLongs = longs.slice(0, longTarget);

  const pickedIds = new Set<string>([
    ...pickedMcqs.map((s) => s.question.id),
    ...pickedShorts.map((s) => s.question.id),
    ...pickedLongs.map((s) => s.question.id),
  ]);

  // Fill any remaining slots (when a category had fewer questions than its target)
  const remainingSlots = cap - pickedIds.size;
  if (remainingSlots > 0) {
    const leftovers = scored
      .filter((s) => !pickedIds.has(s.question.id))
      .sort(sortByImportance)
      .slice(0, remainingSlots);

    for (const item of leftovers) {
      pickedIds.add(item.question.id);
      if (item.question.type === "mcq") pickedMcqs.push(item);
      else if (item.question.type === "short") pickedShorts.push(item);
      else pickedLongs.push(item);
    }
  }

  return [
    ...pickedMcqs.map((s) => s.question),
    ...pickedShorts.map((s) => s.question),
    ...pickedLongs.map((s) => s.question),
  ];
}

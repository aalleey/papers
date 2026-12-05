import type { Chapter, Question, QuestionDifficulty } from "@/lib/types";

export type BoardStyle = "punjab" | "fbise";
export type BlueprintDifficultyMix = "balanced" | "easy" | "medium" | "hard";
export type BlueprintSourcePref = "mixed" | "exercise" | "past_paper" | "extra";

export interface BlueprintShortGroup {
  questionNumber: number;
  titleEn: string;
  titleUr: string;
  chapterNumbers?: number[];
  totalQuestions: number;
  attemptCount: number;
  marksPerQuestion: number;
}

export interface BlueprintLongConfig {
  startQuestionNumber: number;
  titleEn: string;
  titleUr: string;
  totalQuestions: number;
  attemptCount: number;
  marksPerQuestion: number;
  chapterNumbers?: number[];
}

export interface BoardBlueprintDefinition {
  id: string;
  name: string;
  boardStyle: BoardStyle;
  headerStyle: "style1" | "style2";
  subjectKeys: string[];
  totalMarks: number;
  timeDuration: string;
  mcq: {
    count: number;
    marksPerQuestion: number;
  };
  shortGroups: BlueprintShortGroup[];
  longSection: BlueprintLongConfig;
}

export interface GeneratedBlueprintSection {
  questionNumber: number;
  titleEn: string;
  titleUr: string;
  attemptCount: number;
  totalQuestions: number;
  marksPerQuestion: number;
  questionIds: string[];
}

export interface PaperBlueprintSnapshot {
  blueprintId: string;
  blueprintName: string;
  boardStyle: BoardStyle;
  headerStyle: "style1" | "style2";
  subjectId: string;
  classId?: string;
  chapterIds?: string[];
  timeDuration: string;
  targetTotalMarks: number;
  mcqMarksPerQuestion: number;
  shortGroups: GeneratedBlueprintSection[];
  longSection: {
    startQuestionNumber: number;
    titleEn: string;
    titleUr: string;
    attemptCount: number;
    totalQuestions: number;
    marksPerQuestion: number;
    questionIds: string[];
  };
  warnings: string[];
  seed: number;
}

export const BOARD_BLUEPRINTS: BoardBlueprintDefinition[] = [
  // ================= BISE PUNJAB (Style 1) =================
  {
    id: "punjab-computer-50",
    name: "BISE Punjab — Computer Science (50 Marks)",
    boardStyle: "punjab",
    headerStyle: "style1",
    subjectKeys: ["computer", "computer science", "ics", "کمپیوٹر"],
    totalMarks: 50,
    timeDuration: "2:00 hrs",
    mcq: { count: 10, marksPerQuestion: 1 },
    shortGroups: [
      {
        questionNumber: 2,
        titleEn: "Short Questions (Part I)",
        titleUr: "مختصر سوالات (حصہ اول)",
        totalQuestions: 6,
        attemptCount: 4,
        marksPerQuestion: 2,
      },
      {
        questionNumber: 3,
        titleEn: "Short Questions (Part II)",
        titleUr: "مختصر سوالات (حصہ دوم)",
        totalQuestions: 6,
        attemptCount: 4,
        marksPerQuestion: 2,
      },
      {
        questionNumber: 4,
        titleEn: "Short Questions (Part III)",
        titleUr: "مختصر سوالات (حصہ سوم)",
        totalQuestions: 6,
        attemptCount: 4,
        marksPerQuestion: 2,
      },
    ],
    longSection: {
      startQuestionNumber: 5,
      titleEn: "Long / Detailed Questions",
      titleUr: "تفصیلی سوالات",
      totalQuestions: 3,
      attemptCount: 2,
      marksPerQuestion: 8,
    },
  },
  {
    id: "punjab-math-75",
    name: "BISE Punjab — Mathematics (75 Marks)",
    boardStyle: "punjab",
    headerStyle: "style1",
    subjectKeys: ["math", "mathematics", "ریاضی"],
    totalMarks: 75,
    timeDuration: "2:30 hrs",
    mcq: { count: 15, marksPerQuestion: 1 },
    shortGroups: [
      {
        questionNumber: 2,
        titleEn: "Short Questions (Part I)",
        titleUr: "مختصر سوالات (حصہ اول)",
        totalQuestions: 9,
        attemptCount: 6,
        marksPerQuestion: 2,
      },
      {
        questionNumber: 3,
        titleEn: "Short Questions (Part II)",
        titleUr: "مختصر سوالات (حصہ دوم)",
        totalQuestions: 9,
        attemptCount: 6,
        marksPerQuestion: 2,
      },
      {
        questionNumber: 4,
        titleEn: "Short Questions (Part III)",
        titleUr: "مختصر سوالات (حصہ سوم)",
        totalQuestions: 9,
        attemptCount: 6,
        marksPerQuestion: 2,
      },
    ],
    longSection: {
      startQuestionNumber: 5,
      titleEn: "Long / Detailed Questions",
      titleUr: "تفصیلی سوالات",
      totalQuestions: 5,
      attemptCount: 3,
      marksPerQuestion: 8,
    },
  },
  {
    id: "punjab-science-60",
    name: "BISE Punjab — Science (60 Marks)",
    boardStyle: "punjab",
    headerStyle: "style1",
    subjectKeys: ["physics", "chemistry", "biology", "طبیعیات", "کیمیا", "حیاتیات"],
    totalMarks: 60,
    timeDuration: "2:00 hrs",
    mcq: { count: 12, marksPerQuestion: 1 },
    shortGroups: [
      {
        questionNumber: 2,
        titleEn: "Short Questions (Part I)",
        titleUr: "مختصر سوالات (حصہ اول)",
        totalQuestions: 8,
        attemptCount: 5,
        marksPerQuestion: 2,
      },
      {
        questionNumber: 3,
        titleEn: "Short Questions (Part II)",
        titleUr: "مختصر سوالات (حصہ دوم)",
        totalQuestions: 8,
        attemptCount: 5,
        marksPerQuestion: 2,
      },
      {
        questionNumber: 4,
        titleEn: "Short Questions (Part III)",
        titleUr: "مختصر سوالات (حصہ سوم)",
        totalQuestions: 8,
        attemptCount: 5,
        marksPerQuestion: 2,
      },
    ],
    longSection: {
      startQuestionNumber: 5,
      titleEn: "Long / Detailed Questions",
      titleUr: "تفصیلی سوالات",
      totalQuestions: 3,
      attemptCount: 2,
      marksPerQuestion: 9,
    },
  },
  {
    id: "punjab-languages-75",
    name: "BISE Punjab — Languages (75 Marks)",
    boardStyle: "punjab",
    headerStyle: "style1",
    subjectKeys: ["english", "urdu", "انگریزی", "اردو"],
    totalMarks: 75,
    timeDuration: "2:30 hrs",
    mcq: { count: 15, marksPerQuestion: 1 },
    shortGroups: [
      {
        questionNumber: 2,
        titleEn: "Short Questions (Part I)",
        titleUr: "مختصر سوالات (حصہ اول)",
        totalQuestions: 8,
        attemptCount: 5,
        marksPerQuestion: 2,
      },
      {
        questionNumber: 3,
        titleEn: "Short Questions (Part II)",
        titleUr: "مختصر سوالات (حصہ دوم)",
        totalQuestions: 8,
        attemptCount: 5,
        marksPerQuestion: 2,
      },
    ],
    longSection: {
      startQuestionNumber: 4,
      titleEn: "Long / Detailed Questions",
      titleUr: "تفصیلی سوالات",
      totalQuestions: 5,
      attemptCount: 4,
      marksPerQuestion: 10,
    },
  },
  {
    id: "punjab-generic-50",
    name: "BISE Punjab — Standard Pattern (50 Marks)",
    boardStyle: "punjab",
    headerStyle: "style1",
    subjectKeys: [],
    totalMarks: 50,
    timeDuration: "2:00 hrs",
    mcq: { count: 10, marksPerQuestion: 1 },
    shortGroups: [
      {
        questionNumber: 2,
        titleEn: "Short Questions (Part I)",
        titleUr: "مختصر سوالات (حصہ اول)",
        totalQuestions: 6,
        attemptCount: 4,
        marksPerQuestion: 2,
      },
      {
        questionNumber: 3,
        titleEn: "Short Questions (Part II)",
        titleUr: "مختصر سوالات (حصہ دوم)",
        totalQuestions: 6,
        attemptCount: 4,
        marksPerQuestion: 2,
      },
      {
        questionNumber: 4,
        titleEn: "Short Questions (Part III)",
        titleUr: "مختصر سوالات (حصہ سوم)",
        totalQuestions: 6,
        attemptCount: 4,
        marksPerQuestion: 2,
      },
    ],
    longSection: {
      startQuestionNumber: 5,
      titleEn: "Long / Detailed Questions",
      titleUr: "تفصیلی سوالات",
      totalQuestions: 3,
      attemptCount: 2,
      marksPerQuestion: 8,
    },
  },

  // ================= FEDERAL BOARD / FBISE (Style 2) =================
  {
    id: "fbise-computer-55",
    name: "Federal Board (FBISE) — Computer Science (55 Marks)",
    boardStyle: "fbise",
    headerStyle: "style2",
    subjectKeys: ["computer", "computer science", "ics", "کمپیوٹر"],
    totalMarks: 55,
    timeDuration: "2:30 hrs",
    mcq: { count: 12, marksPerQuestion: 1 },
    shortGroups: [
      {
        questionNumber: 2,
        titleEn: "Section-B: Short Questions",
        titleUr: "حصہ دوم: مختصر سوالات",
        totalQuestions: 13,
        attemptCount: 9,
        marksPerQuestion: 3,
      },
    ],
    longSection: {
      startQuestionNumber: 3,
      titleEn: "Section-C: Long Questions",
      titleUr: "حصہ سوم: تفصیلی سوالات",
      totalQuestions: 3,
      attemptCount: 2,
      marksPerQuestion: 8,
    },
  },
  {
    id: "fbise-math-75",
    name: "Federal Board (FBISE) — Mathematics (75 Marks)",
    boardStyle: "fbise",
    headerStyle: "style2",
    subjectKeys: ["math", "mathematics", "ریاضی"],
    totalMarks: 75,
    timeDuration: "3:00 hrs",
    mcq: { count: 15, marksPerQuestion: 1 },
    shortGroups: [
      {
        questionNumber: 2,
        titleEn: "Section-B: Short Questions",
        titleUr: "حصہ دوم: مختصر سوالات",
        totalQuestions: 14,
        attemptCount: 9,
        marksPerQuestion: 4,
      },
    ],
    longSection: {
      startQuestionNumber: 3,
      titleEn: "Section-C: Long Questions",
      titleUr: "حصہ سوم: تفصیلی سوالات",
      totalQuestions: 5,
      attemptCount: 3,
      marksPerQuestion: 8,
    },
  },
  {
    id: "fbise-science-65",
    name: "Federal Board (FBISE) — Science (65 Marks)",
    boardStyle: "fbise",
    headerStyle: "style2",
    subjectKeys: ["physics", "chemistry", "biology", "طبیعیات", "کیمیا", "حیاتیات"],
    totalMarks: 65,
    timeDuration: "3:00 hrs",
    mcq: { count: 12, marksPerQuestion: 1 },
    shortGroups: [
      {
        questionNumber: 2,
        titleEn: "Section-B: Short Questions",
        titleUr: "حصہ دوم: مختصر سوالات",
        totalQuestions: 15,
        attemptCount: 11,
        marksPerQuestion: 3,
      },
    ],
    longSection: {
      startQuestionNumber: 3,
      titleEn: "Section-C: Long Questions",
      titleUr: "حصہ سوم: تفصیلی سوالات",
      totalQuestions: 3,
      attemptCount: 2,
      marksPerQuestion: 10,
    },
  },
  {
    id: "fbise-generic-50",
    name: "Federal Board (FBISE) — Standard Pattern (50 Marks)",
    boardStyle: "fbise",
    headerStyle: "style2",
    subjectKeys: [],
    totalMarks: 50,
    timeDuration: "2:30 hrs",
    mcq: { count: 10, marksPerQuestion: 1 },
    shortGroups: [
      {
        questionNumber: 2,
        titleEn: "Section-B: Short Questions",
        titleUr: "حصہ دوم: مختصر سوالات",
        totalQuestions: 12,
        attemptCount: 8,
        marksPerQuestion: 3,
      },
    ],
    longSection: {
      startQuestionNumber: 3,
      titleEn: "Section-C: Long Questions",
      titleUr: "حصہ سوم: تفصیلی سوالات",
      totalQuestions: 3,
      attemptCount: 2,
      marksPerQuestion: 8,
    },
  },
];

export function resolveBoardBlueprint(
  subjectName: string,
  boardStyle: BoardStyle
): BoardBlueprintDefinition {
  const normalized = (subjectName || "").trim().toLowerCase();
  const candidates = BOARD_BLUEPRINTS.filter((b) => b.boardStyle === boardStyle);

  const matched = candidates.find(
    (b) =>
      b.subjectKeys.length > 0 &&
      b.subjectKeys.some((key) => normalized.includes(key))
  );
  if (matched) return matched;

  const fallback = candidates.find((b) => b.subjectKeys.length === 0);
  return fallback || BOARD_BLUEPRINTS[0];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function scoreQuestionPreference(
  q: Question,
  sourcePref: BlueprintSourcePref,
  difficultyMix: BlueprintDifficultyMix,
  rng: () => number
): number {
  let score = rng() * 0.4;

  if (sourcePref !== "mixed") {
    if (q.source === sourcePref) {
      score += 2.0;
    } else if (sourcePref === "past_paper" && q.source === "exercise") {
      score += 0.5;
    }
  }

  if (difficultyMix !== "balanced") {
    if (q.difficulty === difficultyMix) {
      score += 1.5;
    }
  }

  return score;
}

function sortPoolByPreference(
  pool: Question[],
  sourcePref: BlueprintSourcePref,
  difficultyMix: BlueprintDifficultyMix,
  rng: () => number
): Question[] {
  return [...pool]
    .map((q) => ({ q, score: scoreQuestionPreference(q, sourcePref, difficultyMix, rng) }))
    .sort((a, b) => b.score - a.score)
    .map((item) => item.q);
}

function pickBalancedAcrossChapters(
  pool: Question[],
  targetCount: number,
  orderedChapterIds: string[],
  usedIds: Set<string>,
  sourcePref: BlueprintSourcePref,
  difficultyMix: BlueprintDifficultyMix,
  rng: () => number
): Question[] {
  if (targetCount <= 0 || pool.length === 0) return [];

  const available = pool.filter((q) => !usedIds.has(q.id));
  if (available.length === 0) return [];

  const byChapter = new Map<string, Question[]>();
  for (const cid of orderedChapterIds) {
    byChapter.set(cid, []);
  }
  const extraBucket: Question[] = [];

  for (const q of available) {
    const bucket = byChapter.get(q.chapter_id);
    if (bucket) {
      bucket.push(q);
    } else {
      extraBucket.push(q);
    }
  }

  // Sort each chapter bucket with preference + randomness
  for (const [cid, list] of byChapter.entries()) {
    byChapter.set(cid, sortPoolByPreference(list, sourcePref, difficultyMix, rng));
  }

  // If balanced difficulty is requested, interleave difficulties within chapter buckets
  if (difficultyMix === "balanced") {
    const diffOrder: QuestionDifficulty[] = ["easy", "medium", "hard"];
    for (const [cid, list] of byChapter.entries()) {
      const grouped: Record<QuestionDifficulty, Question[]> = {
        easy: shuffleWithRng(list.filter((q) => q.difficulty === "easy"), rng),
        medium: shuffleWithRng(list.filter((q) => q.difficulty === "medium"), rng),
        hard: shuffleWithRng(list.filter((q) => q.difficulty === "hard"), rng),
      };
      const interleaved: Question[] = [];
      let added = true;
      while (added) {
        added = false;
        // 30% easy, 50% medium, 20% hard pattern: medium, easy, medium, hard, easy
        const pattern: QuestionDifficulty[] = ["medium", "easy", "medium", "hard", "easy"];
        for (const d of pattern) {
          const item = grouped[d].shift();
          if (item) {
            interleaved.push(item);
            added = true;
          }
        }
        // Drain any remaining
        if (!added) {
          for (const d of diffOrder) {
            while (grouped[d].length > 0) {
              const item = grouped[d].shift();
              if (item) {
                interleaved.push(item);
                added = true;
              }
            }
          }
        }
      }
      byChapter.set(cid, interleaved);
    }
  }

  const picked: Question[] = [];
  const rotatedChapters = shuffleWithRng(orderedChapterIds, rng);

  // Round-robin across chapters so every chapter is fairly represented
  let progress = true;
  while (picked.length < targetCount && progress) {
    progress = false;
    for (const cid of rotatedChapters) {
      if (picked.length >= targetCount) break;
      const bucket = byChapter.get(cid);
      if (bucket && bucket.length > 0) {
        const nextQ = bucket.shift()!;
        if (!usedIds.has(nextQ.id)) {
          usedIds.add(nextQ.id);
          picked.push(nextQ);
          progress = true;
        }
      }
    }
  }

  // Fallback from any unmapped chapters
  if (picked.length < targetCount && extraBucket.length > 0) {
    const sortedExtra = sortPoolByPreference(extraBucket, sourcePref, difficultyMix, rng);
    for (const q of sortedExtra) {
      if (picked.length >= targetCount) break;
      if (!usedIds.has(q.id)) {
        usedIds.add(q.id);
        picked.push(q);
      }
    }
  }

  return picked;
}

export function generateBlueprintPaper(params: {
  blueprint: BoardBlueprintDefinition;
  subjectId: string;
  classId?: string;
  chapters: Chapter[];
  questions: Question[];
  sourcePref?: BlueprintSourcePref;
  difficultyMix?: BlueprintDifficultyMix;
  seed?: number;
}): {
  questions: Question[];
  snapshot: PaperBlueprintSnapshot;
  coverage: {
    mcq: [number, number];
    short: [number, number];
    long: [number, number];
  };
} {
  const {
    blueprint,
    subjectId,
    classId,
    chapters,
    questions,
    sourcePref = "mixed",
    difficultyMix = "balanced",
    seed = Date.now(),
  } = params;

  const rng = mulberry32(seed);
  const usedIds = new Set<string>();
  const warnings: string[] = [];

  const sortedChapters = [...chapters].sort((a, b) => a.number - b.number);
  const allChapterIds = sortedChapters.map((c) => c.id);

  const mcqPool = questions.filter((q) => q.type === "mcq");
  const shortPool = questions.filter((q) => q.type === "short");
  const longPool = questions.filter((q) => q.type === "long");

  // 1. Pick MCQs spread across all chapters
  const pickedMcqs = pickBalancedAcrossChapters(
    mcqPool,
    blueprint.mcq.count,
    allChapterIds,
    usedIds,
    sourcePref,
    difficultyMix,
    rng
  );

  if (pickedMcqs.length < blueprint.mcq.count) {
    warnings.push(
      `MCQs: Selected ${pickedMcqs.length} of ${blueprint.mcq.count} (only ${mcqPool.length} active MCQs available in selected chapters).`
    );
  }

  // 2. Partition chapters evenly across shortGroups (mirroring BISE pairing)
  const shortGroupsResult: GeneratedBlueprintSection[] = [];
  const allPickedShorts: Question[] = [];
  const numGroups = blueprint.shortGroups.length;

  blueprint.shortGroups.forEach((group, gIdx) => {
    let groupChapterIds: string[] = [];
    if (sortedChapters.length >= numGroups && numGroups > 0) {
      const startIdx = Math.floor((gIdx * sortedChapters.length) / numGroups);
      const endIdx = Math.floor(((gIdx + 1) * sortedChapters.length) / numGroups);
      groupChapterIds = sortedChapters.slice(startIdx, Math.max(startIdx + 1, endIdx)).map((c) => c.id);
    } else {
      groupChapterIds = allChapterIds;
    }

    const groupChapterSet = new Set(groupChapterIds);
    const preferredPool = shortPool.filter((q) => groupChapterSet.has(q.chapter_id));

    let groupPicked = pickBalancedAcrossChapters(
      preferredPool,
      group.totalQuestions,
      groupChapterIds,
      usedIds,
      sourcePref,
      difficultyMix,
      rng
    );

    // Gracefully top up from remaining chapters if paired chapters lacked enough short questions
    if (groupPicked.length < group.totalQuestions) {
      const remainingNeeded = group.totalQuestions - groupPicked.length;
      const fallbackPicked = pickBalancedAcrossChapters(
        shortPool,
        remainingNeeded,
        allChapterIds,
        usedIds,
        sourcePref,
        difficultyMix,
        rng
      );
      groupPicked = [...groupPicked, ...fallbackPicked];
    }

    allPickedShorts.push(...groupPicked);
    shortGroupsResult.push({
      questionNumber: group.questionNumber,
      titleEn: group.titleEn,
      titleUr: group.titleUr,
      attemptCount: Math.min(group.attemptCount, groupPicked.length),
      totalQuestions: group.totalQuestions,
      marksPerQuestion: group.marksPerQuestion,
      questionIds: groupPicked.map((q) => q.id),
    });
  });

  const shortTargetTotal = blueprint.shortGroups.reduce((s, g) => s + g.totalQuestions, 0);
  if (allPickedShorts.length < shortTargetTotal) {
    warnings.push(
      `Short Questions: Selected ${allPickedShorts.length} of ${shortTargetTotal} (only ${shortPool.length} active short questions available).`
    );
  }

  // 3. Pick Long Questions spread across chapters
  const pickedLongs = pickBalancedAcrossChapters(
    longPool,
    blueprint.longSection.totalQuestions,
    allChapterIds,
    usedIds,
    sourcePref,
    difficultyMix,
    rng
  );

  if (pickedLongs.length < blueprint.longSection.totalQuestions) {
    warnings.push(
      `Long Questions: Selected ${pickedLongs.length} of ${blueprint.longSection.totalQuestions} (only ${longPool.length} active long questions available).`
    );
  }

  const combinedQuestions = [...pickedMcqs, ...allPickedShorts, ...pickedLongs];

  const snapshot: PaperBlueprintSnapshot = {
    blueprintId: blueprint.id,
    blueprintName: blueprint.name,
    boardStyle: blueprint.boardStyle,
    headerStyle: blueprint.headerStyle,
    subjectId,
    classId,
    chapterIds: allChapterIds,
    timeDuration: blueprint.timeDuration,
    targetTotalMarks: blueprint.totalMarks,
    mcqMarksPerQuestion: blueprint.mcq.marksPerQuestion,
    shortGroups: shortGroupsResult,
    longSection: {
      startQuestionNumber: blueprint.longSection.startQuestionNumber,
      titleEn: blueprint.longSection.titleEn,
      titleUr: blueprint.longSection.titleUr,
      attemptCount: Math.min(blueprint.longSection.attemptCount, pickedLongs.length),
      totalQuestions: blueprint.longSection.totalQuestions,
      marksPerQuestion: blueprint.longSection.marksPerQuestion,
      questionIds: pickedLongs.map((q) => q.id),
    },
    warnings,
    seed,
  };

  return {
    questions: combinedQuestions,
    snapshot,
    coverage: {
      mcq: [pickedMcqs.length, blueprint.mcq.count],
      short: [allPickedShorts.length, shortTargetTotal],
      long: [pickedLongs.length, blueprint.longSection.totalQuestions],
    },
  };
}

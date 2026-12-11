import { NextRequest, NextResponse } from "next/server";
import { getClientSessionStatus, isCurrentUserAdmin } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  getDemoQuestions,
  getSubjectByKey,
} from "@/lib/test-series/catalog-data";
import {
  ALL_TEST_SERIES_TYPES,
  resolveTestSeriesAccess,
} from "@/lib/test-series/permissions";
import type {
  QuestionsApiResponse,
  TestSeriesClassId,
  TestSeriesQuestion,
} from "@/lib/test-series/types";
import type { TestSeriesTypeId } from "@/lib/types";

export const dynamic = "force-dynamic";

function mapClassNameToId(name: string): TestSeriesClassId | null {
  const n = name.toLowerCase();
  if (n.includes("9")) return "class-9";
  if (n.includes("10")) return "class-10";
  if (n.includes("11") || n.includes("1st")) return "1st-year";
  if (n.includes("12") || n.includes("2nd")) return "2nd-year";
  return null;
}

function parseAnswerIndex(answer: string | null | undefined, options: string[]): number {
  if (!answer) return 0;
  const trimmed = answer.trim().toUpperCase();
  if (trimmed === "A" || trimmed === "1") return 0;
  if (trimmed === "B" || trimmed === "2") return 1;
  if (trimmed === "C" || trimmed === "3") return 2;
  if (trimmed === "D" || trimmed === "4") return 3;
  const idx = options.findIndex((o) => o.trim().toLowerCase() === answer.trim().toLowerCase());
  return idx >= 0 ? idx : 0;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const subjectKey = searchParams.get("subjectKey") || "physics9";
  const chaptersParam = searchParams.get("chapters") || "1,2";
  const mcqLimit = Math.min(40, Math.max(0, Number(searchParams.get("mcq") ?? 10) || 0));
  const shortLimit = Math.min(30, Math.max(0, Number(searchParams.get("short") ?? 8) || 0));
  const longLimit = Math.min(10, Math.max(0, Number(searchParams.get("long") ?? 2) || 0));

  const parsedChapters = chaptersParam
    .split(",")
    .map((x) => Number(x.trim()))
    .filter((n) => Number.isFinite(n) && n > 0);
  const targetChapters = parsedChapters.length > 0 ? parsedChapters : [1, 2];

  const subjectMeta = getSubjectByKey(subjectKey);

  const seriesTypeParam = searchParams.get("seriesType")?.trim() as
    | TestSeriesTypeId
    | undefined;
  const validSeriesType =
    seriesTypeParam && ALL_TEST_SERIES_TYPES.some((t) => t.id === seriesTypeParam)
      ? seriesTypeParam
      : undefined;

  if (subjectMeta) {
    const [{ client }, isAdmin] = await Promise.all([
      getClientSessionStatus(),
      isCurrentUserAdmin(),
    ]);
    const access = resolveTestSeriesAccess(client, isAdmin);

    if (
      validSeriesType &&
      !access.canAccessSeriesType(subjectMeta.classId, subjectKey, validSeriesType)
    ) {
      return NextResponse.json(
        {
          error: "This test series type requires an active Pro Test Series plan.",
          locked: true,
        },
        { status: 403 }
      );
    }

    const hasLockedChapter = targetChapters.some(
      (ch) =>
        !access.canAccessChapter(
          subjectMeta.classId,
          subjectKey,
          ch,
          validSeriesType
        )
    );
    if (hasLockedChapter) {
      return NextResponse.json(
        {
          error:
            "Chapters 3 and above require an active Pro Test Series plan for this class/subject.",
          locked: true,
        },
        { status: 403 }
      );
    }
  }

  try {
    const supabase = createAdminSupabaseClient();
    if (!supabase || !subjectMeta) {
      const demo = getDemoQuestions(subjectKey, targetChapters, {
        mcq: mcqLimit,
        short: shortLimit,
        long: longLimit,
      });
      const res: QuestionsApiResponse = {
        source: "demo",
        subjectKey,
        chapters: targetChapters,
        ...demo,
      };
      return NextResponse.json(res);
    }

    const [{ data: classesData }, { data: coursesData }, { data: subjectsData }] =
      await Promise.all([
        supabase.from("classes").select("id, name"),
        supabase.from("courses").select("id, class_id").eq("is_active", true),
        supabase.from("subjects").select("id, course_id, name"),
      ]);

    const classMap = new Map<string, TestSeriesClassId>();
    for (const c of classesData || []) {
      const mapped = mapClassNameToId(String(c.name || ""));
      if (mapped) classMap.set(c.id, mapped);
    }

    const courseToClass = new Map<string, TestSeriesClassId>();
    for (const co of coursesData || []) {
      const mapped = classMap.get(co.class_id);
      if (mapped) courseToClass.set(co.id, mapped);
    }

    const matchingSubjectIds = (subjectsData || [])
      .filter((s) => {
        if (courseToClass.get(s.course_id) !== subjectMeta.classId) return false;
        const sName = String(s.name || "").toLowerCase();
        const bName = subjectMeta.name.toLowerCase();
        return sName === bName || sName.includes(bName) || bName.includes(sName);
      })
      .map((s) => s.id);

    if (matchingSubjectIds.length === 0) {
      const demo = getDemoQuestions(subjectKey, targetChapters, {
        mcq: mcqLimit,
        short: shortLimit,
        long: longLimit,
      });
      return NextResponse.json<QuestionsApiResponse>({
        source: "demo",
        subjectKey,
        chapters: targetChapters,
        ...demo,
      });
    }

    const { data: chapterRows } = await supabase
      .from("chapters")
      .select("id, number")
      .in("subject_id", matchingSubjectIds)
      .in("number", targetChapters);

    const chapterIdToNum = new Map<string, number>();
    for (const ch of chapterRows || []) {
      chapterIdToNum.set(ch.id, ch.number);
    }

    if (chapterIdToNum.size === 0) {
      const demo = getDemoQuestions(subjectKey, targetChapters, {
        mcq: mcqLimit,
        short: shortLimit,
        long: longLimit,
      });
      return NextResponse.json<QuestionsApiResponse>({
        source: "demo",
        subjectKey,
        chapters: targetChapters,
        ...demo,
      });
    }

    const { data: questionRows, error: qErr } = await supabase
      .from("questions")
      .select("id, chapter_id, type, marks, translations:question_translations(language, text, options, answer)")
      .in("chapter_id", Array.from(chapterIdToNum.keys()))
      .limit(160);

    if (qErr || !questionRows || questionRows.length === 0) {
      const demo = getDemoQuestions(subjectKey, targetChapters, {
        mcq: mcqLimit,
        short: shortLimit,
        long: longLimit,
      });
      return NextResponse.json<QuestionsApiResponse>({
        source: "demo",
        subjectKey,
        chapters: targetChapters,
        ...demo,
      });
    }

    const mcqs: TestSeriesQuestion[] = [];
    const shorts: TestSeriesQuestion[] = [];
    const longs: TestSeriesQuestion[] = [];

    for (const q of questionRows) {
      const translations = Array.isArray(q.translations) ? q.translations : [];
      const en = translations.find((t: { language: string }) => t.language === "en");
      const ur = translations.find((t: { language: string }) => t.language === "ur");
      if (!en?.text) continue;

      const chNum = chapterIdToNum.get(q.chapter_id) || targetChapters[0];
      const base: TestSeriesQuestion = {
        id: q.id,
        chapterNumber: chNum,
        type: q.type,
        marks: q.marks || (q.type === "mcq" ? 1 : q.type === "short" ? 2 : 5),
        textEn: en.text,
        textUr: ur?.text || undefined,
        optionsEn: Array.isArray(en.options) ? en.options : undefined,
        optionsUr: Array.isArray(ur?.options) ? ur.options : undefined,
        correctOptionIndex:
          q.type === "mcq"
            ? parseAnswerIndex(en.answer, Array.isArray(en.options) ? en.options : [])
            : undefined,
        answerEn: en.answer || undefined,
        answerUr: ur?.answer || undefined,
      };

      if (q.type === "mcq" && mcqs.length < mcqLimit) mcqs.push(base);
      else if (q.type === "short" && shorts.length < shortLimit) shorts.push(base);
      else if (q.type === "long" && longs.length < longLimit) longs.push(base);
    }

    // Fill any missing slots with demo questions so tests always match requested length
    const fallback = getDemoQuestions(subjectKey, targetChapters, {
      mcq: Math.max(0, mcqLimit - mcqs.length),
      short: Math.max(0, shortLimit - shorts.length),
      long: Math.max(0, longLimit - longs.length),
    });

    const response: QuestionsApiResponse = {
      source: mcqs.length + shorts.length + longs.length > 0 ? "supabase" : "demo",
      subjectKey,
      chapters: targetChapters,
      mcqs: [...mcqs, ...fallback.mcqs].slice(0, mcqLimit),
      shorts: [...shorts, ...fallback.shorts].slice(0, shortLimit),
      longs: [...longs, ...fallback.longs].slice(0, longLimit),
    };

    return NextResponse.json(response);
  } catch {
    const demo = getDemoQuestions(subjectKey, targetChapters, {
      mcq: mcqLimit,
      short: shortLimit,
      long: longLimit,
    });
    return NextResponse.json<QuestionsApiResponse>({
      source: "demo",
      subjectKey,
      chapters: targetChapters,
      ...demo,
    });
  }
}

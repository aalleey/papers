import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  TEST_SERIES_CLASSES,
  TEST_SERIES_SUBJECTS,
} from "@/lib/test-series/catalog-data";
import type {
  CatalogApiResponse,
  TestSeriesClassId,
  TestSeriesSubject,
} from "@/lib/test-series/types";

export const dynamic = "force-dynamic";

function mapClassNameToId(name: string): TestSeriesClassId | null {
  const n = name.toLowerCase();
  if (n.includes("9")) return "class-9";
  if (n.includes("10")) return "class-10";
  if (n.includes("11") || n.includes("1st")) return "1st-year";
  if (n.includes("12") || n.includes("2nd")) return "2nd-year";
  return null;
}

export async function GET() {
  try {
    const supabase = createAdminSupabaseClient();
    if (!supabase) {
      const fallback: CatalogApiResponse = {
        source: "demo",
        classes: TEST_SERIES_CLASSES,
        subjects: TEST_SERIES_SUBJECTS,
      };
      return NextResponse.json(fallback);
    }

    const [
      { data: classesData, error: classesErr },
      { data: coursesData, error: coursesErr },
      { data: subjectsData, error: subjectsErr },
      { data: chaptersData, error: chaptersErr },
    ] = await Promise.all([
      supabase.from("classes").select("id, name, numeric_order"),
      supabase.from("courses").select("id, class_id, name, is_active").eq("is_active", true),
      supabase.from("subjects").select("id, course_id, name, name_ur"),
      supabase.from("chapters").select("id, subject_id, number, title, title_ur").order("number", { ascending: true }),
    ]);

    if (
      classesErr ||
      coursesErr ||
      subjectsErr ||
      chaptersErr ||
      !subjectsData?.length ||
      !chaptersData?.length
    ) {
      const fallback: CatalogApiResponse = {
        source: "demo",
        classes: TEST_SERIES_CLASSES,
        subjects: TEST_SERIES_SUBJECTS,
      };
      return NextResponse.json(fallback);
    }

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

    const chaptersBySubjectId = new Map<string, typeof chaptersData>();
    for (const ch of chaptersData) {
      const arr = chaptersBySubjectId.get(ch.subject_id) || [];
      arr.push(ch);
      chaptersBySubjectId.set(ch.subject_id, arr);
    }

    const enrichedSubjects: TestSeriesSubject[] = TEST_SERIES_SUBJECTS.map((baseSub) => {
      const match = subjectsData.find((s) => {
        const cls = courseToClass.get(s.course_id);
        if (cls !== baseSub.classId) return false;
        const sName = String(s.name || "").toLowerCase();
        const bName = baseSub.name.toLowerCase();
        return sName === bName || sName.includes(bName) || bName.includes(sName);
      });

      if (!match) return baseSub;
      const dbChapters = chaptersBySubjectId.get(match.id);
      if (!dbChapters || dbChapters.length === 0) return baseSub;

      return {
        ...baseSub,
        urduName: match.name_ur || baseSub.urduName,
        chapters: dbChapters.map((ch) => ({
          id: ch.id,
          number: ch.number,
          title: ch.title,
          urduTitle: ch.title_ur || ch.title,
          isFree: ch.number <= 2,
          weightage: `${Math.max(6, Math.round(100 / dbChapters.length))}%`,
        })),
      };
    });

    const payload: CatalogApiResponse = {
      source: "supabase",
      classes: TEST_SERIES_CLASSES,
      subjects: enrichedSubjects,
    };
    return NextResponse.json(payload);
  } catch {
    const fallback: CatalogApiResponse = {
      source: "demo",
      classes: TEST_SERIES_CLASSES,
      subjects: TEST_SERIES_SUBJECTS,
    };
    return NextResponse.json(fallback);
  }
}

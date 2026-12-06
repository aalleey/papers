import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentClient, getCurrentUser } from "@/lib/auth";
import { isPaidSubscriber } from "@/lib/types";
import { filterCurriculumForClient } from "@/lib/curriculum-access";
import { isServerPaywallEnabled } from "@/lib/site-settings";
import {
  generateBlueprintPaper,
  resolveBoardBlueprint,
} from "@/lib/board-blueprints";

export const dynamic = "force-dynamic";

const BlueprintRequestSchema = z.object({
  subjectId: z.string().min(1, "subjectId is required"),
  boardStyle: z.enum(["punjab", "fbise"]).default("punjab"),
  chapterIds: z.array(z.string()).optional(),
  sourcePref: z.enum(["mixed", "exercise", "past_paper", "extra"]).default("mixed"),
  difficultyMix: z.enum(["balanced", "easy", "medium", "hard"]).default("balanced"),
  seed: z.number().int().nonnegative().optional(),
});

export async function POST(req: NextRequest) {
  const [clientUser, adminUser] = await Promise.all([
    getCurrentClient(),
    getCurrentUser(),
  ]);

  const paywallEnabled = await isServerPaywallEnabled();

  if (paywallEnabled && !clientUser && !adminUser) {
    return NextResponse.json(
      {
        error:
          "Authentication required. Only registered users with an active paid subscription are eligible to generate board blueprint papers.",
        requireLogin: true,
      },
      { status: 401 }
    );
  }

  if (
    paywallEnabled &&
    clientUser &&
    !adminUser &&
    (clientUser.subscription.status === "pending_verification" ||
      clientUser.isVerified === false)
  ) {
    return NextResponse.json(
      {
        error:
          "Your account is on hold pending payment verification. Please wait until admin approves your application.",
        pendingVerification: true,
      },
      { status: 403 }
    );
  }

  if (paywallEnabled && !isPaidSubscriber(clientUser, adminUser)) {
    return NextResponse.json(
      {
        error:
          "Paid subscription required. Only registered users with an active paid subscription can generate board blueprint papers.",
        requireSubscription: true,
        currentPlan: clientUser?.subscription?.planId || "free",
      },
      { status: 403 }
    );
  }

  const isAdmin =
    !paywallEnabled ||
    Boolean(
      adminUser &&
        adminUser.role === "admin" &&
        (!clientUser ||
          clientUser.email.toLowerCase() === adminUser.email.toLowerCase())
    );

  if (paywallEnabled && !isAdmin && !clientUser?.subscription?.canAutoBoardPattern) {
    return NextResponse.json(
      {
        error:
          "Auto Board Blueprint Generator is locked on your current plan. Upgrade to Per Subject Unlimited or All Papers Monthly.",
        requireSubscription: true,
      },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = BlueprintRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid request parameters." },
      { status: 400 }
    );
  }

  const {
    subjectId,
    boardStyle,
    chapterIds: requestedChapterIds,
    sourcePref,
    difficultyMix,
    seed,
  } = parsed.data;

  try {
    const [rawClasses, rawCourses, rawSubjects, rawAllChapters] = await Promise.all([
      db.getClasses(),
      db.getCourses(),
      db.getSubjects(),
      db.getChapters(),
    ]);

    const hasNewCsSubject = rawSubjects.some(
      (s) => s.id === "1def1b99-7726-55ec-8b98-17c3f3c85c6a"
    );
    const cleanSubjects = hasNewCsSubject
      ? rawSubjects.filter((s) => s.id !== "da100000-0000-0000-0000-000000000004")
      : rawSubjects;
    const cleanAllChapters = hasNewCsSubject
      ? rawAllChapters.filter((c) => c.subject_id !== "da100000-0000-0000-0000-000000000004")
      : rawAllChapters;

    const scoped = filterCurriculumForClient({
      client: clientUser,
      isAdmin,
      classes: rawClasses,
      courses: rawCourses,
      subjects: cleanSubjects,
      allChapters: cleanAllChapters,
    });

    const subject = scoped.subjects.find((s) => s.id === subjectId);
    if (!subject) {
      return NextResponse.json(
        { error: "Subject not found or not included in your subscription scope." },
        { status: 403 }
      );
    }

    const subjectChapters = scoped.allChapters
      .filter((ch) => ch.subject_id === subject.id)
      .sort((a, b) => a.number - b.number);

    if (subjectChapters.length === 0) {
      return NextResponse.json(
        { error: `No chapters found for ${subject.name}.` },
        { status: 404 }
      );
    }

    const requestedSet =
      requestedChapterIds && requestedChapterIds.length > 0
        ? new Set(requestedChapterIds)
        : null;

    const targetChapters = requestedSet
      ? subjectChapters.filter((ch) => requestedSet.has(ch.id))
      : subjectChapters;

    if (targetChapters.length === 0) {
      return NextResponse.json(
        { error: "None of the selected chapters belong to this subject or your allowed scope." },
        { status: 400 }
      );
    }

    const targetChapterIds = targetChapters.map((ch) => ch.id);

    const rawQuestions = await db.getQuestions({
      chapterIds: targetChapterIds,
      isActiveOnly: true,
      isAuthenticatedAdmin: true,
    });

    const allowedChapterSet = new Set(targetChapterIds);
    const scopedQuestions = rawQuestions.filter((q) => allowedChapterSet.has(q.chapter_id));

    if (scopedQuestions.length === 0) {
      return NextResponse.json(
        { error: `No active questions found in the selected chapters of ${subject.name}.` },
        { status: 404 }
      );
    }

    const matchedCourse = scoped.courses.find((c) => c.id === subject.course_id);
    const matchedClass = matchedCourse
      ? scoped.classes.find((cl) => cl.id === matchedCourse.class_id)
      : undefined;

    const blueprint = resolveBoardBlueprint(subject.name, boardStyle);
    const effectiveSeed = seed ?? Date.now();

    const generated = generateBlueprintPaper({
      blueprint,
      subjectId: subject.id,
      classId: matchedClass?.id,
      chapters: targetChapters,
      questions: scopedQuestions,
      sourcePref,
      difficultyMix,
      seed: effectiveSeed,
    });

    const isFullSyllabus = targetChapters.length === subjectChapters.length;
    const boardLabel = boardStyle === "fbise" ? "Federal Board (FBISE)" : "BISE Punjab";
    const syllabusText = isFullSyllabus
      ? `Full Syllabus (${boardLabel} Pattern)`
      : `${targetChapters.map((c) => `Unit-${c.number}`).join(", ")} (${boardLabel} Pattern)`;

    const subjectLabel = subject.name_ur
      ? `${subject.name} ${subject.name_ur}`
      : subject.name;

    return NextResponse.json({
      blueprint: generated.snapshot,
      questions: generated.questions,
      coverage: generated.coverage,
      meta: {
        classId: matchedClass?.id || "",
        className: matchedClass?.name || "",
        subjectId: subject.id,
        subjectName: subject.name,
        subjectNameUr: subject.name_ur || "",
        subjectLabel,
        chapterId: targetChapters[0]?.id || "",
        syllabusText,
        timeDuration: blueprint.timeDuration,
        totalMarks: blueprint.totalMarks,
        headerStyle: blueprint.headerStyle,
      },
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to generate board blueprint paper.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

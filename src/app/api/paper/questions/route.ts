import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentClient, getCurrentUser } from "@/lib/auth";
import { isPaidSubscriber } from "@/lib/types";
import { filterCurriculumForClient } from "@/lib/curriculum-access";

export const dynamic = "force-dynamic";

// Teacher Paper Maker API: Fetches curriculum hierarchy and questions (Locked until registered with active paid subscription)
export async function GET(req: NextRequest) {
  const [clientUser, adminUser] = await Promise.all([
    getCurrentClient(),
    getCurrentUser(),
  ]);

  if (!clientUser && !adminUser) {
    return NextResponse.json(
      {
        error:
          "Authentication required. Only registered users with an active paid subscription are eligible to generate papers.",
        requireLogin: true,
      },
      { status: 401 }
    );
  }

  // Check if profile is on hold awaiting admin verification
  if (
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

  // Only registered users with an active paid subscription (or admins) are eligible to generate papers
  if (!isPaidSubscriber(clientUser, adminUser)) {
    return NextResponse.json(
      {
        error:
          "Paid subscription required. Only registered users with an active paid subscription are eligible to generate papers.",
        requireSubscription: true,
        currentPlan: clientUser?.subscription?.planId || "free",
        paperCredits: clientUser?.subscription?.paperCredits ?? 0,
      },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(req.url);
  const requestedChapterId =
    searchParams.get("chapterId") || searchParams.get("chapter_id") || undefined;
  const courseId =
    searchParams.get("courseId") || searchParams.get("course_id") || undefined;
  const requestedSubjectId =
    searchParams.get("subjectId") || searchParams.get("subject_id") || undefined;

  try {
    // 1. Fetch full curriculum hierarchy
    const [boards, rawClasses, rawCourses, rawSubjects, rawAllChapters] =
      await Promise.all([
        db.getBoards(),
        db.getClasses(),
        db.getCourses(),
        db.getSubjects(courseId),
        db.getChapters(),
      ]);

    // Filter out legacy duplicate seed chapter (ea100000-0000-0000-0000-000000000008) that has 0 questions
    // when the active 2026-27 Computer Science subject (1def1b99-7726-55ec-8b98-17c3f3c85c6a) exists
    const hasNewCsSubject = rawSubjects.some(
      (s) => s.id === "1def1b99-7726-55ec-8b98-17c3f3c85c6a"
    );
    const cleanSubjects = hasNewCsSubject
      ? rawSubjects.filter(
          (s) => s.id !== "da100000-0000-0000-0000-000000000004"
        )
      : rawSubjects;
    const cleanAllChapters = hasNewCsSubject
      ? rawAllChapters.filter(
          (c) => c.subject_id !== "da100000-0000-0000-0000-000000000004"
        )
      : rawAllChapters;

    // 2. Enforce Class-wise / Subject-wise access control for non-admin clients
    // Only grant admin bypass if there is no non-admin client session, or the client email matches the admin email
    const isAdmin = Boolean(
      adminUser &&
        adminUser.role === "admin" &&
        (!clientUser ||
          clientUser.email.toLowerCase() === adminUser.email.toLowerCase())
    );
    const scoped = filterCurriculumForClient({
      client: clientUser,
      isAdmin,
      classes: rawClasses,
      courses: rawCourses,
      subjects: cleanSubjects,
      allChapters: cleanAllChapters,
    });

    const { classes, courses, subjects, allChapters, accessControl } = scoped;

    // 3. Validate requested subjectId & chapterId against allowed scope
    const allowedSubjectIds = new Set(subjects.map((s) => s.id));
    const allowedChapterIds = new Set(allChapters.map((c) => c.id));

    const effectiveSubjectId =
      requestedSubjectId && allowedSubjectIds.has(requestedSubjectId)
        ? requestedSubjectId
        : undefined;

    let effectiveChapterId =
      requestedChapterId && allowedChapterIds.has(requestedChapterId)
        ? requestedChapterId
        : undefined;

    // Scope chapters to effective subjectId or effective chapterId's subject
    let chapters = effectiveSubjectId
      ? allChapters.filter((c) => c.subject_id === effectiveSubjectId)
      : allChapters;
    if (!effectiveSubjectId && effectiveChapterId) {
      const activeCh = allChapters.find((c) => c.id === effectiveChapterId);
      if (activeCh) {
        chapters = allChapters.filter(
          (c) => c.subject_id === activeCh.subject_id
        );
      }
    }

    // If user has restricted access and no specific chapter was requested (or requested was disallowed),
    // scope questions to their first allowed chapter instead of leaking unrestricted questions.
    if (!effectiveChapterId && accessControl.isRestricted) {
      effectiveChapterId = chapters[0]?.id;
    }

    // 4. Fetch topics & questions strictly within allowed scope
    const [topics, rawQuestions] =
      accessControl.isRestricted && !effectiveChapterId
        ? [[], []]
        : await Promise.all([
            db.getTopics(effectiveChapterId),
            db.getQuestions({
              chapterId: effectiveChapterId,
              isActiveOnly: true,
              isAuthenticatedAdmin: true, // allow teacher generator read
            }),
          ]);

    const questions = accessControl.isRestricted
      ? rawQuestions.filter((q) => allowedChapterIds.has(q.chapter_id))
      : rawQuestions;

    return NextResponse.json({
      boards,
      classes,
      courses,
      subjects,
      chapters,
      allChapters,
      topics,
      questions,
      accessControl,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to load paper questions";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import type {
  AccessScopeMode,
  Chapter,
  ClassItem,
  ClientUser,
  Course,
  Subject,
  SubscriptionInfo,
} from "./types";

export interface AccessControlInfo {
  mode: AccessScopeMode;
  isRestricted: boolean;
  allowedClassIds: string[];
  allowedSubjectIds: string[];
}

/**
 * Determines the effective curriculum access mode for a subscription:
 * - "subjects": specific subjects selected (allowedSubjectIds is non-empty)
 * - "classes": specific classes selected (canAccessAllClasses === false and no specific subjects)
 * - "all": unrestricted access to all classes and subjects
 */
export function getSubscriptionAccessScope(
  subscription?: Partial<SubscriptionInfo> | null
): AccessControlInfo {
  const allowedClassIds = Array.isArray(subscription?.allowedClassIds)
    ? Array.from(new Set(subscription!.allowedClassIds.filter((id) => typeof id === "string" && id.trim().length > 0)))
    : [];
  const allowedSubjectIds = Array.isArray(subscription?.allowedSubjectIds)
    ? Array.from(new Set(subscription!.allowedSubjectIds.filter((id) => typeof id === "string" && id.trim().length > 0)))
    : [];

  if (allowedSubjectIds.length > 0) {
    return {
      mode: "subjects",
      isRestricted: true,
      allowedClassIds,
      allowedSubjectIds,
    };
  }

  if (subscription?.canAccessAllClasses === false || allowedClassIds.length > 0) {
    return {
      mode: "classes",
      isRestricted: true,
      allowedClassIds,
      allowedSubjectIds: [],
    };
  }

  return {
    mode: "all",
    isRestricted: false,
    allowedClassIds: [],
    allowedSubjectIds: [],
  };
}

/**
 * Filters classes, courses, subjects, and chapters according to a client's
 * class-wise / subject-wise permissions. Admins always receive full access.
 */
export function filterCurriculumForClient(params: {
  client?: ClientUser | null;
  isAdmin?: boolean;
  classes: ClassItem[];
  courses: Course[];
  subjects: Subject[];
  allChapters: Chapter[];
}): {
  classes: ClassItem[];
  courses: Course[];
  subjects: Subject[];
  allChapters: Chapter[];
  accessControl: AccessControlInfo;
} {
  const { client, isAdmin, classes, courses, subjects, allChapters } = params;

  if (isAdmin || !client) {
    return {
      classes,
      courses,
      subjects,
      allChapters,
      accessControl: {
        mode: "all",
        isRestricted: false,
        allowedClassIds: [],
        allowedSubjectIds: [],
      },
    };
  }

  const scope = getSubscriptionAccessScope(client.subscription);

  if (!scope.isRestricted) {
    return {
      classes,
      courses,
      subjects,
      allChapters,
      accessControl: scope,
    };
  }

  // Mode 1: Per-subject restriction
  if (scope.mode === "subjects") {
    const allowedSubSet = new Set(scope.allowedSubjectIds);
    const allowedClassSet =
      scope.allowedClassIds.length > 0 ? new Set(scope.allowedClassIds) : null;

    // Map course_id -> class_id
    const courseToClass = new Map<string, string>();
    for (const c of courses) {
      courseToClass.set(c.id, c.class_id);
    }

    const filteredSubjects = subjects.filter((s) => {
      if (!allowedSubSet.has(s.id)) return false;
      if (allowedClassSet) {
        const clsId = courseToClass.get(s.course_id);
        if (clsId && !allowedClassSet.has(clsId)) return false;
      }
      return true;
    });

    const validCourseIds = new Set(filteredSubjects.map((s) => s.course_id));
    const filteredCourses = courses.filter((c) => validCourseIds.has(c.id));
    const validClassIds = new Set(filteredCourses.map((c) => c.class_id));
    const filteredClasses = classes.filter((cls) => validClassIds.has(cls.id));
    const validSubjectIds = new Set(filteredSubjects.map((s) => s.id));
    const filteredChapters = allChapters.filter((ch) => validSubjectIds.has(ch.subject_id));

    return {
      classes: filteredClasses,
      courses: filteredCourses,
      subjects: filteredSubjects,
      allChapters: filteredChapters,
      accessControl: scope,
    };
  }

  // Mode 2: Class-wise restriction
  const allowedClassSet = new Set(scope.allowedClassIds);
  const filteredClasses = classes.filter((cls) => allowedClassSet.has(cls.id));
  const filteredCourses = courses.filter((c) => allowedClassSet.has(c.class_id));
  const validCourseIds = new Set(filteredCourses.map((c) => c.id));
  const filteredSubjects = subjects.filter((s) => validCourseIds.has(s.course_id));
  const validSubjectIds = new Set(filteredSubjects.map((s) => s.id));
  const filteredChapters = allChapters.filter((ch) => validSubjectIds.has(ch.subject_id));

  return {
    classes: filteredClasses,
    courses: filteredCourses,
    subjects: filteredSubjects,
    allChapters: filteredChapters,
    accessControl: scope,
  };
}

/**
 * Formats a concise badge label for Admin CRM tables & cards.
 */
export function formatAccessScopeBadge(
  subscription?: Partial<SubscriptionInfo> | null,
  classesList?: ClassItem[],
  subjectsList?: Subject[]
): { label: string; mode: AccessScopeMode; detail?: string } {
  const scope = getSubscriptionAccessScope(subscription);
  if (scope.mode === "all") {
    return { label: "All Classes", mode: "all" };
  }

  if (scope.mode === "subjects") {
    const names = (subjectsList || [])
      .filter((s) => scope.allowedSubjectIds.includes(s.id))
      .map((s) => s.name);
    const count = scope.allowedSubjectIds.length;
    return {
      label:
        names.length > 0 && names.length <= 2
          ? names.join(", ")
          : `${count} Subject${count === 1 ? "" : "s"}`,
      mode: "subjects",
      detail: names.join(", "),
    };
  }

  const classNames = (classesList || [])
    .filter((c) => scope.allowedClassIds.includes(c.id))
    .map((c) => c.name.replace(/^Class\s+/i, ""));
  const count = scope.allowedClassIds.length;
  if (count === 0) {
    return { label: "No Classes", mode: "classes" };
  }
  return {
    label:
      classNames.length > 0 && classNames.length <= 2
        ? `Class: ${classNames.join(", ")}`
        : `${count} Class${count === 1 ? "" : "es"}`,
    mode: "classes",
    detail: classNames.join(", "),
  };
}

import type {
  ClientUser,
  TestSeriesPermissions,
  TestSeriesTypeId,
} from "@/lib/types";
import type { TestSeriesClassId } from "./types";

export const ALL_TEST_SERIES_CLASSES: ReadonlyArray<{
  id: TestSeriesClassId;
  label: string;
  shortLabel: string;
}> = [
  { id: "class-9", label: "Class 9 (Matric Part-I)", shortLabel: "Class 9" },
  { id: "class-10", label: "Class 10 (Matric Part-II)", shortLabel: "Class 10" },
  { id: "1st-year", label: "1st Year (HSSC Part-I)", shortLabel: "1st Year" },
  { id: "2nd-year", label: "2nd Year (HSSC Part-II)", shortLabel: "2nd Year" },
];

export const ALL_TEST_SERIES_TYPES: ReadonlyArray<{
  id: TestSeriesTypeId;
  label: string;
  description: string;
  isFreeDemo: boolean;
}> = [
  {
    id: "chapter_wise",
    label: "Chapter-wise",
    description: "Single chapter board-pattern tests (Ch 1–2 free in demo)",
    isFreeDemo: true,
  },
  {
    id: "two_chapters",
    label: "2 Chapters",
    description: "Combined two-chapter tests (Ch 1–2 free in demo)",
    isFreeDemo: true,
  },
  {
    id: "quarter_book",
    label: "Quarter Book",
    description: "Q1–Q4 syllabus split tests",
    isFreeDemo: false,
  },
  {
    id: "half_book",
    label: "Half Book",
    description: "First-half and second-half book exams",
    isFreeDemo: false,
  },
  {
    id: "full_book",
    label: "Full Book",
    description: "Complete syllabus grand board-pattern exams",
    isFreeDemo: false,
  },
  {
    id: "custom_builder",
    label: "Custom Test Builder",
    description: "Pick custom chapters & question counts",
    isFreeDemo: true,
  },
  {
    id: "mcq_bank",
    label: "MCQ Bank",
    description: "15–30 MCQ tests with bubble sheets & answer keys",
    isFreeDemo: true,
  },
  {
    id: "schedule_builder",
    label: "Test Schedule Builder",
    description: "Automated multi-page A4 test schedule generator",
    isFreeDemo: true,
  },
];

const VALID_CLASS_IDS = new Set<TestSeriesClassId>([
  "class-9",
  "class-10",
  "1st-year",
  "2nd-year",
]);

const VALID_SERIES_TYPES = new Set<TestSeriesTypeId>(
  ALL_TEST_SERIES_TYPES.map((t) => t.id)
);

const DEMO_ACCESSIBLE_SERIES_TYPES = new Set<TestSeriesTypeId>(
  ALL_TEST_SERIES_TYPES.filter((t) => t.isFreeDemo).map((t) => t.id)
);

export const DEFAULT_TEST_SERIES_PERMISSIONS: TestSeriesPermissions = {
  enabled: false,
  allClasses: false,
  allowedClasses: [],
  allowedSubjectKeys: [],
  allowedSeriesTypes: [],
  canExportWord: false,
  canCustomBranding: false,
};

export function sanitizeTestSeriesPermissions(
  input: unknown
): TestSeriesPermissions {
  if (!input || typeof input !== "object") {
    return { ...DEFAULT_TEST_SERIES_PERMISSIONS };
  }

  const raw = input as Record<string, unknown>;
  const enabled = Boolean(raw.enabled);
  const allClasses = Boolean(raw.allClasses);

  const allowedClasses = Array.isArray(raw.allowedClasses)
    ? Array.from(
        new Set(
          raw.allowedClasses
            .map((v) => String(v || "").trim() as TestSeriesClassId)
            .filter((v) => VALID_CLASS_IDS.has(v))
        )
      )
    : [];

  const allowedSubjectKeys = Array.isArray(raw.allowedSubjectKeys)
    ? Array.from(
        new Set(
          raw.allowedSubjectKeys
            .map((v) => String(v || "").trim())
            .filter(Boolean)
        )
      )
    : [];

  const allowedSeriesTypes = Array.isArray(raw.allowedSeriesTypes)
    ? Array.from(
        new Set(
          raw.allowedSeriesTypes
            .map((v) => String(v || "").trim() as TestSeriesTypeId)
            .filter((v) => VALID_SERIES_TYPES.has(v))
        )
      )
    : [];

  return {
    enabled,
    allClasses,
    allowedClasses,
    allowedSubjectKeys,
    allowedSeriesTypes,
    canExportWord: Boolean(raw.canExportWord),
    canCustomBranding: Boolean(raw.canCustomBranding),
  };
}

export interface ResolvedTestSeriesAccess {
  isPro: boolean;
  isLoggedIn: boolean;
  allowedClasses: TestSeriesClassId[];
  allowedSubjectKeys: string[];
  allowedSeriesTypes: TestSeriesTypeId[];
  canExportWord: boolean;
  canCustomBranding: boolean;
  canAccessClass: (classId: TestSeriesClassId) => boolean;
  canAccessSubject: (classId: TestSeriesClassId, subjectKey: string) => boolean;
  canAccessSeriesType: (
    classId: TestSeriesClassId,
    subjectKey: string,
    seriesType: TestSeriesTypeId
  ) => boolean;
  canAccessChapter: (
    classId: TestSeriesClassId,
    subjectKey: string,
    chapterNum: number,
    seriesType?: TestSeriesTypeId
  ) => boolean;
}

export function resolveTestSeriesAccess(
  client?: ClientUser | null,
  isAdmin?: boolean
): ResolvedTestSeriesAccess {
  const admin = Boolean(isAdmin);
  const isLoggedIn = Boolean(client) || admin;

  if (admin) {
    const allClassIds = ALL_TEST_SERIES_CLASSES.map((c) => c.id);
    const allTypeIds = ALL_TEST_SERIES_TYPES.map((t) => t.id);
    return {
      isPro: true,
      isLoggedIn: true,
      allowedClasses: allClassIds,
      allowedSubjectKeys: [],
      allowedSeriesTypes: allTypeIds,
      canExportWord: true,
      canCustomBranding: true,
      canAccessClass: () => true,
      canAccessSubject: () => true,
      canAccessSeriesType: () => true,
      canAccessChapter: () => true,
    };
  }

  const sub = client?.subscription;
  const subActive =
    Boolean(sub) &&
    (sub!.status === "active" || sub!.status === "trial") &&
    (!sub!.expiresAt || Date.parse(sub!.expiresAt) > Date.now());

  const perms = sanitizeTestSeriesPermissions(sub?.testSeriesAccess);
  const isPro = subActive && perms.enabled;

  const allowedClasses: TestSeriesClassId[] = isPro
    ? perms.allClasses
      ? ALL_TEST_SERIES_CLASSES.map((c) => c.id)
      : perms.allowedClasses
    : [];

  const allowedSubjectKeys = isPro ? perms.allowedSubjectKeys || [] : [];
  const allowedSeriesTypes = isPro ? perms.allowedSeriesTypes : [];
  const canExportWord = isPro && Boolean(perms.canExportWord);
  const canCustomBranding = isPro && Boolean(perms.canCustomBranding);

  const canAccessClass = (classId: TestSeriesClassId): boolean => {
    if (!isPro) return false;
    return Boolean(perms.allClasses) || allowedClasses.includes(classId);
  };

  const canAccessSubject = (
    classId: TestSeriesClassId,
    subjectKey: string
  ): boolean => {
    if (!canAccessClass(classId)) return false;
    if (allowedSubjectKeys.length === 0) return true;
    return allowedSubjectKeys.includes(subjectKey);
  };

  const canAccessSeriesType = (
    classId: TestSeriesClassId,
    subjectKey: string,
    seriesType: TestSeriesTypeId
  ): boolean => {
    if (DEMO_ACCESSIBLE_SERIES_TYPES.has(seriesType)) {
      return true;
    }
    if (!canAccessSubject(classId, subjectKey)) return false;
    return allowedSeriesTypes.includes(seriesType);
  };

  const canAccessChapter = (
    classId: TestSeriesClassId,
    subjectKey: string,
    chapterNum: number,
    seriesType?: TestSeriesTypeId
  ): boolean => {
    if (chapterNum <= 2) {
      if (seriesType && !DEMO_ACCESSIBLE_SERIES_TYPES.has(seriesType)) {
        return canAccessSeriesType(classId, subjectKey, seriesType);
      }
      return true;
    }
    if (!canAccessSubject(classId, subjectKey)) return false;
    if (seriesType) {
      return canAccessSeriesType(classId, subjectKey, seriesType);
    }
    return true;
  };

  return {
    isPro,
    isLoggedIn,
    allowedClasses,
    allowedSubjectKeys,
    allowedSeriesTypes,
    canExportWord,
    canCustomBranding,
    canAccessClass,
    canAccessSubject,
    canAccessSeriesType,
    canAccessChapter,
  };
}

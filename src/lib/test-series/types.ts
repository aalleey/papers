export type TestSeriesTheme = "light" | "dark";
export type TestSeriesMedium = "dual" | "en" | "ur";
export type TestSeriesClassId = "class-9" | "class-10" | "1st-year" | "2nd-year";
export type TestSeriesQuestionType = "mcq" | "short" | "long";

export type SchedulePatternId =
  | "daily-alternate"
  | "twice-weekly"
  | "weekly-sunday"
  | "intensive-14day";

export interface SchedulePattern {
  id: SchedulePatternId;
  title: string;
  subtitle: string;
  daysBetweenTests: number;
  badge: string;
}

export interface TestSeriesChapter {
  id: string;
  number: number;
  title: string;
  urduTitle: string;
  isFree: boolean;
  topics?: string[];
  weightage?: string;
}

export interface TestSeriesSubject {
  key: string;
  classId: TestSeriesClassId;
  name: string;
  urduName: string;
  code: string;
  icon: string;
  color: string;
  chapters: TestSeriesChapter[];
  syllabusNotes?: string;
  quarterSplit?: string[];
}

export interface TestSeriesClassInfo {
  id: TestSeriesClassId;
  label: string;
  shortLabel: string;
  boardNote: string;
  subjectCount: number;
  totalChapters: number;
  freeTestsCount: number;
  proPricePkr: number;
  originalPricePkr: number;
}

export interface TestSeriesQuestion {
  id: string;
  chapterNumber: number;
  type: TestSeriesQuestionType;
  marks: number;
  textEn: string;
  textUr?: string;
  optionsEn?: string[];
  optionsUr?: string[];
  correctOptionIndex?: number;
  answerEn?: string;
  answerUr?: string;
}

export interface TestSeriesPaperData {
  id: string;
  title: string;
  urduTitle?: string;
  classId: TestSeriesClassId;
  classLabel: string;
  subjectKey: string;
  subjectName: string;
  subjectUrduName?: string;
  modeLabel: string;
  paperCode: string;
  totalMarks: number;
  durationMinutes: number;
  createdAt: string;
  isDemo: boolean;
  chaptersIncluded: number[];
  mcqs: TestSeriesQuestion[];
  shorts: TestSeriesQuestion[];
  longs: TestSeriesQuestion[];
}

export interface TestSeriesRecentItem {
  id: string;
  title: string;
  classLabel: string;
  subjectName: string;
  subjectKey: string;
  modeLabel: string;
  totalMarks: number;
  createdAt: string;
  paperData?: TestSeriesPaperData;
}

export interface CatalogApiResponse {
  source: "supabase" | "demo";
  classes: TestSeriesClassInfo[];
  subjects: TestSeriesSubject[];
}

export interface QuestionsApiResponse {
  source: "supabase" | "demo";
  subjectKey: string;
  chapters: number[];
  mcqs: TestSeriesQuestion[];
  shorts: TestSeriesQuestion[];
  longs: TestSeriesQuestion[];
}

export type TestSeriesViewName =
  | "dashboard"
  | "class-hub"
  | "class-schedule"
  | "subject-hub"
  | "custom-make"
  | "mcq-bank"
  | "paper"
  | "plans";

export interface TestSeriesRoute {
  view: TestSeriesViewName;
  classId?: TestSeriesClassId;
  subjectKey?: string;
  initialTab?: "tests" | "syllabus";
}

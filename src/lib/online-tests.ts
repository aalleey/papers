import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export interface OnlineTestMcq {
  id: string;
  textEn: string;
  textUr: string;
  optionsEn: string[];
  optionsUr: string[];
  correctOption: number; // 1..4
  marks: number;
}

export type PublicOnlineTestMcq = Omit<OnlineTestMcq, "correctOption">;

export interface OnlineTestRecord {
  id: string;
  shareCode: string;
  clientId: string;
  title: string;
  institution: string;
  subject: string;
  className: string;
  syllabus: string;
  languageMode: "Bilingual" | "English" | "Urdu";
  timeLimitMinutes: number;
  passingPercentage: number;
  shuffleQuestions: boolean;
  showInstantResult: boolean;
  requireRollNo: boolean;
  status: "active" | "closed";
  questions: OnlineTestMcq[];
  totalMarks: number;
  createdAt: string;
  attemptCount?: number;
  avgPercentage?: number;
  passRate?: number;
}

export interface PublicOnlineTestRecord {
  id: string;
  shareCode: string;
  title: string;
  institution: string;
  subject: string;
  className: string;
  syllabus: string;
  languageMode: "Bilingual" | "English" | "Urdu";
  timeLimitMinutes: number;
  passingPercentage: number;
  shuffleQuestions: boolean;
  showInstantResult: boolean;
  requireRollNo: boolean;
  status: "active" | "closed";
  questions: PublicOnlineTestMcq[];
  totalMarks: number;
  createdAt: string;
}

export interface OnlineTestAttemptRecord {
  id: string;
  testId: string;
  shareCode: string;
  studentName: string;
  rollNo: string;
  section: string;
  answers: Record<string, number>;
  score: number;
  totalMarks: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  percentage: number;
  passed: boolean;
  timeTakenSeconds: number;
  submittedAt: string;
}

export interface GradedQuestionReview {
  questionId: string;
  textEn: string;
  textUr: string;
  optionsEn: string[];
  optionsUr: string[];
  selectedOption: number | null;
  correctOption: number;
  isCorrect: boolean;
  marks: number;
  earnedMarks: number;
}

interface LocalOnlineTestsStore {
  tests: OnlineTestRecord[];
  attempts: OnlineTestAttemptRecord[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "online-tests.json");
const TMP_FILE = path.join(os.tmpdir(), "paperwala-online-tests.json");

const globalForOnlineTests = globalThis as unknown as {
  __pmOnlineTestsStore?: LocalOnlineTestsStore;
};

function readDiskStore(): LocalOnlineTestsStore {
  if (globalForOnlineTests.__pmOnlineTestsStore) {
    return globalForOnlineTests.__pmOnlineTestsStore;
  }
  for (const filePath of [DATA_FILE, TMP_FILE]) {
    try {
      if (fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
        const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8");
        const parsed = JSON.parse(raw) as Partial<LocalOnlineTestsStore>;
        if (parsed && Array.isArray(parsed.tests) && Array.isArray(parsed.attempts)) {
          const store: LocalOnlineTestsStore = {
            tests: parsed.tests,
            attempts: parsed.attempts,
          };
          globalForOnlineTests.__pmOnlineTestsStore = store;
          return store;
        }
      }
    } catch {
      // try next path
    }
  }
  const empty: LocalOnlineTestsStore = { tests: [], attempts: [] };
  globalForOnlineTests.__pmOnlineTestsStore = empty;
  return empty;
}

function writeDiskStore(store: LocalOnlineTestsStore): void {
  globalForOnlineTests.__pmOnlineTestsStore = store;
  const serialized = JSON.stringify(store, null, 2);
  for (const [dir, filePath] of [
    [DATA_DIR, DATA_FILE],
    [os.tmpdir(), TMP_FILE],
  ] as const) {
    try {
      if (!fs.existsSync(/*turbopackIgnore: true*/ dir)) {
        fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
      }
      fs.writeFileSync(/*turbopackIgnore: true*/ filePath, serialized, "utf8");
      return;
    } catch {
      // try fallback tmp
    }
  }
}

function generateShareCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "PW-";
  for (let i = 0; i < 6; i++) {
    code += chars[crypto.randomInt(0, chars.length)];
  }
  return code;
}

interface RawTestRow {
  id: string;
  share_code: string;
  client_id: string;
  title: string;
  institution: string;
  subject: string;
  class_name: string;
  syllabus: string;
  language_mode: "Bilingual" | "English" | "Urdu";
  time_limit_minutes: number;
  passing_percentage: number;
  shuffle_questions: boolean;
  show_instant_result: boolean;
  require_roll_no: boolean;
  status: "active" | "closed";
  questions: OnlineTestMcq[];
  total_marks: number;
  created_at: string;
}

interface RawAttemptRow {
  id: string;
  test_id: string;
  share_code: string;
  student_name: string;
  roll_no: string;
  section: string;
  answers: Record<string, number>;
  score: number;
  total_marks: number;
  correct_count: number;
  wrong_count: number;
  unanswered_count: number;
  percentage: number | string;
  passed: boolean;
  time_taken_seconds: number;
  submitted_at: string;
}

function mapTestRow(row: RawTestRow): OnlineTestRecord {
  return {
    id: row.id,
    shareCode: row.share_code,
    clientId: row.client_id,
    title: row.title,
    institution: row.institution || "",
    subject: row.subject || "General",
    className: row.class_name || "",
    syllabus: row.syllabus || "",
    languageMode: row.language_mode || "Bilingual",
    timeLimitMinutes: Number(row.time_limit_minutes) || 0,
    passingPercentage: Number(row.passing_percentage) || 40,
    shuffleQuestions: Boolean(row.shuffle_questions),
    showInstantResult: row.show_instant_result !== false,
    requireRollNo: row.require_roll_no !== false,
    status: row.status === "closed" ? "closed" : "active",
    questions: Array.isArray(row.questions) ? row.questions : [],
    totalMarks: Number(row.total_marks) || 0,
    createdAt: row.created_at,
  };
}

function mapAttemptRow(row: RawAttemptRow): OnlineTestAttemptRecord {
  return {
    id: row.id,
    testId: row.test_id,
    shareCode: row.share_code,
    studentName: row.student_name,
    rollNo: row.roll_no || "",
    section: row.section || "",
    answers: row.answers || {},
    score: Number(row.score) || 0,
    totalMarks: Number(row.total_marks) || 0,
    correctCount: Number(row.correct_count) || 0,
    wrongCount: Number(row.wrong_count) || 0,
    unansweredCount: Number(row.unanswered_count) || 0,
    percentage: Number(row.percentage) || 0,
    passed: Boolean(row.passed),
    timeTakenSeconds: Number(row.time_taken_seconds) || 0,
    submittedAt: row.submitted_at,
  };
}

export function toPublicTest(test: OnlineTestRecord): PublicOnlineTestRecord {
  return {
    id: test.id,
    shareCode: test.shareCode,
    title: test.title,
    institution: test.institution,
    subject: test.subject,
    className: test.className,
    syllabus: test.syllabus,
    languageMode: test.languageMode,
    timeLimitMinutes: test.timeLimitMinutes,
    passingPercentage: test.passingPercentage,
    shuffleQuestions: test.shuffleQuestions,
    showInstantResult: test.showInstantResult,
    requireRollNo: test.requireRollNo,
    status: test.status,
    questions: test.questions.map((q) => ({
      id: q.id,
      textEn: q.textEn,
      textUr: q.textUr,
      optionsEn: q.optionsEn,
      optionsUr: q.optionsUr,
      marks: q.marks,
    })),
    totalMarks: test.totalMarks,
    createdAt: test.createdAt,
  };
}

function attachAttemptStats(
  tests: OnlineTestRecord[],
  attempts: OnlineTestAttemptRecord[]
): OnlineTestRecord[] {
  const byTest = new Map<string, OnlineTestAttemptRecord[]>();
  for (const a of attempts) {
    const arr = byTest.get(a.testId) || [];
    arr.push(a);
    byTest.set(a.testId, arr);
  }
  return tests.map((t) => {
    const list = byTest.get(t.id) || [];
    const attemptCount = list.length;
    const avgPercentage =
      attemptCount > 0
        ? Math.round((list.reduce((s, a) => s + a.percentage, 0) / attemptCount) * 10) / 10
        : 0;
    const passRate =
      attemptCount > 0
        ? Math.round((list.filter((a) => a.passed).length / attemptCount) * 100)
        : 0;
    return { ...t, attemptCount, avgPercentage, passRate };
  });
}

export const onlineTestsDb = {
  async createTest(input: {
    clientId: string;
    title: string;
    institution: string;
    subject: string;
    className: string;
    syllabus: string;
    languageMode: "Bilingual" | "English" | "Urdu";
    timeLimitMinutes: number;
    passingPercentage: number;
    shuffleQuestions: boolean;
    showInstantResult: boolean;
    requireRollNo: boolean;
    questions: OnlineTestMcq[];
  }): Promise<OnlineTestRecord> {
    const totalMarks = input.questions.reduce(
      (sum, q) => sum + (Number(q.marks) > 0 ? Number(q.marks) : 1),
      0
    );
    const shareCode = generateShareCode();
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    const admin = createAdminSupabaseClient();
    if (admin) {
      const { data, error } = await admin
        .from("online_tests")
        .insert({
          id,
          share_code: shareCode,
          client_id: input.clientId,
          title: input.title,
          institution: input.institution,
          subject: input.subject,
          class_name: input.className,
          syllabus: input.syllabus,
          language_mode: input.languageMode,
          time_limit_minutes: input.timeLimitMinutes,
          passing_percentage: input.passingPercentage,
          shuffle_questions: input.shuffleQuestions,
          show_instant_result: input.showInstantResult,
          require_roll_no: input.requireRollNo,
          status: "active",
          questions: input.questions,
          total_marks: totalMarks,
          created_at: createdAt,
        })
        .select("*")
        .single();

      if (!error && data) {
        return { ...mapTestRow(data as RawTestRow), attemptCount: 0, avgPercentage: 0, passRate: 0 };
      }
    }

    const store = readDiskStore();
    const record: OnlineTestRecord = {
      id,
      shareCode,
      clientId: input.clientId,
      title: input.title,
      institution: input.institution,
      subject: input.subject,
      className: input.className,
      syllabus: input.syllabus,
      languageMode: input.languageMode,
      timeLimitMinutes: input.timeLimitMinutes,
      passingPercentage: input.passingPercentage,
      shuffleQuestions: input.shuffleQuestions,
      showInstantResult: input.showInstantResult,
      requireRollNo: input.requireRollNo,
      status: "active",
      questions: input.questions,
      totalMarks,
      createdAt,
    };
    store.tests.unshift(record);
    writeDiskStore(store);
    return { ...record, attemptCount: 0, avgPercentage: 0, passRate: 0 };
  },

  async listTestsByClient(clientId: string): Promise<OnlineTestRecord[]> {
    const admin = createAdminSupabaseClient();
    if (admin) {
      const { data: testRows, error } = await admin
        .from("online_tests")
        .select("*")
        .eq("client_id", clientId)
        .order("created_at", { ascending: false });

      if (!error && testRows) {
        const tests = (testRows as RawTestRow[]).map(mapTestRow);
        if (tests.length === 0) return [];
        const testIds = tests.map((t) => t.id);
        const { data: attemptRows } = await admin
          .from("online_test_attempts")
          .select("*")
          .in("test_id", testIds);
        const attempts = ((attemptRows || []) as RawAttemptRow[]).map(mapAttemptRow);
        return attachAttemptStats(tests, attempts);
      }
    }

    const store = readDiskStore();
    const tests = store.tests.filter((t) => t.clientId === clientId);
    return attachAttemptStats(tests, store.attempts);
  },

  async getTestByCode(shareCode: string): Promise<OnlineTestRecord | null> {
    const normalized = shareCode.trim().toUpperCase();
    const admin = createAdminSupabaseClient();
    if (admin) {
      const { data, error } = await admin
        .from("online_tests")
        .select("*")
        .eq("share_code", normalized)
        .maybeSingle();

      if (!error && data) {
        return mapTestRow(data as RawTestRow);
      }
    }

    const store = readDiskStore();
    return store.tests.find((t) => t.shareCode.toUpperCase() === normalized) || null;
  },

  async updateTestStatus(
    shareCode: string,
    clientId: string,
    status: "active" | "closed",
    isAdmin = false
  ): Promise<OnlineTestRecord | null> {
    const normalized = shareCode.trim().toUpperCase();
    const admin = createAdminSupabaseClient();
    if (admin) {
      let query = admin
        .from("online_tests")
        .update({ status })
        .eq("share_code", normalized);
      if (!isAdmin) {
        query = query.eq("client_id", clientId);
      }
      const { data, error } = await query.select("*").maybeSingle();
      if (!error && data) {
        return mapTestRow(data as RawTestRow);
      }
    }

    const store = readDiskStore();
    const idx = store.tests.findIndex(
      (t) => t.shareCode.toUpperCase() === normalized && (isAdmin || t.clientId === clientId)
    );
    if (idx === -1) return null;
    store.tests[idx] = { ...store.tests[idx], status };
    writeDiskStore(store);
    return store.tests[idx];
  },

  async deleteTest(
    shareCode: string,
    clientId: string,
    isAdmin = false
  ): Promise<boolean> {
    const normalized = shareCode.trim().toUpperCase();
    const admin = createAdminSupabaseClient();
    if (admin) {
      let query = admin.from("online_tests").delete().eq("share_code", normalized);
      if (!isAdmin) {
        query = query.eq("client_id", clientId);
      }
      const { error, count } = await query;
      if (!error && (count === null || count > 0)) {
        return true;
      }
    }

    const store = readDiskStore();
    const target = store.tests.find(
      (t) => t.shareCode.toUpperCase() === normalized && (isAdmin || t.clientId === clientId)
    );
    if (!target) return false;
    store.tests = store.tests.filter((t) => t.id !== target.id);
    store.attempts = store.attempts.filter((a) => a.testId !== target.id);
    writeDiskStore(store);
    return true;
  },

  async listAttemptsByTest(testId: string): Promise<OnlineTestAttemptRecord[]> {
    const admin = createAdminSupabaseClient();
    if (admin) {
      const { data, error } = await admin
        .from("online_test_attempts")
        .select("*")
        .eq("test_id", testId)
        .order("score", { ascending: false })
        .order("time_taken_seconds", { ascending: true });

      if (!error && data) {
        return (data as RawAttemptRow[]).map(mapAttemptRow);
      }
    }

    const store = readDiskStore();
    return store.attempts
      .filter((a) => a.testId === testId)
      .sort((a, b) => b.score - a.score || a.timeTakenSeconds - b.timeTakenSeconds);
  },

  async gradeAndSaveAttempt(
    test: OnlineTestRecord,
    submission: {
      studentName: string;
      rollNo: string;
      section: string;
      answers: Record<string, number>;
      timeTakenSeconds: number;
    }
  ): Promise<{
    attempt: OnlineTestAttemptRecord;
    review: GradedQuestionReview[] | null;
  }> {
    let score = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;
    const totalMarks = test.questions.reduce(
      (sum, q) => sum + (Number(q.marks) > 0 ? Number(q.marks) : 1),
      0
    );

    const review: GradedQuestionReview[] = test.questions.map((q) => {
      const qMarks = Number(q.marks) > 0 ? Number(q.marks) : 1;
      const rawAns = submission.answers[q.id];
      const selectedOption =
        typeof rawAns === "number" && rawAns >= 1 && rawAns <= 4 ? rawAns : null;
      const isCorrect = selectedOption !== null && selectedOption === q.correctOption;

      if (selectedOption === null) {
        unansweredCount += 1;
      } else if (isCorrect) {
        correctCount += 1;
        score += qMarks;
      } else {
        wrongCount += 1;
      }

      return {
        questionId: q.id,
        textEn: q.textEn,
        textUr: q.textUr,
        optionsEn: q.optionsEn,
        optionsUr: q.optionsUr,
        selectedOption,
        correctOption: q.correctOption,
        isCorrect,
        marks: qMarks,
        earnedMarks: isCorrect ? qMarks : 0,
      };
    });

    const percentage =
      totalMarks > 0 ? Math.round((score / totalMarks) * 10000) / 100 : 0;
    const passed = percentage >= test.passingPercentage;

    const id = crypto.randomUUID();
    const submittedAt = new Date().toISOString();

    const admin = createAdminSupabaseClient();
    if (admin) {
      const { data, error } = await admin
        .from("online_test_attempts")
        .insert({
          id,
          test_id: test.id,
          share_code: test.shareCode,
          student_name: submission.studentName,
          roll_no: submission.rollNo,
          section: submission.section,
          answers: submission.answers,
          score,
          total_marks: totalMarks,
          correct_count: correctCount,
          wrong_count: wrongCount,
          unanswered_count: unansweredCount,
          percentage,
          passed,
          time_taken_seconds: submission.timeTakenSeconds,
          submitted_at: submittedAt,
        })
        .select("*")
        .single();

      if (!error && data) {
        return {
          attempt: mapAttemptRow(data as RawAttemptRow),
          review: test.showInstantResult ? review : null,
        };
      }
    }

    const store = readDiskStore();
    const attempt: OnlineTestAttemptRecord = {
      id,
      testId: test.id,
      shareCode: test.shareCode,
      studentName: submission.studentName,
      rollNo: submission.rollNo,
      section: submission.section,
      answers: submission.answers,
      score,
      totalMarks,
      correctCount,
      wrongCount,
      unansweredCount,
      percentage,
      passed,
      timeTakenSeconds: submission.timeTakenSeconds,
      submittedAt,
    };
    store.attempts.unshift(attempt);
    writeDiskStore(store);

    return {
      attempt,
      review: test.showInstantResult ? review : null,
    };
  },
};

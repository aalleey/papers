export type UserRole = 'admin' | 'teacher';
export type QuestionType = 'mcq' | 'short' | 'long';
export type QuestionSource = 'exercise' | 'extra' | 'past_paper';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type TranslationLanguage = 'en' | 'ur';

export interface Profile {
  id: string;
  email: string | null;
  role: UserRole;
  full_name: string | null;
  created_at?: string;
}

export interface Board {
  id: string;
  name: string;
  name_ur?: string | null;
  created_at?: string;
}

export interface ClassItem {
  id: string;
  name: string;
  numeric_order: number;
  created_at?: string;
}

export interface Course {
  id: string;
  board_id: string;
  class_id: string;
  name: string;
  is_active: boolean;
  created_at?: string;
}

export interface Subject {
  id: string;
  course_id: string;
  name: string;
  name_ur?: string | null;
  created_at?: string;
}

export interface Chapter {
  id: string;
  subject_id: string;
  number: number;
  title: string;
  title_ur?: string | null;
  created_at?: string;
}

export interface Topic {
  id: string;
  chapter_id: string;
  number: number;
  title: string;
  title_ur?: string | null;
  created_at?: string;
}

export interface QuestionTranslation {
  id?: string;
  question_id?: string;
  language: TranslationLanguage;
  text: string;
  options?: string[] | null;
  answer?: string | null;
  created_at?: string;
}

export interface Question {
  id: string;
  chapter_id: string;
  topic_id: string | null;
  type: QuestionType;
  source: QuestionSource;
  source_ref: string | null;
  concept_tag: string | null;
  correct_option: number | null; // 1-4 for MCQ
  marks: number;
  difficulty: QuestionDifficulty;
  is_active: boolean;
  source_note?: string | null;
  created_at?: string;
  translations?: QuestionTranslation[];
}

export interface PaperPattern {
  id: string;
  course_id: string;
  subject_id: string;
  name: string;
  sections: unknown;
  created_at?: string;
}

export interface CsvImportRow {
  chapter_number: number;
  topic_number?: number | null;
  type: QuestionType;
  source: QuestionSource;
  source_ref?: string | null;
  concept_tag?: string | null;
  text_en: string;
  option_a?: string | null;
  option_b?: string | null;
  option_c?: string | null;
  option_d?: string | null;
  text_ur?: string | null;
  correct_option?: number | null;
  answer_en?: string | null;
  marks: number;
  difficulty: QuestionDifficulty;
}

export interface CsvRowValidationResult {
  rowNumber: number;
  data: Partial<CsvImportRow>;
  errors: string[];
  isDuplicate?: boolean;
  isValid: boolean;
}

// Client Subscription & Permission System
export type SubscriptionPlanId =
  | "free"
  | "monthly"
  | "per_subject"
  | "pay_as_you_go"
  | "pay_per_paper"
  | "standard"
  | "annual";

export interface PaymentSubmission {
  method: "raast";
  raastId: string;
  senderPhone?: string;
  senderName?: string;
  amount?: string;
  transactionRef: string;
  submittedAt: string;
  planRequested?: SubscriptionPlanId;
  requestedSubjectIds?: string[];
  requestedSubjectLabels?: string[];
  notes?: string;
}

export type AccessScopeMode = "all" | "classes" | "subjects";

export type TestSeriesTypeId =
  | "chapter_wise"
  | "two_chapters"
  | "quarter_book"
  | "half_book"
  | "full_book"
  | "custom_builder"
  | "mcq_bank"
  | "schedule_builder";

export interface TestSeriesPermissions {
  enabled: boolean;
  allClasses?: boolean;
  allowedClasses: ("class-9" | "class-10" | "1st-year" | "2nd-year")[];
  allowedSubjectKeys?: string[];
  allowedSeriesTypes: TestSeriesTypeId[];
  canExportWord?: boolean;
  canCustomBranding?: boolean;
}

export interface SubscriptionInfo {
  planId: SubscriptionPlanId;
  planName: string;
  status: "active" | "expired" | "trial" | "suspended" | "pending_verification";
  expiresAt: string | null;
  paperCredits: number;
  canAutoBoardPattern: boolean;
  canCustomBranding: boolean;
  canExportAnswerKey: boolean;
  canFullBoardPaper: boolean;
  canUnlimitedExport: boolean;
  canAccessAllClasses: boolean;
  /** When canAccessAllClasses is false, restricts user to these specific Class IDs. */
  allowedClassIds?: string[];
  /** When non-empty, restricts user to these specific Subject IDs (per-subject access). */
  allowedSubjectIds?: string[];
  maxQuestionsPerPaper: number;
  /** User-defined paper generation template (persisted inside the subscription JSON). */
  paperTemplate?: UserPaperTemplate | null;
  /** Fine-grained per-user access control for the /test-series portal. */
  testSeriesAccess?: TestSeriesPermissions;
  /** Strictly enforces one active device session per account. */
  activeSessionToken?: string | null;
  /** ISO timestamp of the user's last recorded activity for 10-minute inactivity auto-logout. */
  sessionLastActiveAt?: string | null;
}

/** Per-user defaults applied to every generated paper instead of the built-in defaults. */
export interface UserPaperTemplate {
  institutionName: string;
  logoBase64: string | null;
  logoSize: number;
  headerStyle: "style1" | "style2" | "style3";
  paperTypeBanner: string;
  languageMode: "Bilingual" | "English" | "Urdu";
  paperSize: "a4" | "letter" | "legal";
  testDensity: "1_per_page" | "2_per_page";
  timeDuration: string;
  instFontSize: number;
  objFontSize: number;
  subFontSize: number;
  boldHeadingsOnly: boolean;
  entireContentBold: boolean;
  includeHeaderSection: boolean;
  includeStudentSection: boolean;
  includeBubbleSheet: boolean;
  includeMcqAnswerKey: boolean;
  includeInstructions: boolean;
  instructionText: string;
  includePaperBorder: boolean;
  includeWatermark: boolean;
  watermarkType: "text" | "image";
  watermarkOpacity: number;
  includePaperCode: boolean;
}

export type AcquisitionSource =
  | "google_organic"
  | "google_ads"
  | "facebook"
  | "youtube"
  | "whatsapp"
  | "referral"
  | "direct";

export interface AcquisitionInfo {
  source: AcquisitionSource;
  referrer?: string | null;
  landingPath?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmTerm?: string | null;
  gclid?: string | null;
  inferredClass?: string | null;
  inferredSubject?: string | null;
  firstSeenAt?: string | null;
}

export type LeadStage =
  | "new"
  | "contacted"
  | "interested"
  | "converted"
  | "not_interested";

export interface LeadFollowUpInfo {
  stage: LeadStage;
  lastContactedAt?: string | null;
  contactCount?: number;
  lastChannel?: "whatsapp" | "email" | "call";
  note?: string | null;
}

export interface ClientUser {
  id: string;
  email: string;
  fullName: string;
  academyName?: string | null;
  phone?: string | null;
  role: "client";
  password?: string | null;
  subscription: SubscriptionInfo;
  paymentSubmission?: PaymentSubmission | null;
  acquisition?: AcquisitionInfo | null;
  leadFollowUp?: LeadFollowUpInfo | null;
  isVerified?: boolean;
  createdAt: string;
  updatedAt?: string;
  notes?: string | null;
  paperStats?: {
    totalPapers: number;
    papersThisMonth: number;
    papersThisWeek: number;
    totalQuestions: number;
    totalMarks: number;
    withAnswerKey: number;
    lastPaperAt: string | null;
    topSubjects: { subject: string; count: number }[];
  };
}

export type PaperExportMode = "all" | "questions" | "key";

// A generated / printed paper in a client's history
export interface PaperRecord {
  id: string;
  clientId: string;
  title: string;
  institution: string;
  subject: string;
  className: string;
  syllabus: string;
  mcqCount: number;
  shortCount: number;
  longCount: number;
  questionCount: number;
  totalMarks: number;
  languageMode: "Bilingual" | "English" | "Urdu";
  version: string;
  exportMode: PaperExportMode;
  createdAt: string;
}

export interface ClientPaperStats {
  totalPapers: number;
  papersThisMonth: number;
  papersThisWeek: number;
  totalQuestions: number;
  totalMarks: number;
  withAnswerKey: number;
  lastPaperAt: string | null;
  bySubject: { subject: string; count: number }[];
  byLanguage: { language: string; count: number }[];
  perDay: { date: string; count: number }[]; // last 14 days
}

export interface PlanFeature {
  text: string;
  included: boolean;
}

export interface PlanDetails {
  id: SubscriptionPlanId;
  name: string;
  tag?: string;
  priceFormatted: string;
  originalPriceFormatted?: string;
  discountBadge?: string;
  billingPeriod: string;
  ctaText: string;
  ctaVariant: "outline" | "orange" | "green" | "blue";
  features: PlanFeature[];
}

export const SUBSCRIPTION_PLANS: Record<SubscriptionPlanId, PlanDetails> = {
  free: {
    id: "free",
    name: "Free Account",
    priceFormatted: "Rs. 0",
    billingPeriod: "Browse & Profile Only",
    ctaText: "Free Account",
    ctaVariant: "outline",
    features: [
      { text: "Curriculum & Question Bank Browser", included: true },
      { text: "Educator Profile & Dashboard", included: true },
      { text: "Paper Generation & Export (Paid Only)", included: false },
      { text: "No Academy Branding", included: false },
      { text: "No Auto-Board Pattern (ALP)", included: false },
      { text: "No Answer Keys & Bubble Sheets", included: false },
    ],
  },
  monthly: {
    id: "monthly",
    name: "All Papers Monthly",
    tag: "BEST VALUE & ALL SUBJECTS",
    priceFormatted: "Rs. 1,000",
    discountBadge: "ALL PAPERS",
    billingPeriod: "Monthly Access (30 Days)",
    ctaText: "Subscribe All Papers (Rs. 1,000/mo)",
    ctaVariant: "green",
    features: [
      { text: "Unlimited Papers for ALL Classes & Subjects", included: true },
      { text: "Auto Board Pattern Generator (BISE & FBISE)", included: true },
      { text: "Your Academy Name, Logo & Watermark Branding", included: true },
      { text: "Bilingual Urdu Nastaliq & AI 1-Click Translator", included: true },
      { text: "Answer Keys, OMR Bubble Sheets & Versions A–D", included: true },
      { text: "Editable Word (.docx) & 1-Page A4 PDF Print", included: true },
      { text: "Priority WhatsApp Customer Support", included: true },
    ],
  },
  per_subject: {
    id: "per_subject",
    name: "Per Subject Unlimited",
    tag: "SINGLE SUBJECT PLAN",
    priceFormatted: "Rs. 500",
    discountBadge: "PER SUBJECT",
    billingPeriod: "Per Subject / 30 Days",
    ctaText: "Subscribe Per Subject (Rs. 500/mo)",
    ctaVariant: "blue",
    features: [
      { text: "Unlimited Papers for Your Chosen Subject", included: true },
      { text: "All Chapters, Topics & MCQs/Short/Long Qs Included", included: true },
      { text: "Auto Board Pattern Generator (BISE & FBISE)", included: true },
      { text: "Your Academy Name, Logo & Watermark Branding", included: true },
      { text: "Bilingual Urdu Nastaliq & AI 1-Click Translator", included: true },
      { text: "Answer Keys, OMR Bubble Sheets & Versions A–D", included: true },
      { text: "Editable Word (.docx) & 1-Page A4 PDF Print", included: true },
    ],
  },
  standard: {
    id: "standard",
    name: "All Papers Monthly",
    tag: "BEST VALUE & ALL SUBJECTS",
    priceFormatted: "Rs. 1,000",
    discountBadge: "ALL PAPERS",
    billingPeriod: "Monthly Access (30 Days)",
    ctaText: "Subscribe All Papers (Rs. 1,000/mo)",
    ctaVariant: "green",
    features: [
      { text: "Unlimited Papers for ALL Classes & Subjects", included: true },
      { text: "Auto Board Pattern Generator (BISE & FBISE)", included: true },
      { text: "Your Academy Name, Logo & Watermark Branding", included: true },
      { text: "Answer Keys & Student Bubble Sheets", included: true },
      { text: "Editable Word (.docx) & 1-Page A4 PDF Print", included: true },
      { text: "Priority WhatsApp Customer Support", included: true },
    ],
  },
  annual: {
    id: "annual",
    name: "All Papers Monthly",
    tag: "BEST VALUE & ALL SUBJECTS",
    priceFormatted: "Rs. 1,000",
    discountBadge: "ALL PAPERS",
    billingPeriod: "Monthly Access (30 Days)",
    ctaText: "Subscribe All Papers (Rs. 1,000/mo)",
    ctaVariant: "green",
    features: [
      { text: "Unlimited Papers for ALL Classes & Subjects", included: true },
      { text: "Auto Board Pattern Generator (BISE & FBISE)", included: true },
      { text: "Your Academy Name, Logo & Watermark Branding", included: true },
      { text: "Answer Keys & Student Bubble Sheets", included: true },
      { text: "Editable Word (.docx) & 1-Page A4 PDF Print", included: true },
      { text: "Priority WhatsApp Customer Support", included: true },
    ],
  },
  pay_as_you_go: {
    id: "pay_as_you_go",
    name: "All Papers Monthly",
    tag: "BEST VALUE & ALL SUBJECTS",
    priceFormatted: "Rs. 1,000",
    discountBadge: "ALL PAPERS",
    billingPeriod: "Monthly Access (30 Days)",
    ctaText: "Subscribe All Papers (Rs. 1,000/mo)",
    ctaVariant: "green",
    features: [
      { text: "Unlimited Papers for ALL Classes & Subjects", included: true },
      { text: "Auto Board Pattern Generator (BISE & FBISE)", included: true },
      { text: "Your Academy Name, Logo & Watermark Branding", included: true },
      { text: "Answer Keys & Student Bubble Sheets", included: true },
      { text: "Editable Word (.docx) & 1-Page A4 PDF Print", included: true },
      { text: "Priority WhatsApp Customer Support", included: true },
    ],
  },
  pay_per_paper: {
    id: "pay_per_paper",
    name: "All Papers Monthly",
    tag: "BEST VALUE & ALL SUBJECTS",
    priceFormatted: "Rs. 1,000",
    discountBadge: "ALL PAPERS",
    billingPeriod: "Monthly Access (30 Days)",
    ctaText: "Subscribe All Papers (Rs. 1,000/mo)",
    ctaVariant: "green",
    features: [
      { text: "Unlimited Papers for ALL Classes & Subjects", included: true },
      { text: "Auto Board Pattern Generator (BISE & FBISE)", included: true },
      { text: "Your Academy Name, Logo & Watermark Branding", included: true },
      { text: "Answer Keys & Student Bubble Sheets", included: true },
      { text: "Editable Word (.docx) & 1-Page A4 PDF Print", included: true },
      { text: "Priority WhatsApp Customer Support", included: true },
    ],
  },
};

export const PLAN_METADATA = SUBSCRIPTION_PLANS;

export function isPaidSubscriber(client?: ClientUser | null, adminUser?: unknown): boolean {
  if (adminUser) return true;
  if (!client || !client.subscription) return false;
  if (client.subscription.status !== "active") return false;
  const plan = client.subscription.planId;
  if (plan === "free") return false;
  if (plan === "monthly" || plan === "per_subject" || plan === "standard" || plan === "annual") {
    return true;
  }
  if (plan === "pay_as_you_go" || plan === "pay_per_paper") {
    return (client.subscription.paperCredits ?? 0) > 0 || true; // covered under active paid
  }
  return true;
}

export const FREE_TRIAL_PAPER_CREDITS = 1;
export const FREE_TRIAL_DURATION_HOURS = 24;

export function isTrialSubscriber(client?: ClientUser | null): boolean {
  if (!client || !client.subscription) return false;
  if (client.subscription.status !== "trial") return false;
  if (client.subscription.expiresAt) {
    const exp = Date.parse(client.subscription.expiresAt);
    if (!Number.isNaN(exp) && exp <= Date.now()) {
      return false;
    }
  }
  return true;
}

export function isTrialExpired(client?: ClientUser | null): boolean {
  if (!client || !client.subscription) return false;
  if (client.subscription.status !== "trial") return false;
  const creditsLeft = client.subscription.paperCredits ?? 0;
  if (creditsLeft <= 0) return true;
  if (client.subscription.expiresAt) {
    const exp = Date.parse(client.subscription.expiresAt);
    if (!Number.isNaN(exp) && exp <= Date.now()) {
      return true;
    }
  }
  return false;
}

export function canPrintDemoPaper(client?: ClientUser | null): boolean {
  return isTrialSubscriber(client) && (client?.subscription?.paperCredits ?? 0) > 0;
}

export function getTrialPermissions(): SubscriptionInfo {
  return {
    planId: "free",
    planName: `Free Demo Trial (${FREE_TRIAL_PAPER_CREDITS} Free Paper)`,
    status: "trial",
    expiresAt: new Date(Date.now() + FREE_TRIAL_DURATION_HOURS * 60 * 60 * 1000).toISOString(),
    paperCredits: FREE_TRIAL_PAPER_CREDITS,
    canAutoBoardPattern: true,
    canCustomBranding: true,
    canExportAnswerKey: false,
    canFullBoardPaper: true,
    canUnlimitedExport: false,
    canAccessAllClasses: true,
    allowedClassIds: [],
    allowedSubjectIds: [],
    maxQuestionsPerPaper: 35,
  };
}

export function getPlanPermissions(planId: SubscriptionPlanId): SubscriptionInfo {
  switch (planId) {
    case "per_subject":
      return {
        planId: "per_subject",
        planName: "Per Subject Unlimited",
        status: "active",
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        paperCredits: 999999,
        canAutoBoardPattern: true,
        canCustomBranding: true,
        canExportAnswerKey: true,
        canFullBoardPaper: true,
        canUnlimitedExport: true,
        canAccessAllClasses: false,
        allowedClassIds: [],
        allowedSubjectIds: [],
        maxQuestionsPerPaper: 100,
      };
    case "monthly":
    case "standard":
    case "annual":
    case "pay_as_you_go":
    case "pay_per_paper":
      return {
        planId: "monthly",
        planName: "All Papers Monthly",
        status: "active",
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        paperCredits: 999999,
        canAutoBoardPattern: true,
        canCustomBranding: true,
        canExportAnswerKey: true,
        canFullBoardPaper: true,
        canUnlimitedExport: true,
        canAccessAllClasses: true,
        maxQuestionsPerPaper: 100,
      };
    case "free":
    default:
      return {
        planId: "free",
        planName: "Free Account",
        status: "active",
        expiresAt: null,
        paperCredits: 0,
        canAutoBoardPattern: false,
        canCustomBranding: false,
        canExportAnswerKey: false,
        canFullBoardPaper: false,
        canUnlimitedExport: false,
        canAccessAllClasses: false,
        maxQuestionsPerPaper: 0,
      };
  }
}

// Outgoing / Transactional Email Record
export interface EmailRecord {
  id: string;
  to: string;
  recipientName: string;
  subject: string;
  template: "welcome" | "subscription_upgrade" | "custom";
  status: "sent" | "delivered" | "failed" | "simulated";
  previewText?: string;
  htmlContent: string;
  sentAt: string;
  error?: string | null;
}

export type InvoiceStatus = "draft" | "sent" | "paid" | "void";

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  academyName?: string | null;
  description: string;
  amount: number;
  status: InvoiceStatus;
  dueDate: string | null;
  issuedAt: string;
  paidAt?: string | null;
  paymentMethod?: string | null;
  transactionRef?: string | null;
  notes?: string | null;
}

export type QuestionReportCategory =
  | "typo"
  | "wrong_answer"
  | "urdu_translation"
  | "math_formula"
  | "wrong_marks"
  | "other";

export type QuestionReportStatus = "open" | "resolved" | "dismissed";

export interface QuestionReportSnapshot {
  textEn: string;
  textUr?: string | null;
  optionsEn?: string[] | null;
  optionsUr?: string[] | null;
  correctOption?: number | null;
  answerEn?: string | null;
  answerUr?: string | null;
  marks: number;
}

export interface QuestionReportRecord {
  id: string;
  questionId: string;
  chapterId?: string | null;
  subjectName?: string | null;
  chapterTitle?: string | null;
  questionType: QuestionType;
  questionSnapshot: QuestionReportSnapshot;
  category: QuestionReportCategory;
  description: string;
  suggestedFix?: string | null;
  suggestedCorrectOption?: number | null;
  reporterId?: string | null;
  reporterName: string;
  reporterEmail?: string | null;
  academyName?: string | null;
  status: QuestionReportStatus;
  adminNotes?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
}


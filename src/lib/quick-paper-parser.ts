export interface ExamQuestion {
  number: number;
  customNumber?: string;
  questionUr: string;
  questionEn?: string;
  poetryLines?: string[];
  options?: { key: string; textUr: string; textEn?: string }[];
  marks?: number;
}

export interface ExamSection {
  id: string;
  type: "mcq" | "poetry" | "short" | "long" | "essay" | "letter" | "general";
  questionNumber?: string;
  titleUr: string;
  titleEn?: string;
  instructionsUr?: string;
  instructionsEn?: string;
  marks?: number;
  questions: ExamQuestion[];
}

export interface ExamPaperData {
  title: string;
  institutionName: string;
  subject: string;
  grade: string;
  timeAllowed: string;
  totalMarks: number;
  date?: string;
  paperCode?: string;
  instructions?: string;
  sections: ExamSection[];
  detectedLanguage?: "Urdu" | "English" | "Bilingual";
  hasExplicitInstitution?: boolean;
  hasExplicitSubject?: boolean;
  hasExplicitGrade?: boolean;
  hasExplicitTime?: boolean;
}

export function normalizeDigits(text: string): string {
  if (!text) return "";
  return text
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function cleanUrduText(text: string): string {
  if (!text) return "";
  return text
    .replace(/\*{1,3}/g, "") // strip markdown asterisks
    .replace(/`/g, "") // preserve underscores for LaTeX subscripts ($x_1$) & fill-in-the-blanks (_____)
    .replace(/[✓✔√]/g, "") // strip checkmarks
    .trim();
}

export function normalizeOptionKey(rawKey: string, index: number): string {
  const k = rawKey.trim().toUpperCase();
  if (k === "A" || k === "1" || k === "I" || k === "الف") return "A";
  if (k === "B" || k === "2" || k === "II" || k === "ب") return "B";
  if (k === "C" || k === "3" || k === "III" || k === "ج") return "C";
  if (k === "D" || k === "4" || k === "IV" || k === "د") return "D";
  return ["A", "B", "C", "D"][index] || "A";
}

export function getUrduOptionLabel(key: string, index: number = 0): string {
  const k = normalizeOptionKey(key, index);
  if (k === "A") return "الف";
  if (k === "B") return "ب";
  if (k === "C") return "ج";
  if (k === "D") return "د";
  return key;
}

export function hasUrduScript(text?: string): boolean {
  if (!text) return false;
  return /[\u0600-\u06FF]/.test(text);
}

export function isPureUrduText(text?: string): boolean {
  if (!text) return false;
  const cleaned = text.replace(/\\[a-zA-Z]+/g, ""); // ignore LaTeX commands
  return /[\u0600-\u06FF]/.test(cleaned) && !/[A-Za-z]{3,}/.test(cleaned);
}

/**
 * Splits a bilingual option string such as "Diamond (ڈائمنڈ)" or "Diamond | ڈائمنڈ"
 * into clean English and Urdu parts.
 */
export function splitBilingualOptionText(rawOpt: string): { textEn: string; textUr: string } {
  const cleaned = rawOpt.trim().replace(/[-–—]+$/, "").trim();
  if (!cleaned) return { textEn: "", textUr: "" };

  // 1. Explicit pipe separator: "Diamond | ڈائمنڈ"
  if (cleaned.includes("|")) {
    const parts = cleaned
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length >= 2) {
      return { textEn: parts[0], textUr: parts[1] };
    }
  }

  // 2. Parenthesized Urdu translation at end: "Diamond (ڈائمنڈ)"
  const parenMatch = cleaned.match(/^(.+?)\s*\(([^()]*[\u0600-\u06FF][^()]*)\)\s*$/);
  if (parenMatch && /[A-Za-z0-9]/.test(parenMatch[1])) {
    return {
      textEn: parenMatch[1].trim(),
      textUr: parenMatch[2].trim(),
    };
  }

  return { textEn: cleaned, textUr: cleaned };
}

/**
 * Extracts inline MCQ options from a single line in English, Urdu, or Bilingual format.
 * Supports:
 *   "(الف) وہ   (ب) جا   (ج) رہا ہے   (د) ہے"
 *   "(A) Diamond (ڈائمنڈ)   (B) Rectangle (مستطیل)   (C) Oval (بیضوی)   (D) Parallelogram (متوازی الاضلاع)"
 *   "A) First   B) Second   C) Third   D) Fourth"
 */
export function extractInlineOptionsFromLine(line: string): {
  stemPrefix: string;
  options: { key: string; textUr: string; textEn: string }[];
} | null {
  const markerRegex =
    /(?:^|\s)(?:[(\[]\s*([A-Da-d1-4]|الف|ب|ج|د)\s*[)\]][\.\:۔\-]?|([A-Da-d]|الف|ب|ج|د)\s*[)\]]|([A-Da-d]|الف|ب|ج|د)\s*[\.\:۔\-])(?=\s|$)/g;

  const matches: { rawKey: string; normalizedKey: string; markerStart: number; contentStart: number; isStrictPunct: boolean }[] = [];
  let m: RegExpExecArray | null;
  while ((m = markerRegex.exec(line)) !== null) {
    const rawKey = (m[1] || m[2] || m[3] || "").trim();
    if (!rawKey) continue;
    matches.push({
      rawKey,
      normalizedKey: normalizeOptionKey(rawKey, matches.length),
      markerStart: m.index,
      contentStart: m.index + m[0].length,
      isStrictPunct: Boolean(m[3]),
    });
  }

  if (matches.length < 2) return null;

  // Guard against false positives in prose like "A. Einstein" or "e.g. C. Ronaldo"
  const keys = matches.map((item) => item.normalizedKey);
  const allSingleDot = matches.every((item) => item.isStrictPunct);
  if (allSingleDot) {
    const hasSequentialPair =
      (keys.includes("A") && keys.includes("B")) ||
      (keys.includes("C") && keys.includes("D"));
    if (!hasSequentialPair) return null;
  }

  const stemPrefix = line.slice(0, matches[0].markerStart).trim();
  const options: { key: string; textUr: string; textEn: string }[] = [];

  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].contentStart;
    const end = i + 1 < matches.length ? matches[i + 1].markerStart : line.length;
    const rawSlice = line.slice(start, end).trim();
    const { textEn, textUr } = splitBilingualOptionText(rawSlice);
    options.push({
      key: normalizeOptionKey(matches[i].rawKey, i),
      textEn,
      textUr,
    });
  }

  return options.length >= 2 ? { stemPrefix, options } : null;
}

/**
 * Serializes structured ExamPaperData back into clean raw text for the live editor.
 */
export function serializeExamDataToRawText(
  data: ExamPaperData,
  langMode: "Urdu" | "English" | "Bilingual" = "Bilingual"
): string {
  const lines: string[] = [];

  for (const sec of data.sections) {
    const secHeader =
      langMode === "Urdu"
        ? sec.titleUr || sec.titleEn || "حصہ سوالات"
        : langMode === "English"
        ? sec.titleEn || sec.titleUr || "SECTION"
        : sec.titleEn && sec.titleUr && sec.titleEn !== sec.titleUr
        ? `${sec.titleEn} / ${sec.titleUr}`
        : sec.titleEn || sec.titleUr || "SECTION";

    lines.push(`${secHeader}${sec.marks ? ` (Marks: ${sec.marks})` : ""}`);

    for (let idx = 0; idx < sec.questions.length; idx++) {
      const q = sec.questions[idx];
      const qNumPrefix = q.customNumber
        ? `${q.customNumber.replace(/[:.\-۔]+$/, "")}.`
        : `${q.number || idx + 1}.`;

      const qEn = (q.questionEn || "").trim();
      const qUr = (q.questionUr || "").trim();

      const qBody =
        langMode === "Urdu"
          ? qUr || qEn
          : langMode === "English"
          ? qEn || qUr
          : qEn && qUr && qEn !== qUr
          ? `${qEn} | ${qUr}`
          : qEn || qUr;

      lines.push(`${qNumPrefix} ${qBody}`);

      if (q.poetryLines && q.poetryLines.length > 0) {
        for (const pLine of q.poetryLines) {
          lines.push(pLine);
        }
      }

      if (q.options && q.options.length > 0) {
        const optParts = q.options.map((o, oIdx) => {
          const oEn = (o.textEn || "").trim();
          const oUr = (o.textUr || "").trim();
          const keyLabel =
            langMode === "Urdu" || (isPureUrduText(oUr) && oEn === oUr)
              ? getUrduOptionLabel(o.key, oIdx)
              : normalizeOptionKey(o.key, oIdx);

          const optText =
            langMode === "Urdu"
              ? oUr || oEn
              : langMode === "English"
              ? oEn || oUr
              : oEn && oUr && oEn !== oUr
              ? `${oEn} (${oUr})`
              : oEn || oUr;

          return `(${keyLabel}) ${optText}`;
        });
        lines.push(optParts.join("   "));
      }
    }

    lines.push("");
  }

  return lines.join("\n").trim();
}

/**
 * Intelligent Bilingual & Pakistani Board Exam Parser.
 * Handles both English and Urdu/Bilingual papers, MCQs with (A)/(B)/(C)/(D) or (الف)/(ب)/(ج)/(د) options,
 * Section headers with marks, and subjective questions.
 */
export function parseRawTextToExam(rawText: string): ExamPaperData {
  const rawLines = rawText.split(/\r?\n/);
  const lines = rawLines.map((l) => cleanUrduText(l)).filter(Boolean);

  // Detect predominant language of the input
  let urduCharCount = 0;
  let englishCharCount = 0;
  for (const line of lines) {
    for (const char of line) {
      if (/[\u0600-\u06FF]/.test(char)) urduCharCount++;
      else if (/[a-zA-Z]/.test(char)) englishCharCount++;
    }
  }

  const detectedLanguage: "Urdu" | "English" | "Bilingual" =
    urduCharCount > 20 && englishCharCount > 20
      ? "Bilingual"
      : urduCharCount > englishCharCount
      ? "Urdu"
      : "English";

  const isEnglishPaper = detectedLanguage === "English";

  let institutionName = "SEEKACADEMY";
  let title = isEnglishPaper
    ? "ENGLISH ASSESSMENT / EXAMINATION"
    : "مطالعہ پاکستان / PAKISTAN STUDIES";
  let subject = isEnglishPaper ? "English" : "مطالعہ پاکستان";
  let grade = "10th";
  let timeAllowed = "1:00 Hour";
  let totalMarks = 25;
  let hasExplicitInstitution = false;
  let hasExplicitSubject = false;
  let hasExplicitGrade = false;
  let hasExplicitTime = false;
  let explicitTotalMarks: number | undefined = undefined;

  type InternalSection = ExamSection & { explicitMarks?: number };
  const sections: InternalSection[] = [];
  let currentSection: InternalSection | null = null;
  let currentQuestion: ExamQuestion | null = null;
  let qCounter = 1;

  // Single option line e.g. "A) Strong", "B) Delicate", "A. Noun", "(A) Took", "(الف) وہ"
  const singleOptionRegex = /^[(\[]?\s*([A-Da-d]|الف|ب|ج|د)\s*[)\]\.\:۔\-]\s*(.+)$/;

  // Answer key line e.g. "Answer: B", "Ans: (C)", "Correct Answer: A", "جواب: ب"
  const answerKeyRegex = /^(?:ans(?:wer)?|correct(?:\s+(?:option|answer))?|key|جواب)\s*[:\-۔]\s*(.+)$/i;

  // Question numbering regex: requires non-digit after "." so "1.5 kg" doesn't match as Q1
  const questionNumberRegex =
    /^(?:(Q\.?\s*\d+|سوال\s*(?:نمبر)?\s*\d+)\s*[:\-۔.]?\s*|\(?(\d+)\)?\s*(?:\.(?!\d)|[\)\-۔:])\s*|\(?(i{1,3}|iv|v|vi|vii|viii|ix|x)\)?\s*[\.\)\-۔:]\s*)(.*)$/i;

  // Header extraction for marks: e.g. "Marks : 05", "Marks:10", "(5 Marks)", "(نمبر: 10)"
  const extractMarks = (str: string): number | undefined => {
    const norm = normalizeDigits(str);
    const m =
      norm.match(/(?:total\s+)?marks?\s*[:\-]?\s*(\d+)/i) ||
      norm.match(/[-–—]?\s*\(\s*(\d+)\s*(?:نمبر|marks)?\s*\)/i) ||
      norm.match(/نمبر\s*[:\-]?\s*(\d+)/);
    return m ? parseInt(m[1], 10) : undefined;
  };

  const splitBilingualTitle = (rawTitle: string): { titleEn: string; titleUr: string } => {
    if (rawTitle.includes("/")) {
      const parts = rawTitle.split("/").map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 2 && hasUrduScript(parts[1]) && !hasUrduScript(parts[0])) {
        return { titleEn: parts[0], titleUr: parts[1] };
      }
      if (parts.length >= 2 && hasUrduScript(parts[0]) && !hasUrduScript(parts[1])) {
        return { titleEn: parts[1], titleUr: parts[0] };
      }
    }
    if (rawTitle.includes("|")) {
      const parts = rawTitle.split("|").map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        return { titleEn: parts[0], titleUr: parts[1] };
      }
    }
    return { titleEn: rawTitle, titleUr: rawTitle };
  };

  // Section header matcher
  const isSectionHeader = (line: string): boolean => {
    const norm = normalizeDigits(line);
    if (extractInlineOptionsFromLine(norm)) return false;
    if (norm.match(singleOptionRegex)) return false;

    if (/^(?:section|part|حصہ)\s*[-:\s]*([a-d]|i{1,4}|[1-6]|اول|دوم|سوم|چہارم)\b/i.test(norm)) return true;
    if (/^(?:objective|subjective)\s*(?:type|part|paper|section)?\b/i.test(norm)) return true;
    if (/^سوال\s*(?:نمبر)?\s*[1-9]\s*[۔:\-]\s*(?:درست جواب|درج ذیل|مختصر|تفصیلی|کوئی)/i.test(norm)) return true;
    if (
      /^(?:choose\s+the\s+correct\s+option|multiple\s+choice|change\s+the\s+narration|translate|write\s+an\s+essay|short\s+questions|long\s+questions|detailed\s+questions|give\s+short\s+answers|answer\s+the\s+following|attempt\s+any)/i.test(
        norm
      )
    )
      return true;
    if (
      /^Q\.?\s*\d+\s*[:\-۔.]\s*(?:choose|multiple\s+choice|give\s+short|write\s+short|short\s+questions|long\s+questions|detailed|answer\s+the\s+following|attempt\s+any|translate|write\s+an\s+essay|write\s+a\s+letter)/i.test(
        norm
      )
    )
      return true;
    if (/درست جواب کے گرد|کثیر الانتخابی|معروضی سوالات|انشائیہ سوالات|مختصر سوالات|تفصیلی سوالات/i.test(norm))
      return true;

    if (/marks?\s*[:\-]?\s*\d+/i.test(norm) && !norm.match(questionNumberRegex)) return true;

    return false;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const normLine = normalizeDigits(line);
    const lineMarks = extractMarks(normLine);

    // 0. Skip Answer Key lines (e.g., "Answer: B", "Ans: (C)", "جواب: ب")
    if (answerKeyRegex.test(normLine)) {
      continue;
    }

    // 0b. Extract top-level metadata lines before any section or question begins
    if (!currentSection && !currentQuestion) {
      const instMatch = line.match(/^(?:school|academy|college|institution(?:\s+name)?|ادارہ)\s*[:\-]\s*(.+)$/i);
      if (instMatch) {
        institutionName = instMatch[1].trim();
        hasExplicitInstitution = true;
        continue;
      }
      const subjMatch = line.match(/^(?:subject|مضمون)\s*[:\-]\s*(.+)$/i);
      if (subjMatch) {
        subject = subjMatch[1].trim();
        hasExplicitSubject = true;
        continue;
      }
      const gradeMatch = line.match(/^(?:class|grade|جماعت)\s*[:\-]\s*(.+)$/i);
      if (gradeMatch) {
        grade = gradeMatch[1].trim();
        hasExplicitGrade = true;
        continue;
      }
      const timeMatch = line.match(/^(?:time(?:\s+allowed)?|duration|وقت)\s*[:\-]\s*(.+)$/i);
      if (timeMatch) {
        timeAllowed = timeMatch[1].trim();
        hasExplicitTime = true;
        continue;
      }
      const totalM = normLine.match(/^(?:total\s+marks|کل\s*نمبر)\s*[:\-]\s*(\d+)\s*$/i);
      if (totalM) {
        explicitTotalMarks = parseInt(totalM[1], 10);
        continue;
      }
      const titleMatch = line.match(/^(?:exam|test|title|paper)\s*[:\-]\s*(.+)$/i);
      if (titleMatch) {
        title = titleMatch[1].trim();
        continue;
      }
    }

    // 1. Check for inline options on a single line (or question stem + inline options on same line)
    const inlineExtracted = extractInlineOptionsFromLine(line);
    if (inlineExtracted) {
      if (!inlineExtracted.stemPrefix && currentQuestion) {
        if (!currentQuestion.options) currentQuestion.options = [];
        currentQuestion.options.push(...inlineExtracted.options);
        if (currentSection) currentSection.type = "mcq";
        continue;
      } else if (inlineExtracted.stemPrefix) {
        if (currentQuestion && currentSection) {
          currentSection.questions.push(currentQuestion);
        }
        if (!currentSection) {
          currentSection = {
            id: "sec-1",
            type: "mcq",
            titleUr: "حصہ اول: کثیر الانتخابی سوالات (MCQs)",
            titleEn: "SECTION-I: MULTIPLE CHOICE QUESTIONS",
            marks: 5,
            questions: [],
          };
        } else {
          currentSection.type = "mcq";
        }
        const qMatch = normalizeDigits(inlineExtracted.stemPrefix).match(questionNumberRegex);
        const rawStem = qMatch ? (qMatch[4] || inlineExtracted.stemPrefix).trim() : inlineExtracted.stemPrefix;
        const parts = rawStem.split("|").map((s) => s.trim()).filter(Boolean);
        currentQuestion = {
          number: qCounter++,
          customNumber: qMatch?.[1] || qMatch?.[2] || qMatch?.[3] || undefined,
          questionEn: parts[0] || rawStem,
          questionUr: parts.length > 1 ? parts[1] : rawStem,
          marks: 1,
          options: inlineExtracted.options,
        };
        continue;
      }
    }

    // 2. Check for single option line: "A) Strong", "(الف) وہ"
    const singleOpt = line.match(singleOptionRegex);
    if (singleOpt && currentQuestion) {
      if (!currentQuestion.options) currentQuestion.options = [];
      const optIdx = currentQuestion.options.length;
      const { textEn, textUr } = splitBilingualOptionText(singleOpt[2]);
      currentQuestion.options.push({
        key: normalizeOptionKey(singleOpt[1], optIdx),
        textUr,
        textEn,
      });
      if (currentSection) currentSection.type = "mcq";
      continue;
    }

    // 3. Standalone Marks line attached to previous section or question
    if (/^marks?\s*[:\-]?\s*\d+\s*$/i.test(line)) {
      if (lineMarks !== undefined) {
        if (currentQuestion && !currentQuestion.marks) {
          currentQuestion.marks = lineMarks;
        } else if (currentSection && !currentSection.marks) {
          currentSection.marks = lineMarks;
        }
      }
      continue;
    }

    // 4. Check for explicit Section Header or instruction line
    if (isSectionHeader(line)) {
      if (currentQuestion && currentSection) {
        currentSection.questions.push(currentQuestion);
        currentQuestion = null;
      }
      if (currentSection && currentSection.questions.length > 0) {
        sections.push(currentSection);
      }

      const isMcq = /choose\s+the\s+correct|multiple\s+choice|objective|mcq|درست جواب|معروضی|کثیر الانتخابی|section[-\s]*(?:a|1|i)\b/i.test(
        normLine
      );
      const isLong = /detailed|long\s+questions|تفصیلی|section[-\s]*(?:c|3|iii)\b|حصہ سوم/i.test(normLine);
      const isEssay = /essay|مضمون/i.test(normLine);
      const isPoetry = /شعر|اشعار|poetry/i.test(normLine);
      const cleanTitle = line
        .replace(/[-–—]?\s*\(?\s*marks?\s*[:\-]?\s*[0-9۰-۹]+\s*\)?/gi, "")
        .replace(/[-–—]?\s*\(\s*[0-9۰-۹]+\s*(?:نمبر|marks)?\s*\)/gi, "")
        .trim();

      const defaultTitleEn = isMcq
        ? "SECTION-I: MULTIPLE CHOICE QUESTIONS"
        : isEssay
        ? "SECTION-III: ESSAY WRITING"
        : isLong
        ? "SECTION-III: DETAILED QUESTIONS"
        : "SECTION-II: SHORT QUESTIONS";

      const defaultTitleUr = isMcq
        ? "حصہ اول: کثیر الانتخابی سوالات"
        : isEssay
        ? "حصہ سوم: مضمون نویسی"
        : isLong
        ? "حصہ سوم: تفصیلی سوالات"
        : "حصہ دوم: مختصر سوالات";

      const { titleEn: parsedEn, titleUr: parsedUr } = splitBilingualTitle(cleanTitle);
      const titleHasUrdu = hasUrduScript(cleanTitle);

      currentSection = {
        id: `sec-${sections.length + 1}`,
        type: isMcq ? "mcq" : isEssay ? "essay" : isPoetry ? "poetry" : isLong ? "long" : "short",
        titleUr: parsedUr !== parsedEn ? parsedUr : titleHasUrdu ? cleanTitle : defaultTitleUr,
        titleEn: parsedEn !== parsedUr ? parsedEn : !titleHasUrdu && cleanTitle ? cleanTitle : defaultTitleEn,
        marks: lineMarks,
        explicitMarks: lineMarks,
        questions: [],
      };
      qCounter = 1;
      continue;
    }

    // If no section exists yet, create Section-I
    if (!currentSection) {
      currentSection = {
        id: "sec-1",
        type: "mcq",
        titleUr: "حصہ اول: کثیر الانتخابی سوالات",
        titleEn: "SECTION-I: MULTIPLE CHOICE QUESTIONS",
        questions: [],
      };
    }

    // 5. Check for Major Question / Subjective Question with "Q. 2: ...", "Q3. ..."
    const majorQMatch = normLine.match(/^Q\.?\s*(\d+)\s*[:\-۔]?\s*(.*)$/i);
    if (majorQMatch && currentSection.questions.length > 0 && currentSection.type === "mcq") {
      if (currentQuestion && currentSection) {
        currentSection.questions.push(currentQuestion);
        currentQuestion = null;
      }
      const majorNum = parseInt(majorQMatch[1], 10);
      const qText = majorQMatch[2].trim();
      const isEssay = /essay|مضمون/i.test(qText);
      const isLetter = /letter|خط/i.test(qText);
      const isLong = /long|detailed|تفصیلی/i.test(qText);
      const isInstructionHeader =
        !qText ||
        /^(?:write\s+short|give\s+short|short\s+questions|long\s+questions|detailed|answer\s+the\s+following|attempt\s+any|solve\s+any)/i.test(
          qText
        );

      if (currentSection && currentSection.questions.length > 0) {
        sections.push(currentSection);
      }

      currentSection = {
        id: `sec-${sections.length + 1}`,
        type: isEssay ? "essay" : isLetter ? "letter" : isLong ? "long" : "short",
        questionNumber: `Q.${majorNum}`,
        titleUr: `سوال نمبر ${majorNum}: ${qText || (isEssay ? "مضمون نویسی" : "انشائیہ سوالات")}`,
        titleEn: `Q. ${majorNum}: ${qText || (isEssay ? "Essay Writing" : "Subjective Questions")}`,
        marks: lineMarks,
        explicitMarks: lineMarks,
        questions: [],
      };
      if (!isInstructionHeader) {
        currentQuestion = {
          number: 1,
          customNumber: `Q.${majorNum}`,
          questionUr: qText || line,
          questionEn: qText || line,
          marks: lineMarks || (isLong ? 5 : 2),
        };
      }
      qCounter = 1;
      continue;
    }

    // 6. Check for standard individual question starter: "1. ...", "(i) ...", "Q.2: ..."
    const qMatch = normLine.match(questionNumberRegex);
    if (qMatch) {
      if (currentQuestion) {
        currentSection.questions.push(currentQuestion);
      }

      const customLabel = (qMatch[1] || qMatch[2] || qMatch[3] || "").trim();
      const explicitNum = qMatch[2] ? parseInt(qMatch[2], 10) : undefined;
      const qText = (qMatch[4] || line).trim();
      const parts = qText.split("|").map((s) => s.trim()).filter(Boolean);
      const qEn = parts[0] || qText;
      const qUr = parts.length > 1 ? parts[1] : qText;

      currentQuestion = {
        number: explicitNum || qCounter++,
        customNumber: customLabel || undefined,
        questionUr: qUr,
        questionEn: qEn,
        marks: lineMarks || (currentSection.type === "mcq" ? 1 : currentSection.type === "long" ? 5 : 2),
        options: currentSection.type === "mcq" ? [] : undefined,
      };
      continue;
    }

    // 7. Urdu individual subjective question: "سوال - درج ذیل اشعار..."
    if (line.startsWith("سوال")) {
      if (currentSection.type === "mcq") {
        if (currentQuestion) {
          currentSection.questions.push(currentQuestion);
          currentQuestion = null;
        }
        if (currentSection.questions.length > 0) {
          sections.push(currentSection);
        }

        currentSection = {
          id: `sec-${sections.length + 1}`,
          type: "short",
          titleUr: "حصہ دوم: انشائیہ سوالات",
          titleEn: "SECTION-II: SUBJECTIVE QUESTIONS",
          marks: 15,
          questions: [],
        };
        qCounter = 1;
      }

      if (currentQuestion) {
        currentSection.questions.push(currentQuestion);
      }

      const cleanQText = line
        .replace(/^سوال\s*(?:نمبر\s*\d+)?\s*[\-\:۔]?\s*/, "")
        .replace(/[-–—]?\s*\(\s*\d+\s*(?:نمبر|marks)?\s*\)/gi, "")
        .trim();
      currentQuestion = {
        number: qCounter++,
        questionUr: cleanQText,
        questionEn: cleanQText,
        marks: lineMarks || 5,
      };
      continue;
    }

    // 8. Poetry verses
    if (/کعبے کی رونق|خیرالامم|شعر|مصرع/i.test(line)) {
      if (currentQuestion) {
        if (!currentQuestion.poetryLines) currentQuestion.poetryLines = [];
        currentQuestion.poetryLines.push(line);
      } else {
        currentQuestion = {
          number: qCounter++,
          questionUr: "اشعار کی تشریح کریں",
          poetryLines: [line],
          marks: lineMarks || 5,
        };
      }
      continue;
    }

    // 9. Continuation line or standalone prompt
    if (currentQuestion) {
      if (currentQuestion.options && currentQuestion.options.length > 0) {
        currentSection.questions.push(currentQuestion);
        currentQuestion = {
          number: qCounter++,
          questionUr: line,
          questionEn: line,
          marks: lineMarks,
        };
      } else {
        currentQuestion.questionUr += " " + line;
        if (currentQuestion.questionEn) currentQuestion.questionEn += " " + line;
      }
    } else {
      currentQuestion = {
        number: qCounter++,
        questionUr: line,
        questionEn: line,
        marks: currentSection.type === "mcq" ? 1 : 5,
      };
    }
  }

  // Push final question and section
  if (currentQuestion && currentSection) {
    currentSection.questions.push(currentQuestion);
  }
  if (currentSection && currentSection.questions.length > 0) {
    sections.push(currentSection);
  }

  // Calculate section & total marks accurately
  const finalizedSections: ExamSection[] = sections.map((sec) => {
    const qSum = sec.questions.reduce(
      (qAcc, q) => qAcc + (q.marks || (sec.type === "mcq" ? 1 : sec.type === "long" || sec.type === "essay" ? 5 : 2)),
      0
    );
    const resolvedMarks = sec.explicitMarks ?? (qSum || sec.marks || 10);
    const { explicitMarks: _omit, ...cleanSec } = sec;
    void _omit;
    return {
      ...cleanSec,
      marks: resolvedMarks,
    };
  });

  const sumMarks = finalizedSections.reduce((acc, sec) => acc + (sec.marks || 0), 0);
  if (explicitTotalMarks !== undefined) {
    totalMarks = explicitTotalMarks;
  } else if (sumMarks > 0) {
    totalMarks = sumMarks;
  }

  return {
    title,
    institutionName,
    subject,
    grade,
    timeAllowed,
    totalMarks,
    date: new Date().toLocaleDateString("en-GB"),
    sections: finalizedSections,
    detectedLanguage,
    hasExplicitInstitution,
    hasExplicitSubject,
    hasExplicitGrade,
    hasExplicitTime,
  };
}

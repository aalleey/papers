export interface PaperTemplate {
  id: string;
  name: string;
  institutionName: string;
  paperTypeBanner: string;
  title: string;
  subject: string;
  grade: string;
  syllabus: string;
  timeAllowed: string;
  totalMarks: number;
  testNo: string;
  headerStyle: "punjab-board-style1" | "fbise-style2" | "minimal";
  layout: "standard" | "two-column";
  fontFamily: "urdu" | "serif" | "sans";
  fontSize: number;
  showBorder: boolean;
  borderStyle: "double" | "single" | "none";
  showRollNo: boolean;
  showWatermark: boolean;
  watermarkText: string;
  paperCode: string;
  instructionNoteEn: string;
  instructionNoteUr: string;
}

export interface ModalQuestionDraft {
  questionNo: string;
  questionTextEn: string;
  questionTextUr: string;
  marks: number;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
}

export const DEFAULT_TEMPLATES: PaperTemplate[] = [
  {
    id: "seek-academy-style1",
    name: "Style 1: Punjab Boards (BISE)",
    institutionName: "SEEKACADEMY",
    paperTypeBanner: "EXAMINATION 2026-27",
    title: "کمپیوٹر سائنس / COMPUTER SCIENCE",
    subject: "Computer Science",
    grade: "10th",
    syllabus: "Chapter 1-3 Complete",
    timeAllowed: "1:00 Hour",
    totalMarks: 25,
    testNo: "15",
    headerStyle: "punjab-board-style1",
    layout: "standard",
    fontFamily: "sans",
    fontSize: 12,
    showBorder: true,
    borderStyle: "single",
    showRollNo: true,
    showWatermark: false,
    watermarkText: "SEEKACADEMY",
    paperCode: "3044",
    instructionNoteEn:
      "Four possible answers A, B, C and D to each question are given. Fill the correct circle with Marker or Pen ink. Cutting or filling two or more circles will result in zero mark in that question.",
    instructionNoteUr:
      "ہر سوال کے چار ممکنہ جوابات الف، ب، ج اور د دیے گئے ہیں۔ درست جواب کا انتخاب کریں اور کٹنگ سے گریز کریں۔",
  },
  {
    id: "punjab-board-official",
    name: "Style 2: BISE Urdu Medium Board",
    institutionName: "گورنمنٹ ہائر سیکنڈری سکول / کالج",
    paperTypeBanner: "سالانہ امتحان و تعلیمی ٹیسٹ 2026-27",
    title: "سالانہ امتحان و تعلیمی ٹیسٹ 2026",
    subject: "اردو لازمی",
    grade: "جماعت دہم (10th)",
    syllabus: "مکمل نصاب (Full Syllabus)",
    timeAllowed: "2:30 گھنٹے",
    totalMarks: 75,
    testNo: "01",
    headerStyle: "punjab-board-style1",
    layout: "standard",
    fontFamily: "urdu",
    fontSize: 13,
    showBorder: true,
    borderStyle: "double",
    showRollNo: true,
    showWatermark: false,
    watermarkText: "BISE LAHORE",
    paperCode: "3041",
    instructionNoteEn:
      "Write your Roll Number on the bubble sheet and question paper. Attempt all questions.",
    instructionNoteUr:
      "تمام سوالات کے جوابات دی گئی جوابی کاپی پر تحریر کریں۔ کٹائی اور اوور رائٹنگ سے گریز کریں۔",
  },
  {
    id: "fbise-official",
    name: "Style 3: Federal Board (FBISE Boxed)",
    institutionName: "APEX SCIENCE COLLEGE ISLAMABAD",
    paperTypeBanner: "SECTIONAL ASSESSMENT 2026-27",
    title: "FEDERAL BOARD PATTERN",
    subject: "Physics / فزکس",
    grade: "10th",
    syllabus: "Unit 1-4",
    timeAllowed: "1:30 Hours",
    totalMarks: 30,
    testNo: "02",
    headerStyle: "fbise-style2",
    layout: "standard",
    fontFamily: "sans",
    fontSize: 11.5,
    showBorder: true,
    borderStyle: "single",
    showRollNo: true,
    showWatermark: false,
    watermarkText: "FBISE",
    paperCode: "2045",
    instructionNoteEn: "Attempt all sections within the provided time limit.",
    instructionNoteUr: "مقررہ وقت کے اندر تمام سوالات حل کریں۔",
  },
  {
    id: "minimal-clean",
    name: "Style 4: Compact Eco Class Test",
    institutionName: "APEX SCIENCE ACADEMY",
    paperTypeBanner: "WEEKLY UNIT ASSESSMENT",
    title: "UNIT TEST",
    subject: "Physics / فزکس",
    grade: "9th",
    syllabus: "Unit 2: Kinematics",
    timeAllowed: "45 Mins",
    totalMarks: 25,
    testNo: "04",
    headerStyle: "minimal",
    layout: "two-column",
    fontFamily: "sans",
    fontSize: 11,
    showBorder: true,
    borderStyle: "single",
    showRollNo: true,
    showWatermark: false,
    watermarkText: "APEX ACADEMY",
    paperCode: "1009",
    instructionNoteEn: "Attempt all questions within the given time.",
    instructionNoteUr: "تمام سوالات لازمی ہیں۔",
  },
];

export const SAMPLE_PAPERS: Record<"Bilingual" | "Urdu" | "English", string> = {
  Bilingual: `SECTION-I: MULTIPLE CHOICE QUESTIONS (Marks: 5)
1. Which symbol is used for decision making in a flowchart? | فلو چارٹ میں فیصلہ سازی کے لیے کون سی علامت استعمال ہوتی ہے؟
(A) Diamond (ڈائمنڈ)   (B) Rectangle (مستطیل)   (C) Oval (بیضوی)   (D) Parallelogram (متوازی الاضلاع)
2. A step-by-step procedure to solve a problem is called: | کسی مسئلے کو حل کرنے کے مرحلہ وار طریقہ کار کو کیا کہتے ہیں؟
(A) Algorithm (الگورتھم)   (B) Flowchart (فلو چارٹ)   (C) Trace Table (ٹریس ٹیبل)   (D) Compiler (کمپائلر)
3. Which operator is used to assign a value to a variable in C? | سی لینگویج میں ویری ایبل کو قیمت دینے کے لیے کون سا آپریٹر استعمال ہوتا ہے؟
(A) =   (B) ==   (C) !=   (D) &&
4. How many bytes are reserved for an int data type in C? | سی لینگویج میں int ڈیٹا ٹائپ کے لیے کتنے بائٹس مختص ہوتے ہیں؟
(A) 4 Bytes   (B) 1 Byte   (C) 8 Bytes   (D) 16 Bytes
5. Which function is used to display output on the screen in C? | سی لینگویج میں سکرین پر آؤٹ پٹ دکھانے کے لیے کون سا فنکشن استعمال ہوتا ہے؟
(A) printf()   (B) scanf()   (C) main()   (D) getch()

SECTION-II: SHORT QUESTIONS (Marks: 10)
1. Define an Algorithm and write its two advantages. | الگورتھم کی تعریف کریں اور اس کے دو فوائد لکھیں۔
2. Differentiate between verification and validation. | تصدیق (Verification) اور توثیق (Validation) میں فرق واضح کریں۔
3. What is meant by IDE in C programming? | سی پروگرامنگ میں IDE سے کیا مراد ہے؟
4. Define variable initialization with an example. | ویری ایبل انیشلائزیشن کی مثال کے ساتھ تعریف کریں۔
5. What is the purpose of format specifiers in C language? | سی لینگویج میں فارمیٹ سپیسیفائرز کا کیا مقصد ہے؟

SECTION-III: DETAILED QUESTIONS (Marks: 10)
1. Explain the standard symbols of a Flowchart in detail with examples. | فلو چارٹ کی معیاری علامات کی مثالوں کے ساتھ تفصیلی وضاحت کریں۔
2. Describe the structure of a C program and explain header files and main() function. | سی پروگرام کی ساخت بیان کریں نیز ہیڈر فائلز اور main() فنکشن کی وضاحت کریں۔`,

  Urdu: `سوال نمبر 1۔ درست جواب کے گرد نشان لگائیں (Marks: 5)
1. وہ جا رہا ہے - اس میں امدادی فعل کون سا ہے؟
(الف) وہ   (ب) جا   (ج) رہا ہے   (د) ہے
2. درج ذیل میں سے امدادی فعل کی مثال ہے:
(الف) کتاب   (ب) لڑکا   (ج) سوتا   (د) کھاتا ہے
3. امدادی فعل ہمیشہ آتا ہے:
(الف) ہمیشہ   (ب) جملے کے آخر میں   (ج) اصل فعل کے بعد   (د) اصل فعل سے پہلے
4. وہ اچانک ہنس پڑا - اس میں امدادی فعل ہے:
(الف) پڑا   (ب) وہ   (ج) ہنس   (د) اچانک
5. نعت میں توصیف کی جاتی ہے:
(الف) اولیاء کی   (ب) صحابہ کی   (ج) حضرت محمد ﷺ کی   (د) اللہ کی

حصہ دوم: مختصر سوالات (Marks: 10)
1. حمد اور نعت میں بنیادی فرق واضح کریں۔
2. امدادی فعل کی تعریف کریں اور دو مثالیں دیں۔
3. مرزا غالب کے طرزِ تحریر کی دو خصوصیات لکھیں۔
4. محاورہ اور روزمرہ میں کیا فرق ہے؟
5. مطلع اور مقطع کی تعریف مع مثال تحریر کریں۔

حصہ سوم: تفصیلی سوالات (Marks: 10)
1. سیرت النبی صلی اللہ علیہ وآلہ وسلم کے عنوان پر ایک جامع مضمون تحریر کریں۔
2. اپنے دوست کے نام خط لکھیں جس میں امتحان میں شاندار کامیابی پر مبارکباد دیں۔`,

  English: `SECTION-I: MULTIPLE CHOICE QUESTIONS (Marks: 5)
1. The rate of change of velocity of a body is called:
(A) Acceleration   (B) Speed   (C) Displacement   (D) Momentum
2. Which of the following is a vector quantity?
(A) Velocity   (B) Distance   (C) Time   (D) Mass
3. First equation of motion is represented by the formula:
(A) $v_f = v_i + at$   (B) $S = v_i t + \\frac{1}{2}at^2$   (C) $2aS = v_f^2 - v_i^2$   (D) $F = ma$
4. The area under a speed-time graph represents:
(A) Distance covered   (B) Acceleration   (C) Force   (D) Work done
5. Value of gravitational acceleration $g$ near the surface of Earth is:
(A) $9.8\\text{ ms}^{-2}$   (B) $98\\text{ ms}^{-2}$   (C) $1.6\\text{ ms}^{-2}$   (D) $0\\text{ ms}^{-2}$

SECTION-II: SHORT QUESTIONS (Marks: 10)
1. Differentiate between scalar and vector quantities with examples.
2. Define uniform velocity and uniform acceleration.
3. Why can a body moving with constant speed have variable velocity?
4. Sketch a speed-time graph for a body moving with uniform acceleration.
5. Derive the first equation of motion $v_f = v_i + at$.

SECTION-III: DETAILED QUESTIONS (Marks: 10)
1. Derive the second equation of motion $S = v_i t + \\frac{1}{2}at^2$ graphically.
2. Explain the motion of freely falling bodies and solve for height when initial velocity is zero.`,
};

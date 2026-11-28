export interface SmartSyllabusChapterExclusion {
  chapterNo: string;
  chapterName: string;
  deletedTopics: string[];
  pageNos?: string;
  deletedExercises?: string[];
  fullChapterDeleted?: boolean;
}

export interface PairingSchemeRow {
  section: string;
  title: string;
  marks: string;
  details: string[];
}

export interface SmartSyllabusSubject {
  slug: string;
  classLabel: string;
  subjectName: string;
  subjectNameUr: string;
  session: string;
  examYear: string;
  totalMarks: number;
  objectiveMarks: number;
  subjectiveMarks: number;
  duration: string;
  pdfStartPage: number;
  pdfPairingPage: number;
  pdfModelPaperPage: number;
  badgeColor: "emerald" | "indigo" | "blue" | "teal" | "amber" | "violet" | "rose";
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  officialNote: string;
  exclusions: SmartSyllabusChapterExclusion[];
  pairingScheme: PairingSchemeRow[];
  faqs: { q: string; a: string }[];
}

export const SMART_SYLLABUS_NOTIFICATION = {
  authority: "Punjab Education, Curriculum, Training and Assessment Authority (PECTAA)",
  address: "21-E-II, Gulberg-III, Lahore",
  notificationNo: "PECTAA/C&C Unit/2026/1238",
  dated: "06.11.2026",
  meetingRef: "13th Meeting of Academics Committee held on 05.11.2026",
  session: "2026-27",
  examTitle: "BISEs Annual Examination 2027 (Grade-9 & Grade-11)",
  pdfUrl: "/smart-syllabus/ALP-9-Notification-2026-27-PECTAA.pdf",
  pdfFilename: "PECTAA-Grade-9-Smart-Syllabus-ALP-2026-27.pdf",
  grade11NotificationNo: "PECTAA/C&C Unit/2026/1239",
  grade11PdfUrl: "/smart-syllabus/ALP-11-Notification-2026-27-PECTAA.pdf",
  grade11PdfFilename: "PECTAA-Grade-11-Smart-Syllabus-ALP-2026-27.pdf",
  boards: [
    "BISE Lahore",
    "BISE Gujranwala",
    "BISE Rawalpindi",
    "BISE Sargodha",
    "BISE Faisalabad",
    "BISE Sahiwal",
    "BISE Multan",
    "BISE Dera Ghazi Khan",
    "BISE Bahawalpur",
  ],
};

export function getNotificationForSubject(sub: SmartSyllabusSubject) {
  if (sub.classLabel === "Class 11th") {
    return {
      notificationNo: SMART_SYLLABUS_NOTIFICATION.grade11NotificationNo,
      pdfUrl: SMART_SYLLABUS_NOTIFICATION.grade11PdfUrl,
      pdfFilename: SMART_SYLLABUS_NOTIFICATION.grade11PdfFilename,
    };
  }
  return {
    notificationNo: SMART_SYLLABUS_NOTIFICATION.notificationNo,
    pdfUrl: SMART_SYLLABUS_NOTIFICATION.pdfUrl,
    pdfFilename: SMART_SYLLABUS_NOTIFICATION.pdfFilename,
  };
}

export const SMART_SYLLABUS_SUBJECTS: SmartSyllabusSubject[] = [
  {
    slug: "9th-class-physics-2026-27",
    classLabel: "Class 9th",
    subjectName: "Physics",
    subjectNameUr: "فزکس (جماعت نہم)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 60,
    objectiveMarks: 12,
    subjectiveMarks: 48,
    duration: "2 Hours (15 min Objective + 1:45 hrs Subjective)",
    pdfStartPage: 2,
    pdfPairingPage: 4,
    pdfModelPaperPage: 5,
    badgeColor: "blue",
    seoTitle:
      "9th Class Physics Smart Syllabus 2026-27 (ALP) – Deleted Topics, Pairing Scheme & Model Paper PDF",
    seoDescription:
      "Official PECTAA 9th Class Physics Smart Syllabus (ALP) 2026-27 for all 9 Punjab Boards. View chapter-wise deleted topics, excluded numericals, 2027 pairing scheme (60 marks), and model paper PDF.",
    keywords: [
      "9th class physics smart syllabus 2026-27",
      "physics 9th alp deleted topics 2026-27",
      "9th physics pairing scheme 2027 punjab board",
      "pectaa physics class 9 smart syllabus pdf",
      "bise lahore 9th physics model paper 2027",
    ],
    officialNote:
      "All types of questions for BISE Examination paper will be prepared from the entire content of the textbook other than those topics and questions which have been excluded / deleted in the Smart Syllabus (ALP) for Physics-9 (Session 2026-27).",
    exclusions: [
      {
        chapterNo: "1",
        chapterName: "Physical Quantities & Measurements",
        deletedTopics: [
          "1.6 Mass measuring instruments",
          "1.7 Time measuring instruments",
          "1.8 Errors in measurements",
          "1.10 Uncertainty in a measurement",
          "1.12 Precision and Accuracy",
        ],
        pageNos: "16, 17, 18–22",
        deletedExercises: [
          "MCQs: 1.3, 1.6, 1.8, 1.11",
          "Short Answer Questions: 1.5, 1.8, 1.9, 1.10, 1.11",
          "CRQs: 1.1, 1.2, 1.4, 1.8, 1.10",
          "Comprehensive Questions: 1.3, 1.4, 1.5",
          "Numerical Problems: 1.2, 1.5, 1.7, 1.9",
        ],
      },
      {
        chapterNo: "2",
        chapterName: "Kinematics",
        deletedTopics: [
          "2.3 Types of Motion",
          "2.8 Gradient of a distance time graph",
          "2.10 Gradient of a speed time graph",
        ],
        pageNos: "33, 41, 43",
        deletedExercises: [
          "MCQs: 2.5, 2.6, 2.8, 2.9, 2.10",
          "Short Answer Questions: 2.6, 2.7, 2.8",
          "CRQs: 2.1, 2.3, 2.4, 2.5",
          "Comprehensive Questions: 2.3, 2.5, 2.7",
          "Numerical Problems: 2.5, 2.8, 2.10",
        ],
      },
      {
        chapterNo: "3",
        chapterName: "Dynamics",
        deletedTopics: [
          "3.2 Fundamental forces",
          "3.3 Forces in a free body diagram",
          "3.5 Limitation of Newton's laws of motion",
          "3.7 Mechanical and electronic balances",
        ],
        pageNos: "55–57, 61, 64–65",
        deletedExercises: [
          "MCQs: 3.4, 3.7, 3.8",
          "Short Answer Questions: 3.7, 3.8, 3.10",
          "CRQs: 3.3 (Revised)",
          "Comprehensive Questions: 3.6",
          "Numerical Problems: 3.5, 3.6, 3.8, 3.9",
        ],
      },
      {
        chapterNo: "4",
        chapterName: "Turning Effects of Force",
        deletedTopics: [
          "4.7 Centre of gravity and centre of mass",
          "4.11 Improvement of stability",
          "4.12 Application of stability in real life",
          "Rotational motion versus translational motion",
        ],
        pageNos: "88–90, 95–97",
        deletedExercises: [
          "MCQs: 4.4, 4.5, 4.6, 4.8",
          "Short Answer Questions: 4.5, 4.6, 4.8, 4.9, 4.10",
          "CRQs: 4.3, 4.5",
          "Comprehensive Questions: 4.2, 4.4",
          "Numerical Problems: 4.2, 4.5, 4.6, 4.9, 4.10",
        ],
      },
      {
        chapterNo: "5",
        chapterName: "Work, Energy and Power",
        deletedTopics: [
          "5.4 Sources of energy",
          "5.6 The advantages and disadvantages of methods of energy production",
        ],
        pageNos: "113–118",
        deletedExercises: [
          "MCQs: 5.2, 5.4, 5.7",
          "Short Answer Questions: 5.3, 5.6, 5.10",
          "CRQs: 5.2, 5.5, 5.8, 5.9",
          "Comprehensive Questions: 5.3, 5.5",
          "Numerical Problems: 5.2, 5.5, 5.7, 5.8, 5.9, 5.12, 5.13",
        ],
      },
      {
        chapterNo: "6",
        chapterName: "Mechanical Properties of Matter",
        deletedTopics: [
          "Applications of Hooke's law",
          "6.7 Measurement of atmospheric pressure",
          "6.8 Measurement of pressure by manometer",
          "Activities 6.1 and 6.6",
        ],
        pageNos: "129–130, 137–138, 142",
        deletedExercises: [
          "MCQs: 6.2, 6.4, 6.5",
          "Short Answer Questions: 6.2, 6.6, 6.9",
          "CRQs: 6.1, 6.3, 6.4, 6.6, 6.7, 6.8, 6.9, 6.10 (Revised)",
          "Comprehensive Questions: 6.1 (Applications of Hooke's Law excluded), 6.2, 6.5 (Revised)",
          "Numerical Problems: 6.3, 6.8, 6.10, 6.11, 6.12",
        ],
      },
      {
        chapterNo: "7",
        chapterName: "Thermal Properties of Matter",
        deletedTopics: [
          "7.1 Kinetic molecular theory of matter",
          "7.4 Sensitivity, range and linearity of thermometers",
          "7.5 Structure of a liquid in glass thermometer",
        ],
        pageNos: "149–150, 155–156",
        deletedExercises: [
          "MCQs: 7.1, 7.2, 7.7, 7.10, 7.11",
          "Short Answer Questions: 7.1, 7.2, 7.3, 7.6, 7.9, 7.10, 7.11, 7.14, 7.15",
          "CRQs: 7.1, 7.4, 7.5, 7.7, 7.8, 7.10, 7.11, 7.12 (Revised)",
          "Comprehensive Questions: 7.1, 7.4, 7.5",
          "Numerical Problems: 7.5, 7.6",
        ],
      },
      {
        chapterNo: "8",
        chapterName: "Magnetism",
        deletedTopics: [
          "Applications of permanent magnets, Magnetic relay, Telephone receiver",
          "8.8 Domain theory of magnetism & Alignment of domains",
          "8.10 Application of Magnets in recording technology",
          "8.11 Soft iron as magnetic shield",
        ],
        pageNos: "168, 170–177",
        deletedExercises: [
          "MCQs: 8.3, 8.4, 8.6, 8.7, 8.8 (Revised)",
          "Short Answer Questions: 8.5, 8.6, 8.7",
          "CRQs: 8.3, 8.5",
          "Comprehensive Questions: 8.5, 8.6",
        ],
      },
      {
        chapterNo: "9",
        chapterName: "Nature of Science",
        deletedTopics: [
          "9.4 Interdisciplinary research",
          "9.6 Scientific base of technology and engineering",
        ],
        pageNos: "186–187, 190–191",
        deletedExercises: [
          "MCQs: 9.4, 9.5, 9.7, 9.11",
          "Short Answer Questions: 9.3, 9.7, 9.8",
          "CRQs: 9.5, 9.6, 9.8, 9.9, 9.10",
          "Comprehensive Questions: 9.2, 9.4",
        ],
      },
    ],
    pairingScheme: [
      {
        section: "Part-I: Objective",
        title: "Q-1: Multiple Choice Questions (12 MCQs)",
        marks: "1 × 12 = 12 Marks",
        details: [
          "2 MCQs each from Chapters 3, 4, and 6",
          "1 MCQ each from Chapters 1, 2, 5, 7, 8, and 9",
        ],
      },
      {
        section: "Part-II: Subjective",
        title: "Q-2: Short Answers (Attempt 5 out of 8)",
        marks: "2 × 5 = 10 Marks",
        details: [
          "3 short questions each from Chapters 1 and 3",
          "2 short questions from Chapter 2",
        ],
      },
      {
        section: "Part-II: Subjective",
        title: "Q-3: Short Answers (Attempt 5 out of 8)",
        marks: "2 × 5 = 10 Marks",
        details: [
          "3 short questions each from Chapters 4 and 5",
          "2 short questions from Chapter 6",
        ],
      },
      {
        section: "Part-II: Subjective",
        title: "Q-4: Short Answers (Attempt 5 out of 8)",
        marks: "2 × 5 = 10 Marks",
        details: [
          "3 short questions each from Chapters 7 and 8",
          "2 short questions from Chapter 9",
        ],
      },
      {
        section: "Part-III: Detailed",
        title: "Q-5, Q-6, Q-7: Long Questions (Attempt 2 out of 3)",
        marks: "2 × 9 = 18 Marks",
        details: [
          "Q-5: Chapters 1, 2, and 3 | Q-6: Chapters 4, 5, and 6 | Q-7: Chapters 7, 8, and 9",
          "Each long question has Part (a) = 4 marks & Part (b) = 5 marks from different chapters.",
        ],
      },
    ],
    faqs: [
      {
        q: "How many total marks is the 9th Class Physics paper in Annual Exam 2027?",
        a: "According to the official PECTAA Smart Syllabus notification, the 9th Class Physics paper carries 60 marks (12 marks Objective MCQs + 48 marks Subjective) with a total duration of 2 hours.",
      },
      {
        q: "Will deleted topics from Physics-9 Smart Syllabus 2026-27 appear in BISE exams?",
        a: "No. PECTAA has officially directed all 9 Punjab Boards that no objective, short, conceptual, or numerical questions will be taken from the excluded/deleted topics listed in Annex-A.",
      },
    ],
  },
  {
    slug: "9th-class-chemistry-2026-27",
    classLabel: "Class 9th",
    subjectName: "Chemistry",
    subjectNameUr: "کیمسٹری (جماعت نہم)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 60,
    objectiveMarks: 12,
    subjectiveMarks: 48,
    duration: "2 Hours (15 min Objective + 1:45 hrs Subjective)",
    pdfStartPage: 10,
    pdfPairingPage: 12,
    pdfModelPaperPage: 13,
    badgeColor: "emerald",
    seoTitle:
      "9th Class Chemistry Smart Syllabus 2026-27 (ALP) – Deleted Chapters 12 & 13, Pairing Scheme & PDF",
    seoDescription:
      "Official PECTAA 9th Class Chemistry Smart Syllabus (ALP) 2026-27 for Punjab Boards. Chapters 12 & 13 fully deleted. Check chapter-wise excluded topics, 2027 pairing scheme, and model paper PDF.",
    keywords: [
      "9th class chemistry smart syllabus 2026-27",
      "chemistry 9th alp deleted chapters 12 13",
      "9th chemistry pairing scheme 2027 punjab board",
      "pectaa chemistry class 9 smart syllabus pdf",
    ],
    officialNote:
      "All types of questions for BISE Examination paper will be prepared from the entire content of the textbook other than those topics and questions which have been excluded / deleted in the Smart Syllabus (ALP) for Chemistry-9 (Session 2026-27).",
    exclusions: [
      {
        chapterNo: "1",
        chapterName: "States of Matter and Phase of Change",
        deletedTopics: [
          "1.2 States of Matter (P 4–6)",
          "1.4 Allotropic Forms of Substances (P 8)",
          "1.8 Effect of Temperature on the Solubility of Solutes (P 11–13)",
        ],
        deletedExercises: [
          "MCQs: i, iv, vii, ix, x | SAQs: iii, v, iv, vii",
          "CRQs: i, ii, iv, v, vi, vii, viii | DQs: ii, iii, iv, v | IQs: ii",
        ],
      },
      {
        chapterNo: "2",
        chapterName: "Atomic Structure",
        deletedTopics: [
          "2.3 Isotopes and their Masses (Radioactive Isotopes, Applications, Ionization by Radioactive Sources) (P 24–26)",
        ],
        deletedExercises: [
          "MCQs: iii, iv, vii, x | SAQs: iv, v | CRQs: iv, v | DQs: i, ii, iii, iv | IQs: i",
        ],
      },
      {
        chapterNo: "3",
        chapterName: "Chemical Bonding",
        deletedTopics: [
          "3.6 Compare the Properties of Ionic and Covalent Compounds (P 44)",
          "3.8 Nature of Bonding and Properties (P 46–48)",
        ],
        deletedExercises: [
          "MCQs: v, ix | SAQs: ii, iv | CRQs: v, vi | DQs: ii, iv, v | IQs: i, ii",
        ],
      },
      {
        chapterNo: "4",
        chapterName: "Stoichiometry",
        deletedTopics: ["Exercise questions reduced (core text retained)"],
        deletedExercises: [
          "MCQs: viii, ix, x | SAQs: ii | CRQs: iv, v | DQs: iii | IQs: i, ii",
        ],
      },
      {
        chapterNo: "5",
        chapterName: "Energetics",
        deletedTopics: [
          "Partial part of 5.3 Exothermic and Endothermic Reactions (from Last para at page 71–74)",
        ],
        deletedExercises: [
          "MCQs: vi, vii, ix, x | SAQs: iv | CRQs: i, iii | DQs: i, iv | IQs: ii",
        ],
      },
      {
        chapterNo: "6",
        chapterName: "Equilibria",
        deletedTopics: [
          "6.3 Changing the Physical Conditions of a Chemical Reaction (P 86–89)",
        ],
        deletedExercises: [
          "MCQs: iii, iv, vii, x | SAQs: ii, v | CRQs: iv, v | DQs: iii, v | IQs: i, ii",
        ],
      },
      {
        chapterNo: "7",
        chapterName: "Acid Base Chemistry",
        deletedTopics: ["7.5 Acid Rain and its Effects (P 102)"],
        deletedExercises: [
          "MCQs: vii, x | SAQs: v | CRQs: ii | DQs: iv, v | IQs: i",
        ],
      },
      {
        chapterNo: "8",
        chapterName: "Periodic Table and Periodicity",
        deletedTopics: ["8.5 Metallic Character and Reactivity (P 114–115)"],
        deletedExercises: [
          "MCQs: viii, ix | SAQs: ix, x | CRQs: v | DQs: iv, vi | IQs: ii",
        ],
      },
      {
        chapterNo: "9",
        chapterName: "Group Properties and Elements",
        deletedTopics: [
          "9.5 Physical Properties of Metals and Non-Metals (P 124–125)",
        ],
        deletedExercises: [
          "MCQs: viii, ix | SAQs: v | CRQs: iii, vi, vii | DQs: iii, vi | IQs: iii",
        ],
      },
      {
        chapterNo: "10",
        chapterName: "Environmental Chemistry",
        deletedTopics: [
          "10.4 Global warming (Greenhouse Effect) (P 136–139)",
          "10.5 Strategies to Reduce Environmental Issues (P 139–141)",
        ],
        deletedExercises: [
          "MCQs: i, iv, viii, ix | SAQs: ii, iii, vi, vii | CRQs: iii, iv, v | DQs: ii, iii, iv, v | IQs: i, ii, iii",
        ],
      },
      {
        chapterNo: "11",
        chapterName: "Hydrocarbons",
        deletedTopics: ["11.4 Important reactions (P 151–153)"],
        deletedExercises: [
          "MCQs: iii, vi, ix, x | SAQs: iii, viii, ix | CRQs: iv, v, vi | DQs: iii, v | IQs: i",
        ],
      },
      {
        chapterNo: "12",
        chapterName: "Empirical Data Collection and Analysis",
        deletedTopics: ["Full chapter is deleted"],
        fullChapterDeleted: true,
      },
      {
        chapterNo: "13",
        chapterName: "Laboratory and Practical Skills",
        deletedTopics: ["Full chapter is deleted"],
        fullChapterDeleted: true,
      },
    ],
    pairingScheme: [
      {
        section: "Part-I: Objective",
        title: "Q-1: Multiple Choice Questions (12 MCQs)",
        marks: "1 × 12 = 12 Marks",
        details: [
          "1 MCQ each from Chapters 1 through 10",
          "2 MCQs from Chapter 11 (Chapters 12 & 13 excluded)",
        ],
      },
      {
        section: "Part-II: Subjective",
        title: "Q-2: Short Answers (Attempt 5 out of 8)",
        marks: "2 × 5 = 10 Marks",
        details: ["Ch 1 (1), Ch 2 (2), Ch 3 (2), Ch 4 (3)"],
      },
      {
        section: "Part-II: Subjective",
        title: "Q-3: Short Answers (Attempt 5 out of 8)",
        marks: "2 × 5 = 10 Marks",
        details: ["Ch 5 (3), Ch 6 (2), Ch 7 (1), Ch 8 (2)"],
      },
      {
        section: "Part-II: Subjective",
        title: "Q-4: Short Answers (Attempt 5 out of 8)",
        marks: "2 × 5 = 10 Marks",
        details: ["Ch 9 (3), Ch 10 (2), Ch 11 (3)"],
      },
      {
        section: "Part-III: Detailed",
        title: "Q-5, Q-6, Q-7: Long Questions (Attempt 2 out of 3)",
        marks: "2 × 9 = 18 Marks",
        details: [
          "Q-5: (a) Ch 1 (5 marks) + (b) Ch 2 (4 marks)",
          "Q-6: (a) Ch 3 (5 marks) + (b) Ch 7 (4 marks)",
          "Q-7: (a) Ch 8 (5 marks) + (b) Ch 10 (4 marks)",
        ],
      },
    ],
    faqs: [
      {
        q: "Which chapters are completely deleted in 9th Class Chemistry Smart Syllabus 2026-27?",
        a: "Chapter 12 (Empirical Data Collection and Analysis) and Chapter 13 (Laboratory and Practical Skills) are completely deleted under the PECTAA 2026-27 Smart Syllabus.",
      },
    ],
  },
  {
    slug: "9th-class-mathematics-2026-27",
    classLabel: "Class 9th",
    subjectName: "Mathematics",
    subjectNameUr: "ریاضی (جماعت نہم)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 75,
    objectiveMarks: 15,
    subjectiveMarks: 60,
    duration: "2:30 Hours (20 min Objective + 2:10 hrs Subjective)",
    pdfStartPage: 18,
    pdfPairingPage: 21,
    pdfModelPaperPage: 23,
    badgeColor: "indigo",
    seoTitle:
      "9th Class Mathematics Smart Syllabus 2026-27 (ALP) – Skipped Exercises, Unit 8 Excluded & Pairing Scheme",
    seoDescription:
      "Official PECTAA 9th Class Math Smart / Reduced Syllabus 2026-27 for all Punjab Boards. Unit 8 (Logic) completely excluded. View skipped exercises, 75-mark pairing scheme, and model paper PDF.",
    keywords: [
      "9th class math smart syllabus 2026-27",
      "mathematics grade 9 reduced syllabus 2026-27 punjab board",
      "9th math pairing scheme 2027",
      "9th math deleted exercises 2026-27",
    ],
    officialNote:
      "To facilitate students, the content of Mathematics-9 has been rationalized and reduced from the compulsory textbook. It clearly specifies the exercises, examples, and questions excluded for the Annual Examination 2027.",
    exclusions: [
      {
        chapterNo: "1",
        chapterName: "Real Numbers",
        deletedTopics: [
          "1.1 Introduction to Real Numbers (P 1–3)",
          "1.3 Applications of Real Numbers in Daily Life (P 14–15)",
          "1.3.1 Temperature Conversion (Ex #10, P 15–16) & 1.3.2 Profit and Loss (Ex #11–14, P 16–18)",
        ],
        deletedExercises: [
          "Exercise # 1.3 (Complete, P 18–19)",
          "Review Exercise 1: Q # 3, 8 to 10 (P 20, Revised)",
        ],
      },
      {
        chapterNo: "2",
        chapterName: "Logarithms",
        deletedTopics: ["2.4 Laws of Logarithm, Examples # 12 to 15 (P 30–34)"],
        deletedExercises: [
          "Exercise # 2.4 (Complete, P 34–35)",
          "Review Exercise 2: Q # 1 (iv, ix, x), Q # 6 (ii, iii), Q # 7 to 10 (P 35–36, Revised)",
        ],
      },
      {
        chapterNo: "3",
        chapterName: "Sets and Functions",
        deletedTopics: [
          "Introduction (P 37) & 3.1 Mathematics as Study of Patterns (P 37–39)",
          "Example # 5 (P 51) & 3.3 Binary Relations, Functions, Notation, Linear & Quadratic Functions (P 55–60)",
        ],
        deletedExercises: [
          "Exercise # 3.2: Q # 9, Q # 11 to 13 (P 54–55)",
          "Exercise # 3.3 (Complete, P 61)",
          "Review Exercise 3: Q # 1 (vii to x), Q # 10 to 16 (P 62–64)",
        ],
      },
      {
        chapterNo: "4",
        chapterName: "Factorization and Algebraic Manipulation",
        deletedTopics: [
          "4.4 Square Root of an Algebraic Expression (Ex #26–27, P 77–78)",
          "4.4.1 Real World Problems of Factorization (Ex #28–30, P 78–79)",
        ],
        deletedExercises: [
          "Exercise # 4.4 (Complete, P 79–80)",
          "Review Exercise 4: Q # 1 (vi), Q # 4 & 5 (P 81)",
        ],
      },
      {
        chapterNo: "5",
        chapterName: "Linear Equations and Inequalities",
        deletedTopics: [
          "5.3 Feasible Solution (Ex #6, P 91–92)",
          "5.3.2 Maximum and Minimum Values in Feasible Solution (Ex #7, P 93–94)",
        ],
        deletedExercises: [
          "Exercise # 5.2 (Complete, P 94–95)",
          "Review Exercise 5: Q # 1 (vii, ix & x), Q # 3 to 5 (P 95–96, Revised)",
        ],
      },
      {
        chapterNo: "6",
        chapterName: "Trigonometry",
        deletedTopics: [
          "Example 12 (P 109)",
          "6.6 Angle of Elevation and Angle of Depression (Ex #19–20, P 118–119)",
        ],
        deletedExercises: [
          "Ex 6.3: Q # 10–12 | Ex 6.4: Q # 2 (vii & viii), Q # 3 (iii) | Ex 6.5: Q # 5, 6 & 9",
          "Exercise # 6.6 (Complete, P 120)",
          "Review Exercise 6: Q # 1(iii), Q # 3 (iii to vi), Q # 5 & 6 (P 121–122, Revised)",
        ],
      },
      {
        chapterNo: "7",
        chapterName: "Coordinate Geometry",
        deletedTopics: [
          "7.3 Applications of Coordinate Geometry in Real Life Situations (Ex #14–20, P 141–144)",
        ],
        deletedExercises: [
          "Ex 7.1: Q # 6, 9 & 10 | Ex 7.2: Q # 2 (iii, iv), Q # 12 & 13",
          "Exercise # 7.3 (Complete, P 144–145) | Review Exercise 7: Q # 4 to 10 (P 146)",
        ],
      },
      {
        chapterNo: "8",
        chapterName: "Logic",
        deletedTopics: ["Complete chapter is excluded."],
        fullChapterDeleted: true,
      },
      {
        chapterNo: "9",
        chapterName: "Similar Figures",
        deletedTopics: [
          "9.4 Geometrical Properties of Polygon, Regular Polygon, Triangle, Parallelogram & Applications (Ex #13–18, P 177–181)",
        ],
        deletedExercises: [
          "Ex 9.1: Q # 8 & 9 | Ex 9.2: Q # 5 & 8 | Exercise # 9.4 (Complete, P 182)",
          "Review Exercise 9: Q # 1 (iv, vi to x), Q # 2, 4, 7 to 9 (P 183–184, Revised)",
        ],
      },
      {
        chapterNo: "10",
        chapterName: "Graphs of Functions",
        deletedTopics: [
          "10.2 Exponential Growth/Decay, 10.2.1 Gradients of Curves, 10.2.2 Applications in Real Life (Ex #12–15, P 193–196)",
        ],
        deletedExercises: [
          "Exercise # 10.2 (Complete, P 197) | Review Exercise 10: Q # 3, 5 to 7 (P 199)",
        ],
      },
      {
        chapterNo: "11",
        chapterName: "Loci and Construction",
        deletedTopics: [
          "11.5.2 Intersection of Loci (Ex #10–12, P 209–211)",
          "11.6 Real Life Application of Loci (P 211)",
        ],
        deletedExercises: [
          "Exercise # 11.2 (Complete, P 212–213) | Review Exercise 11: Q # 1(x), Q # 2 to 8 (P 214, Revised)",
        ],
      },
      {
        chapterNo: "12",
        chapterName: "Information Handling",
        deletedTopics: ["12.2.4 Weighted Mean (Ex #19–20, P 234–235)"],
        deletedExercises: [
          "Ex 12.1: Q # 8 | Ex 12.2: Q # 11(ii), Q # 13 to 20 (Revised) | Review Ex 12: Q # 7 & 12",
        ],
      },
      {
        chapterNo: "13",
        chapterName: "Probability",
        deletedTopics: [
          "13.6 Expected Frequency (Ex #11, P 255)",
          "13.7 Real Life Application on Expected Frequency (Ex #12–13, P 255–256)",
        ],
        deletedExercises: [
          "Exercise # 13.2: Q # 5 to 8 (P 257) | Review Exercise 13: Q # 1(v), Q # 2(ii), Q # 3 to 7 (Revised)",
        ],
      },
    ],
    pairingScheme: [
      {
        section: "Objective Type",
        title: "Q-1: Multiple Choice Questions (15 MCQs)",
        marks: "1 × 15 = 15 Marks",
        details: [
          "1 MCQ each from Chapters 1, 2, 5, 7, 9, 10, 11, 12, and 13",
          "2 MCQs each from Chapters 3, 4, and 6 (Unit 8 Logic excluded)",
        ],
      },
      {
        section: "Subjective (Part-I)",
        title: "Q-2, Q-3, Q-4: Short Questions (Attempt 6 out of 9 each)",
        marks: "3 × 12 = 36 Marks",
        details: [
          "Q-2: Ch 1 (2), Ch 2 (2), Ch 3 (2), Ch 4 (2), Ch 5 (1)",
          "Q-3: Ch 6 (3), Ch 7 (3), Ch 9 (3)",
          "Q-4: Ch 10 (2), Ch 11 (2), Ch 12 (3), Ch 13 (2)",
        ],
      },
      {
        section: "Subjective (Part-II)",
        title: "Q-5, Q-6, Q-7: Long Questions (Attempt 2 out of 3)",
        marks: "2 × 8 = 16 Marks",
        details: [
          "Q-5: (a) Ch 1 + (b) Ch 2 | Q-6: (a) Ch 3 + (b) Ch 4 | Q-7: (a) Ch 5 + (b) Ch 6",
        ],
      },
      {
        section: "Subjective (Part-III)",
        title: "Q-8 & Q-9: Long Questions (Attempt 1 out of 2)",
        marks: "1 × 8 = 8 Marks",
        details: [
          "Q-8: (a) Ch 7 or Ch 10 + (b) Ch 9",
          "Q-9: (a) Ch 12 + (b) Ch 11 or Ch 13",
        ],
      },
    ],
    faqs: [
      {
        q: "Is Unit 8 (Logic) included in 9th Class Math Exam 2027?",
        a: "No. Unit 8 (Logic) is completely excluded in the PECTAA 9th Class Mathematics Smart Syllabus 2026-27.",
      },
    ],
  },
  {
    slug: "9th-class-biology-2026-27",
    classLabel: "Class 9th",
    subjectName: "Biology",
    subjectNameUr: "بیالوجی (جماعت نہم)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 60,
    objectiveMarks: 12,
    subjectiveMarks: 48,
    duration: "2 Hours (15 min Objective + 1:45 hrs Subjective)",
    pdfStartPage: 29,
    pdfPairingPage: 32,
    pdfModelPaperPage: 33,
    badgeColor: "teal",
    seoTitle:
      "9th Class Biology Smart Syllabus 2026-27 (ALP) – Deleted Topics, Chapter 11 Excluded & Pairing Scheme",
    seoDescription:
      "Official PECTAA 9th Class Biology Smart Syllabus (ALP) 2026-27 for all 9 Punjab Boards. Chapter 11 (Biostatistics) & Glossary completely deleted. View pairing scheme & model paper PDF.",
    keywords: [
      "9th class biology smart syllabus 2026-27",
      "biology 9th alp deleted topics 2026-27",
      "9th biology pairing scheme 2027 punjab board",
      "pectaa biology class 9 smart syllabus pdf",
    ],
    officialNote:
      "All types of questions for BISE Examination paper will be prepared from the entire content of the textbook other than those topics and questions which have been excluded / deleted in the Smart Syllabus (ALP) for Biology-9 (Session 2026-27).",
    exclusions: [
      {
        chapterNo: "1",
        chapterName: "The Science of Biology",
        deletedTopics: [
          "1.2 Relation of Biology with other sciences (P 8–10)",
          "1.3 Careers in Biology (P 10–12)",
          "1.5 Science as a collaborative field (P 13–14)",
          "1.8 Malaria – An example of Biological Method (P 17–20)",
          "Key Points & Inquisitive questions all",
        ],
        deletedExercises: [
          "MCQ No. 9 & 10 | Short Answers No. 3 & 5 | Long Questions No. 1–3 & 6–7",
        ],
      },
      {
        chapterNo: "2",
        chapterName: "Biodiversity",
        deletedTopics: [
          "Advantages of classification (P 27), History of classification (P 29), Tables (P 28, 31, 35), Box (P 36), Key Points & Inquisitive questions all",
        ],
        deletedExercises: [
          "MCQ No. 8–10 | Short Answers No. 1, 2 & 4 | Long Questions No. 1 & 2",
        ],
      },
      {
        chapterNo: "3",
        chapterName: "The Cell",
        deletedTopics: [
          "Side box & Tables (P 52–53)",
          "3.3 Structural Advantages of Plant and Animal Cells (P 53–54)",
          "Division of Labour within and across cells (P 56–57), Key Points & Inquisitive questions all",
        ],
        deletedExercises: [
          "MCQ No. 4, 11 & 14 | Short Answers No. 4, 10 & 14 | Long Questions No. 8 & 9",
        ],
      },
      {
        chapterNo: "4",
        chapterName: "Cell Cycle",
        deletedTopics: [
          "Box (P 65), 4.4 Comparison between Meiosis and Mitosis (P 73–75), Key Points & Inquisitive questions all",
        ],
        deletedExercises: [
          "MCQ No. 3 & 8 | Short Answers No. 8 & 10 | Long Question No. 2",
        ],
      },
      {
        chapterNo: "5",
        chapterName: "Tissues, Organs and Organ System",
        deletedTopics: [
          "Emergent Properties (P 81–82), Role of Organ System in Homeostasis (P 89), Key Points & Inquisitive questions all",
        ],
        deletedExercises: [
          "MCQ No. 1, 3 & 7 | Short Answers No. 5 & 7 | Long Questions No. 6, 9 & 10",
        ],
      },
      {
        chapterNo: "6",
        chapterName: "Biomolecules",
        deletedTopics: ["Key Points & Inquisitive questions all"],
        deletedExercises: [
          "MCQ No. 1 & 8 | Short Answers No. 1 & 4 | Long Question No. 6",
        ],
      },
      {
        chapterNo: "7",
        chapterName: "Enzymes",
        deletedTopics: ["Key Points & Inquisitive questions all"],
        deletedExercises: [
          "MCQ No. 1 & 4 | Short Answers No. 2 & 5 | Long Question No. 4",
        ],
      },
      {
        chapterNo: "8",
        chapterName: "Bioenergetics",
        deletedTopics: [
          "Use of Respiratory energy in Body (P 128), Tables (P 128–129), Figure 8.8 (P 129), Key Points & Inquisitive questions all",
        ],
        deletedExercises: [
          "MCQ No. 3 & 9 | Short Answers No. 3, 7, 8, 9 & 13 | Long Questions No. 3 & 6",
        ],
      },
      {
        chapterNo: "9",
        chapterName: "Plant Physiology",
        deletedTopics: [
          "Roles of Nitrogen and Magnesium (P 135), Key Points & Inquisitive questions all",
        ],
        deletedExercises: [
          "MCQ No. 4 & 7 | Short Answers No. 1 & 3 | Long Questions No. 3 & 8",
        ],
      },
      {
        chapterNo: "10",
        chapterName: "Reproduction in Plants",
        deletedTopics: ["Key Points & Inquisitive questions all"],
        deletedExercises: ["MCQ No. 4 & 10 | Short Answers No. 3 & 10"],
      },
      {
        chapterNo: "11",
        chapterName: "Biostatistics & Glossary",
        deletedTopics: [
          "Chapter 11 (Biostatistics, P 167–175): Entire chapter is deleted.",
          "Glossary (P 176–180): Completely deleted.",
        ],
        fullChapterDeleted: true,
      },
    ],
    pairingScheme: [
      {
        section: "Objective Type",
        title: "Q-1: Multiple Choice Questions (12 MCQs)",
        marks: "1 × 12 = 12 Marks",
        details: [
          "1 MCQ each from Chapters 1 through 8",
          "2 MCQs each from Chapters 9 and 10",
        ],
      },
      {
        section: "Subjective (Short)",
        title: "Q-2, Q-3, Q-4: Short Questions (Attempt 5 out of 8 each)",
        marks: "3 × 10 = 30 Marks",
        details: [
          "Q-2: Ch 1 (4), Ch 2 (2), Ch 3 (2)",
          "Q-3: Ch 4 (2), Ch 5 (2), Ch 6 (2), Ch 10 (2)",
          "Q-4: Ch 7 (2), Ch 8 (3), Ch 9 (3)",
        ],
      },
      {
        section: "Subjective (Long)",
        title: "Q-5, Q-6, Q-7: Long Questions (Attempt 2 out of 3)",
        marks: "2 × 9 = 18 Marks",
        details: [
          "Q-5: (a) Ch 2 (5 marks) + (b) Ch 3 (4 marks)",
          "Q-6: (a) Ch 6 (5 marks) + (b) Ch 7 (4 marks)",
          "Q-7: (a) Ch 9 (5 marks) + (b) Ch 10 (4 marks)",
        ],
      },
    ],
    faqs: [
      {
        q: "Is Chapter 11 (Biostatistics) deleted in 9th Biology Smart Syllabus 2026-27?",
        a: "Yes. Both Chapter 11 (Biostatistics) and the complete Glossary are deleted in the official PECTAA 2026-27 Biology-9 Smart Syllabus.",
      },
    ],
  },
  {
    slug: "9th-class-english-2026-27",
    classLabel: "Class 9th",
    subjectName: "English (Compulsory)",
    subjectNameUr: "انگلش لازمی (جماعت نہم)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 75,
    objectiveMarks: 19,
    subjectiveMarks: 56,
    duration: "2:30 Hours (20 min Objective + 2:10 hrs Subjective)",
    pdfStartPage: 47,
    pdfPairingPage: 48,
    pdfModelPaperPage: 50,
    badgeColor: "violet",
    seoTitle:
      "9th Class English Smart Syllabus 2026-27 (ALP) – Excluded Units 5, 8 & 10, Pairing Scheme & Model Paper",
    seoDescription:
      "Official PECTAA 9th Class English Smart Syllabus (ALP) 2026-27 for Punjab Boards. Units 5, 8, and 10 excluded. View 75-mark paper pattern, pairing scheme, and model paper PDF.",
    keywords: [
      "9th class english smart syllabus 2026-27",
      "english 9th excluded units 5 8 10",
      "9th english pairing scheme 2027 punjab board",
      "pectaa english grade 9 model paper 2027",
    ],
    officialNote:
      "Three units out of eleven are excluded from the compulsory textbook of English-9 so students may focus thoroughly on the remaining eight units. No objective or subjective questions will be asked from Units 5, 8, or 10.",
    exclusions: [
      {
        chapterNo: "Unit 5",
        chapterName: "Women Empowerment through Entrepreneurship",
        deletedTopics: ["Complete Unit 5 excluded from Annual Exam 2027"],
        pageNos: "58 to 71",
        fullChapterDeleted: true,
      },
      {
        chapterNo: "Unit 8",
        chapterName: "The Impact of Globalisation on Culture and Economy",
        deletedTopics: ["Complete Unit 8 excluded from Annual Exam 2027"],
        pageNos: "93 to 105",
        fullChapterDeleted: true,
      },
      {
        chapterNo: "Unit 10",
        chapterName:
          "The Silent Predator and the Majestic Prey – Snow Leopard and Markhor",
        deletedTopics: ["Complete Unit 10 excluded from Annual Exam 2027"],
        pageNos: "120 to 131",
        fullChapterDeleted: true,
      },
    ],
    pairingScheme: [
      {
        section: "Objective Type",
        title: "Q-1: 19 Multiple Choice Questions",
        marks: "1 × 19 = 19 Marks",
        details: [
          "(a) Correct form of verb: 5 marks | (b) Correct spellings: 4 marks",
          "(c) Correct meanings: 5 marks | (d) Grammar: 5 marks (excluding Units 5, 8, 10)",
        ],
      },
      {
        section: "Subjective (Section-I)",
        title: "Q-2: Short Answers (Part A: 3/5, Part B Play: 1/2)",
        marks: "6 + 4 = 10 Marks",
        details: [
          "Part A: Units 1, 2, 3, 4, 6 + Review-I (3 Qs) & Units 7, 9 + Review-II (2 Qs)",
          "Part B: Unit 11 The Dear Departed (Play) + Review-II Play's portion",
        ],
      },
      {
        section: "Subjective (Section-II)",
        title: "Q-3 to Q-9: Translation, Summary, Sentences, Letter/Story, Comprehension & Voice",
        marks: "46 Marks",
        details: [
          "Q-3 Translation (8) | Q-4 Poem Summary / Stanza (5) | Q-5 Sentences (5)",
          "Q-6 Letter/Story/Dialogue (8) | Q-7 Comprehension (10) | Q-8 Urdu-to-English (5) | Q-9 Voice (5)",
        ],
      },
    ],
    faqs: [
      {
        q: "Which units are excluded in 9th Class English Smart Syllabus 2026-27?",
        a: "Unit 5 (Women Empowerment through Entrepreneurship), Unit 8 (The Impact of Globalisation on Culture and Economy), and Unit 10 (Snow Leopard and Markhor) are completely excluded.",
      },
    ],
  },
  {
    slug: "9th-class-urdu-2026-27",
    classLabel: "Class 9th",
    subjectName: "Urdu (Compulsory)",
    subjectNameUr: "اُردو لازمی (جماعت نہم)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 75,
    objectiveMarks: 15,
    subjectiveMarks: 60,
    duration: "2:30 Hours (20 min Objective + 2:10 hrs Subjective)",
    pdfStartPage: 38,
    pdfPairingPage: 39,
    pdfModelPaperPage: 43,
    badgeColor: "amber",
    seoTitle:
      "9th Class Urdu Smart Syllabus 2026-27 (ALP) – Deleted Lessons, Pairing Scheme & Model Paper PDF",
    seoDescription:
      "Official PECTAA 9th Class Urdu Compulsory Smart Syllabus (ALP) 2026-27 for Punjab Boards. 4 lessons deleted (15 remaining). View full 75-mark pairing scheme and model paper PDF.",
    keywords: [
      "9th class urdu smart syllabus 2026-27",
      "urdu 9th alp deleted chapters 2026-27",
      "9th urdu pairing scheme 2027 punjab board",
      "pectaa urdu class 9 model paper 2027",
    ],
    officialNote:
      "Out of 19 lessons in the Grade-9 Urdu textbook, 4 lessons have been deleted under the Accelerated Learning Program (ALP 2026-27) so students can focus thoroughly on the remaining 15 lessons. No questions will be asked from author/poet biographies.",
    exclusions: [
      {
        chapterNo: "حصہ نثر 1",
        chapterName: "ابتدائی حساب (از ابنِ انشاء)",
        deletedTopics: ["Complete prose lesson deleted (Pages 69–76)"],
        pageNos: "69 to 76",
        fullChapterDeleted: true,
      },
      {
        chapterNo: "حصہ نثر 2",
        chapterName: "بھیڑیا (از فاروق سرور)",
        deletedTopics: ["Complete prose lesson deleted (Pages 86–93)"],
        pageNos: "86 to 93",
        fullChapterDeleted: true,
      },
      {
        chapterNo: "حصہ نظم 3",
        chapterName: "کرکٹ اور مشاعرہ (از دلاور فگار)",
        deletedTopics: ["Complete poem deleted (Pages 111–117)"],
        pageNos: "111 to 117",
        fullChapterDeleted: true,
      },
      {
        chapterNo: "حصہ غزل 4",
        chapterName: "سُن تو سہی جہاں میں ہے تیرا فسانہ کیا (از خواجہ حیدر علی آتش)",
        deletedTopics: ["Complete ghazal deleted (Pages 122–126)"],
        pageNos: "122 to 126",
        fullChapterDeleted: true,
      },
    ],
    pairingScheme: [
      {
        section: "معروضی طرز (Objective)",
        title: "سوال 1: کثیر الانتخابی سوالات (15 MCQs)",
        marks: "1 × 15 = 15 Marks",
        details: [
          "Textbook (10 MCQs): 7 from Prose (Nasr), 2 from Poems (Nazm), 1 from Ghazal",
          "Grammar (5 MCQs): Muzakkar/Muannas, Wahid/Jama, Mutaradif, Mutazad, Muhawarat",
        ],
      },
      {
        section: "انشائی طرز (Subjective)",
        title: "سوال 2 تا سوال 9: تشریح، خلاصہ، خط/درخواست، کہانی/مکالمہ اور درستی",
        marks: "60 Marks",
        details: [
          "Q-2 Ashar Tashreeh (10) | Q-3 Paragraph Tashreeh (10) | Q-4 Short Qs 5/8 (10)",
          "Q-5 Sabq Khulasa (5) | Q-6 Nazm Khulasa / Markazi Khayal (5) | Q-7 Application/Letter (10) | Q-8 Story/Dialogue (5) | Q-9 Correction/Proverbs (5)",
        ],
      },
    ],
    faqs: [
      {
        q: "How many lessons are deleted in 9th Class Urdu Smart Syllabus 2026-27?",
        a: "Four lessons are deleted: ابتدائی حساب، بھیڑیا، کرکٹ اور مشاعرہ، اور غزل (سُن تو سہی جہاں میں ہے تیرا فسانہ کیا).",
      },
    ],
  },
  {
    slug: "9th-class-islamiyat-2026-27",
    classLabel: "Class 9th",
    subjectName: "Islamiyat (Compulsory)",
    subjectNameUr: "اسلامیات لازمی (جماعت نہم)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 100,
    objectiveMarks: 20,
    subjectiveMarks: 80,
    duration: "3 Hours",
    pdfStartPage: 54,
    pdfPairingPage: 55,
    pdfModelPaperPage: 56,
    badgeColor: "rose",
    seoTitle:
      "9th Class Islamiyat Smart Syllabus 2026-27 (ALP) – Deleted Chapters, 100-Mark Pairing Scheme & PDF",
    seoDescription:
      "Official PECTAA 9th Class Islamiyat Compulsory Smart Syllabus (ALP) 2026-27 for Punjab Boards. Bab Haftum fully deleted. View excluded Ahadith, 100-mark pairing scheme & model paper PDF.",
    keywords: [
      "9th class islamiyat smart syllabus 2026-27",
      "islamiyat 9th alp deleted topics 2026-27",
      "9th islamiyat 100 marks pairing scheme 2027",
      "pectaa islamiyat grade 9 model paper 2027",
    ],
    officialNote:
      "This Accelerated Learning Program (ALP) for Islamiyat Compulsory Grade-9 is exclusively notified for Academic Session 2026-27. Paper setters will exclude all listed Ahadith, topics, personalities, and Bab Haftum.",
    exclusions: [
      {
        chapterNo: "باب اول",
        chapterName: "احادیثِ مبارکہ (منتخب)",
        deletedTopics: ["احادیثِ مبارکہ نمبر 3، 6، 7، 12 اور 14 حذف کر دی گئی ہیں"],
      },
      {
        chapterNo: "باب چہارم",
        chapterName: "اخلاق و آداب",
        deletedTopics: [
          "اخلاص و تقویٰ، پردہ پوشی، جھوٹ، غیبت و بہتان، جادو، فال اور توہم پرستی",
        ],
      },
      {
        chapterNo: "باب پنجم",
        chapterName: "حُسنِ معاملات و معاشرت",
        deletedTopics: ["قسم کے احکام و مسائل، اسلامی ریاست"],
      },
      {
        chapterNo: "باب ششم",
        chapterName: "ہدایت کے سرچشمے اور مشاہیرِ اسلام",
        deletedTopics: [
          "صحابہ کرام: حضرت عمرو بن امیہ، حضرت عبداللہ بن عمرو بن العاص، حضرت جابر بن عبداللہؓ",
          "صحابیات: حضرت شفاء، حضرت ام سلیم، حضرت ام عطیہؓ",
          "صوفیہ و علما: حضرت ابوالقاسم قشیری، شیخ فریدالدین عطار، مولانا عبدالرحمن جامی، امام شاطبی، امام جلال الدین سیوطی، ابن رشدؒ",
        ],
      },
      {
        chapterNo: "باب ہفتم",
        chapterName: "اسلامی تعلیمات اور عصرِ حاضر کے تقاضے",
        deletedTopics: [
          "مکمل باب ہفتم حذف (خود اعتمادی و خود انحصاری، جسمانی و ذہنی صحت، مستقبل کی منصوبہ بندی، اسلامی تہذیب کے امتیازات)",
        ],
        fullChapterDeleted: true,
      },
    ],
    pairingScheme: [
      {
        section: "حصہ اول (Objective)",
        title: "سوال 1: کثیر الانتخابی سوالات (20 MCQs)",
        marks: "1 × 20 = 20 Marks",
        details: [
          "3 MCQs each from Bab 1, 4, 5, 6 | 4 MCQs each from Bab 2 and Bab 3",
        ],
      },
      {
        section: "حصہ دوم (Short Qs)",
        title: "سوال 2، 3 اور 4: مختصر سوالات",
        marks: "12 + 12 + 16 = 40 Marks",
        details: [
          "Q-2 (6/9 = 12): Bab 1 & 2 | Q-3 (6/9 = 12): Bab 3 & 4 | Q-4 (8/12 = 16): Bab 5 & 6",
        ],
      },
      {
        section: "حصہ سوم (Long & Ahadith)",
        title: "سوال 5 (احادیث)، سوال 6 (شخصیات)، سوال 7 (تفصیلی)",
        marks: "10 + 10 + 20 = 40 Marks",
        details: [
          "Q-5: Translate any 2 of 4 Ahadith (5+5=10) | Q-6: Note on 2 of 4 Personalities (5+5=10)",
          "Q-7: Attempt 2 of 4 Long Questions from Bab 1–5 (10+10=20)",
        ],
      },
    ],
    faqs: [
      {
        q: "How many marks is the 9th Class Islamiyat paper in 2027?",
        a: "Under the official PECTAA 2026-27 notification, Grade-9 Islamiyat Compulsory is a 100-mark paper (20 Objective MCQs + 40 Short Questions + 40 Subjective/Ahadith/Long Questions) with 3 hours duration.",
      },
    ],
  },
  // =========================================================================
  // CLASS 11th (1st Year / Inter Part-I) — PECTAA/C&C Unit/2026/1239
  // =========================================================================
  {
    slug: "11th-class-physics-2026-27",
    classLabel: "Class 11th",
    subjectName: "Physics",
    subjectNameUr: "فزکس (گیارہویں جماعت)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 85,
    objectiveMarks: 17,
    subjectiveMarks: 68,
    duration: "3 Hours (20 min Objective + 2:40 hrs Subjective)",
    pdfStartPage: 33,
    pdfPairingPage: 36,
    pdfModelPaperPage: 38,
    badgeColor: "blue",
    seoTitle:
      "11th Class Physics Smart Syllabus 2026-27 (ALP) – Deleted Topics, Pairing Scheme & Model Paper PDF",
    seoDescription:
      "Official PECTAA 11th Class (1st Year) Physics Smart Syllabus (ALP) 2026-27 for all 9 Punjab Boards. View chapter-wise deleted topics, excluded numericals, 85-mark pairing scheme, and model paper PDF.",
    keywords: [
      "11th class physics smart syllabus 2026-27",
      "1st year physics alp deleted topics 2026-27",
      "11th physics pairing scheme 2027 punjab board",
      "pectaa physics class 11 smart syllabus pdf",
    ],
    officialNote:
      "Selected topics and questions of Physics-11 have been reduced under the Smart Syllabus / ALP for Academic Session 2026-27 while retaining all core concepts required for progression.",
    exclusions: [
      {
        chapterNo: "1",
        chapterName: "Measurements",
        deletedTopics: ["1.1 Physical quantities and their units (P 2)", "1.2 International system of units (P 2–5)"],
        deletedExercises: ["MCQs: 1.2, 1.3, 1.4, 1.14, 1.16 | SAQs: 1.1, 1.3, 1.4, 1.5 | CRQs: 1.1, 1.3, 1.5–1.9, 1.11 | Numericals: 1.1, 1.2, 1.8"],
      },
      {
        chapterNo: "2",
        chapterName: "Force and Motion",
        deletedTopics: ["2.1 Scalars, 2.2 Vectors, Graphical derivation of equations of motion", "2.10 Elastic & 2.11 Inelastic collision in 2D, 2.12 Rocket propulsion, Examples 2.1, 2.4"],
        deletedExercises: ["MCQs: 2.8 | SAQs: 2.7 | CRQs: 2.3, 2.4 | Numericals: 2.4, 2.10, 2.11, 2.12"],
      },
      {
        chapterNo: "3",
        chapterName: "Circular and Rotational Motion",
        deletedTopics: ["Applications of centripetal force, Flywheel, The Gyroscope, Example 3.2"],
        deletedExercises: ["MCQs: 3.6, 3.8, 3.9 | SAQs: 3.3, 3.6, 3.8 | Numericals: 3.3, 3.5, 3.10"],
      },
      {
        chapterNo: "4",
        chapterName: "Work, Energy and Power",
        deletedTopics: ["4.1 Work done by a constant force, 4.5 Energy (K.E.), Examples 4.3, 4.5"],
        deletedExercises: ["MCQs: 4.2, 4.4, 4.8, 4.9 | SAQs: 4.2, 4.5, 4.8, 4.9 | Numericals: 4.2, 4.7, 4.8, 4.10"],
      },
      {
        chapterNo: "5",
        chapterName: "Solids and Fluid Dynamics",
        deletedTopics: ["5.1 Classification of solids, 5.4 Young's modulus, 5.10 Increase in flow velocity, 5.15 Real fluids, 5.16 Superfluids"],
        deletedExercises: ["MCQs: 5.3, 5.9, 5.12 | SAQs: 5.5, 5.6, 5.10 | Numericals: 5.3, 5.5, 5.6"],
      },
      {
        chapterNo: "6",
        chapterName: "Heat and Thermodynamics",
        deletedTopics: ["6.1 Assumptions of kinetic theory of gases, 6.6 Heat engine, Example 6.1"],
        deletedExercises: ["MCQs: 6.3, 6.4, 6.7, 6.8, 6.10 | Numericals: 6.1, 6.2, 6.7, 6.8"],
      },
      {
        chapterNo: "7",
        chapterName: "Waves and Vibrations",
        deletedTopics: ["7.1 Waves, 7.4 Stationary waves, Tuning musical instruments, Examples 7.6, 7.9"],
        deletedExercises: ["MCQs: 7.1, 7.3, 7.4, 7.9 | SAQs: 7.4, 7.5 | Numericals: 7.1, 7.2, 7.4, 7.5"],
      },
      {
        chapterNo: "8",
        chapterName: "Physical Optics and Gravitational Waves",
        deletedTopics: ["8.2 Types of Polarization, Optical activity, Space-time distortion/tidal forces, Examples 8.5, 8.6"],
        deletedExercises: ["MCQs: 8.5, 8.8–8.10 | Numericals: 8.1, 8.5, 8.9"],
      },
      {
        chapterNo: "9",
        chapterName: "Electrostatics and Current Electricity",
        deletedTopics: ["Electric field lines, Applications of Gauss's law, 9.7–9.8 Motion/Path of charged particle, 9.9 Shielding, 9.19 Galvanometer"],
        deletedExercises: ["MCQs: 9.3, 9.6, 9.10 | SAQs: 9.3, 9.8, 9.9 | Numericals: 9.3, 9.4, 9.7, 9.9"],
      },
      {
        chapterNo: "10",
        chapterName: "Electromagnetism",
        deletedTopics: ["10.3 Magnetic flux linkage, 10.5 Velocity selector, 10.7 Lenz's law, Examples 10.2, 10.4, 10.5, 10.7"],
        deletedExercises: ["MCQs: 10.2, 10.3, 10.10 | Numericals: 10.7–10.9, 10.11, 10.12"],
      },
      {
        chapterNo: "11",
        chapterName: "Special Theory of Relativity",
        deletedTopics: ["11.5 Space-time in relativity (P 249–251)"],
        deletedExercises: ["MCQ: 11.1 | SAQs: 11.1, 11.4, 11.8 | Numericals: 11.7, 11.8"],
      },
      {
        chapterNo: "12",
        chapterName: "Nuclear and Particle Physics",
        deletedTopics: ["12.8 Conservation laws, 12.10 Plasma, 12.11 Forces between masses of particles, 12.12 Standard model"],
        deletedExercises: ["MCQs: 12.2, 12.4, 12.5, 12.9, 12.15–12.17 | Numerical: 12.6"],
      },
    ],
    pairingScheme: [
      {
        section: "Part-I: Objective",
        title: "Q-1: 17 Multiple Choice Questions",
        marks: "1 × 17 = 17 Marks",
        details: ["1 MCQ each from Ch 1, 2, 3, 4, 6, 8, 11 | 2 MCQs each from Ch 5, 7, 9, 10, 12"],
      },
      {
        section: "Part-II: Short Qs",
        title: "Q-2 (8/12), Q-3 (8/12), Q-4 (6/9)",
        marks: "16 + 16 + 12 = 44 Marks",
        details: [
          "Q-2: Ch 1 (2), Ch 2 (2), Ch 3 (4), Ch 4 (4)",
          "Q-3: Ch 5 (4), Ch 6 (2), Ch 7 (4), Ch 8 (2) | Q-4: Ch 9 (3), Ch 10 (3), Ch 11 (1), Ch 12 (2)",
        ],
      },
      {
        section: "Part-III: Detailed",
        title: "Q-5 to Q-9: Long Questions (Attempt 3 out of 5)",
        marks: "3 × 8 = 24 Marks",
        details: ["Q-5: Ch 1,2,3 | Q-6: Ch 4,5,6 | Q-7: Ch 7,8 | Q-8: Ch 9,10 | Q-9: Ch 11,12 (Part a=5, b=3)"],
      },
    ],
    faqs: [
      {
        q: "How many marks is 11th Class Physics in Annual Exam 2027?",
        a: "85 Marks total (17 Objective MCQs + 44 Short Questions + 24 Long Questions) with 3 hours duration.",
      },
    ],
  },
  {
    slug: "11th-class-chemistry-2026-27",
    classLabel: "Class 11th",
    subjectName: "Chemistry",
    subjectNameUr: "کیمسٹری (گیارہویں جماعت)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 85,
    objectiveMarks: 17,
    subjectiveMarks: 68,
    duration: "3 Hours (20 min Objective + 2:40 hrs Subjective)",
    pdfStartPage: 61,
    pdfPairingPage: 65,
    pdfModelPaperPage: 67,
    badgeColor: "emerald",
    seoTitle:
      "11th Class Chemistry Smart Syllabus 2026-27 (ALP) – Chapters 15 & 16 Deleted, Pairing Scheme & PDF",
    seoDescription:
      "Official PECTAA 11th Class (1st Year) Chemistry Smart Syllabus (ALP) 2026-27 for Punjab Boards. Chapters 15 & 16 completely deleted. View deleted topics, 85-mark pairing scheme & model paper PDF.",
    keywords: [
      "11th class chemistry smart syllabus 2026-27",
      "1st year chemistry alp deleted chapters 15 16",
      "11th chemistry pairing scheme 2027 punjab board",
    ],
    officialNote:
      "Chapters 15 (Basic Separation Techniques) and 16 (Lab Safety and Practical Skills) are completely deleted. Selected topics from Chapters 1–14 are also excluded.",
    exclusions: [
      { chapterNo: "1", chapterName: "Periodic Table and Periodic Properties", deletedTopics: ["1.1 Historical Background, 1.2 Modern periodic table, 1.4 Block & 1.5 Families"] },
      { chapterNo: "2", chapterName: "Atomic Structure", deletedTopics: ["2.3.1 Atomic Spectra, 2.7 Electronic Configuration & Periodic Table, 2.8 Ions & free radicals, 2.9 Semiconductors"] },
      { chapterNo: "3", chapterName: "Chemical Bonding", deletedTopics: ["3.1 Types of Bonding, 3.2 Electronegativity, 3.3 Intermolecular Forces, 3.4 Bond Energy & Length, 3.5 Comparison"] },
      { chapterNo: "4", chapterName: "Stoichiometry", deletedTopics: ["4.7 Limiting & Excess Reactant, 4.9 Importance in medicine"] },
      { chapterNo: "5", chapterName: "States and Phases of Matter", deletedTopics: ["5.10 Energetics of phase changes, 5.11 Solids"] },
      { chapterNo: "6", chapterName: "Chemical Energetics", deletedTopics: ["6.11 Entropy, 6.12 The Free Energy Change"] },
      { chapterNo: "7", chapterName: "Reaction Kinetics", deletedTopics: ["7.5 Determination of Rate Constant, 7.6 Reaction Mechanism"] },
      { chapterNo: "8", chapterName: "Chemical Equilibrium", deletedTopics: ["8.3–8.5 Equilibrium events & conditions, 8.9 Equilibrium Constants, 8.16 Industrial Applications"] },
      { chapterNo: "9", chapterName: "Acid-Base Chemistry", deletedTopics: ["9.1 Bronsted-Lowry, 9.2 Lewis concept, 9.9 Salt Hydrolysis, 9.10 Acid-Base Indicators"] },
      { chapterNo: "10", chapterName: "Electrochemistry", deletedTopics: ["10.8–10.10 Electrolysis & Avogadro's constant, 10.16–10.20 Nernst Eq & Activity Series, 10.22 Winkler Method"] },
      { chapterNo: "11", chapterName: "Hydrocarbons", deletedTopics: ["11.9 Conjugated Dienes, 11.10 Isomerism, 11.11 Organic Redox Reactions"] },
      { chapterNo: "12", chapterName: "Nitrogen and Sulfur", deletedTopics: ["12.12 Role of Sulfur in Organic Synthesis, 12.13 Sulfuric Acid"] },
      { chapterNo: "13", chapterName: "Halogens", deletedTopics: ["13.6–13.10 Thermal stabilities, reducing agents, halides with Ag+/H2SO4, Cl2 with NaOH"] },
      { chapterNo: "14", chapterName: "Atmosphere", deletedTopics: ["14.8–14.16 Air Quality, Human Health, Monitoring, Pollution Reduction & Laws"] },
      { chapterNo: "15", chapterName: "Basic Separation Techniques", deletedTopics: ["Full chapter is deleted / excluded"], fullChapterDeleted: true },
      { chapterNo: "16", chapterName: "Lab Safety and Practical Skills", deletedTopics: ["Full chapter is deleted / excluded"], fullChapterDeleted: true },
    ],
    pairingScheme: [
      {
        section: "Part-I: Objective",
        title: "Q-1: 17 Multiple Choice Questions",
        marks: "1 × 17 = 17 Marks",
        details: ["1 MCQ from each chapter (1–14), except Chapters 1, 6, and 10 (2 MCQs each)"],
      },
      {
        section: "Part-II: Short Qs",
        title: "Q-2 (8/12), Q-3 (8/12), Q-4 (6/9)",
        marks: "16 + 16 + 12 = 44 Marks",
        details: [
          "Q-2: Ch 1(3), 2(2), 7(2), 8(2), 13(3) | Q-3: Ch 3(3), 5(2), 6(3), 9(2), 11(2)",
          "Q-4: Ch 4(2), 10(3), 12(2), 14(2)",
        ],
      },
      {
        section: "Part-III: Detailed",
        title: "Q-5 to Q-9: Long Questions (Attempt 3 out of 5)",
        marks: "3 × 8 = 24 Marks",
        details: ["Q-5: Ch 2+5 | Q-6: Ch 3+7 | Q-7: Ch 8+9 | Q-8: Ch 11+14 | Q-9: Ch 12+13 (4+4 marks each)"],
      },
    ],
    faqs: [],
  },
  {
    slug: "11th-class-mathematics-2026-27",
    classLabel: "Class 11th",
    subjectName: "Mathematics",
    subjectNameUr: "ریاضی (گیارہویں جماعت)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 100,
    objectiveMarks: 20,
    subjectiveMarks: 80,
    duration: "3 Hours (30 min Objective + 2:30 hrs Subjective)",
    pdfStartPage: 24,
    pdfPairingPage: 27,
    pdfModelPaperPage: 29,
    badgeColor: "indigo",
    seoTitle:
      "11th Class Mathematics Smart Syllabus 2026-27 (ALP) – Unit 8 Deleted, Pairing Scheme & PDF",
    seoDescription:
      "Official PECTAA 11th Class (1st Year) Math Smart Syllabus 2026-27 for all Punjab Boards. Unit 8 (Mathematical Induction & Binomial Theorem) completely deleted. View 100-mark pairing scheme & model paper PDF.",
    keywords: [
      "11th class math smart syllabus 2026-27",
      "1st year mathematics reduced syllabus 2026-27",
      "11th math pairing scheme 2027 punjab board",
    ],
    officialNote:
      "Unit 8 (Mathematical Induction and Binomial Theorem) is completely deleted. Units 5 (Partial Fractions) and 9 (Division of Polynomials) are 100% retained.",
    exclusions: [
      { chapterNo: "1", chapterName: "Complex Numbers", deletedTopics: ["1.4.1 Polar Form & 1.5 Real World"], deletedExercises: ["Exercise 1.5: Q # 2 to 22"] },
      { chapterNo: "2", chapterName: "Functions and Graphs", deletedTopics: ["2.5 Real Life Applications"], deletedExercises: ["Exercise 2.2: Q # 4 & 5"] },
      { chapterNo: "3", chapterName: "Theory of Quadratic Functions", deletedTopics: ["3.5 Real World Problems"], deletedExercises: ["Exercise 3.2: Q # 2 to 7"] },
      { chapterNo: "4", chapterName: "Matrices and Determinants", deletedTopics: ["4.6–4.10 Row Operations, Echelon Form, Homogeneous/Non-Homogeneous Systems & Applications"], deletedExercises: ["Exercise 4.3: Q # 1, 2, 5–11"] },
      { chapterNo: "6", chapterName: "Sequences and Series", deletedTopics: ["6.8 Arithmetico-Geometric Progression & 6.11 Real Life Problems"], deletedExercises: ["Ex 6.8 & 6.11 (Complete), selected Qs from 6.2–6.7, 6.9"] },
      { chapterNo: "7", chapterName: "Permutations and Combinations", deletedTopics: ["Selected exercise questions excluded"], deletedExercises: ["Ex 7.2 (6,9,11), Ex 7.3 (9,10,11), Ex 7.4 (4–6, 17, 18)"] },
      { chapterNo: "8", chapterName: "Mathematical Induction & Binomial Theorem", deletedTopics: ["Complete unit is deleted / excluded"], fullChapterDeleted: true },
      { chapterNo: "10", chapterName: "Trigonometric Identities", deletedTopics: ["10.6 Triple Angle Identities"], deletedExercises: ["Ex 10.3: Q # 2(viii,ix,x,xii), Q # 5 | Ex 10.4: Q # 6–10"] },
      { chapterNo: "11", chapterName: "Trigonometric Functions and Graphs", deletedTopics: ["11.4.1–11.4.4 Graphs of sin, cos, tan"], deletedExercises: ["Exercise 11.2 (Complete)"] },
      { chapterNo: "12", chapterName: "Limit and Continuity", deletedTopics: ["12.4 Transcendental Functions Real World Problems"], deletedExercises: ["Exercise 12.3 (Complete)"] },
      { chapterNo: "13", chapterName: "Differentiations", deletedTopics: ["13.7 Applications of Differentiation"], deletedExercises: ["Exercise 13.3 (Complete)"] },
      { chapterNo: "14", chapterName: "Vectors in Space", deletedTopics: ["14.4 Scalar Triple Product"], deletedExercises: ["Ex 14.1 (9,10), Ex 14.2 (7,8,12), Ex 14.4 (Complete)"] },
    ],
    pairingScheme: [
      {
        section: "Objective Type",
        title: "Q-1: 20 Multiple Choice Questions",
        marks: "1 × 20 = 20 Marks",
        details: ["2 MCQs each from Units 1, 4, 6, 7, 10, 13, 14 | 1 MCQ each from Units 2, 3, 5, 9, 11, 12"],
      },
      {
        section: "Subjective (Part-I)",
        title: "Q-2 (8/12), Q-3 (8/12), Q-4 (9/13) Short Questions",
        marks: "16 + 16 + 18 = 50 Marks",
        details: ["Q-2: Units 1–5 | Q-3: Units 6, 7, 9, 10 | Q-4: Units 11–14"],
      },
      {
        section: "Subjective (Part-II)",
        title: "Q-5 to Q-9: Long Questions (Attempt 3 out of 5)",
        marks: "3 × 10 = 30 Marks",
        details: ["Q-5: U1 + (U2/U3) | Q-6: U4 + (U5/U9) | Q-7: U6+U7 | Q-8: U10+U12 | Q-9: U13+U14"],
      },
    ],
    faqs: [],
  },
  {
    slug: "11th-class-biology-2026-27",
    classLabel: "Class 11th",
    subjectName: "Biology",
    subjectNameUr: "بیالوجی (گیارہویں جماعت)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 85,
    objectiveMarks: 17,
    subjectiveMarks: 68,
    duration: "3 Hours (20 min Objective + 2:40 hrs Subjective)",
    pdfStartPage: 52,
    pdfPairingPage: 55,
    pdfModelPaperPage: 57,
    badgeColor: "teal",
    seoTitle:
      "11th Class Biology Smart Syllabus 2026-27 (ALP) – Unit 7 Deleted, Pairing Scheme & Model Paper PDF",
    seoDescription:
      "Official PECTAA 11th Class (1st Year) Biology Smart Syllabus (ALP) 2026-27 for Punjab Boards. Chapter 7 (Structural & Computational Biology) completely deleted. View 85-mark pairing scheme & PDF.",
    keywords: [
      "11th class biology smart syllabus 2026-27",
      "1st year biology alp deleted topics 2026-27",
      "11th biology pairing scheme 2027 punjab board",
    ],
    officialNote:
      "Chapter 7 (Structural and Computational Biology) is completely deleted along with all MCQs, Short, Long, and Inquisitive questions.",
    exclusions: [
      { chapterNo: "1", chapterName: "Biodiversity and Classification", deletedTopics: ["1.2 Taxonomic Hierarchy, 1.5–1.8 Classification of Vertebrates/Viruses, Biodiversity, Speciation, Inquisitive Qs"] },
      { chapterNo: "2", chapterName: "Bacteria and Viruses", deletedTopics: ["2.3 Motility, 2.5 Ecology & Diversity, 2.6 Importance of Bacteria"] },
      { chapterNo: "3", chapterName: "Cells and Subcellular Organelles", deletedTopics: ["3.1–3.3 Cell Theory & Microscopy, Plasma membrane techniques, Eukaryotic vs Prokaryotic"] },
      { chapterNo: "4", chapterName: "Molecular Biology", deletedTopics: ["4.1–4.3 Biological Molecules, Types of Bonds, Condensation & Hydrolysis"] },
      { chapterNo: "5", chapterName: "Enzymes", deletedTopics: ["5.4 Factors affecting rate of enzyme action"] },
      { chapterNo: "6", chapterName: "Bioenergetics", deletedTopics: ["ATP Energy Currency, Photosynthetic Pigments, 6.3 Photorespiration"] },
      { chapterNo: "7", chapterName: "Structural and Computational Biology", deletedTopics: ["Entire unit is deleted (Pages 167–176)"], fullChapterDeleted: true },
      { chapterNo: "8", chapterName: "Plant Physiology", deletedTopics: ["8.1 Nutrition, 8.3 Support, 8.4 Water Potential, Plant Growth Regulators"] },
      { chapterNo: "9", chapterName: "Human Digestive System", deletedTopics: ["Storage and Metabolic Role of the Liver"] },
      { chapterNo: "10", chapterName: "Human Respiratory System", deletedTopics: ["Properties of Respiratory Surface, 10.2 Transport of Gases, Otitis media"] },
      { chapterNo: "11", chapterName: "Human Circulatory System", deletedTopics: ["11.2 Blood vessels, 11.4 Cardiovascular Disorders"] },
      { chapterNo: "12", chapterName: "Human Skeletal and Muscular Systems", deletedTopics: ["Bone Development, 12.2 Disorders of Skeletal System, Tetany vs Tetanus"] },
    ],
    pairingScheme: [
      {
        section: "Part-I: Objective",
        title: "Q-1: 17 Multiple Choice Questions",
        marks: "1 × 17 = 17 Marks",
        details: ["2 MCQs each from Ch 1, 4, 6, 8, 11, 12 | 1 MCQ each from Ch 2, 3, 5, 9, 10"],
      },
      {
        section: "Part-II: Short Qs",
        title: "Q-2 (8/12), Q-3 (8/12), Q-4 (6/9)",
        marks: "16 + 16 + 12 = 44 Marks",
        details: ["Q-2: Ch 1, 3, 8, 11 | Q-3: Ch 2, 5, 9, 12 | Q-4: Ch 4, 6, 10"],
      },
      {
        section: "Part-III: Detailed",
        title: "Q-5 to Q-9: Long Questions (Attempt 3 out of 5)",
        marks: "3 × 8 = 24 Marks",
        details: ["Q-5: Ch 1+11 | Q-6: Ch 3+9 | Q-7: Ch 6+10 | Q-8: Ch 2+12 | Q-9: Ch 4+8 (4+4 marks each)"],
      },
    ],
    faqs: [],
  },
  {
    slug: "11th-class-computer-science-2026-27",
    classLabel: "Class 11th",
    subjectName: "Computer Science & Entrepreneurship",
    subjectNameUr: "کمپیوٹر سائنس (گیارہویں جماعت)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 75,
    objectiveMarks: 15,
    subjectiveMarks: 60,
    duration: "2:30 Hours (20 min Objective + 2:10 hrs Subjective)",
    pdfStartPage: 43,
    pdfPairingPage: 45,
    pdfModelPaperPage: 47,
    badgeColor: "indigo",
    seoTitle:
      "11th Class Computer Science Smart Syllabus 2026-27 (ALP) – Deleted Topics, Pairing Scheme & PDF",
    seoDescription:
      "Official PECTAA 11th Class (1st Year ICS) Computer Science & Entrepreneurship Smart Syllabus (ALP) 2026-27 for Punjab Boards. View deleted topics, 75-mark pairing scheme & model paper PDF.",
    keywords: [
      "11th class computer science smart syllabus 2026-27",
      "1st year ics computer alp deleted topics 2026-27",
      "11th computer pairing scheme 2027 punjab board",
    ],
    officialNote:
      "Units 4 (Computational Structures) and 8 (Online Research & Digital Literacy) are 100% retained with no deletions.",
    exclusions: [
      { chapterNo: "1", chapterName: "Introduction to Software Development", deletedTopics: ["1.5 Graphical Representation of Software Systems"], deletedExercises: ["MCQ 7 | SAQs 5, 6 | Longs 1, 3, 4"] },
      { chapterNo: "2", chapterName: "Python Programming", deletedTopics: ["2.8 OOP in Python, 2.9 Advanced Python Concepts, 2.10 Testing & Debugging"], deletedExercises: ["MCQ 6 | SAQs 5, 8 | Long 1 (a, c)"] },
      { chapterNo: "3", chapterName: "Algorithms and Problem Solving", deletedTopics: ["3.3.3 Complexity Classes (P, NP, NP-hard, NP-complete)"], deletedExercises: ["MCQs 2–4 | Long 1"] },
      { chapterNo: "5", chapterName: "Data Analytics", deletedTopics: ["5.3 Building Statistical Models, 5.4.1.5 Boxplots"], deletedExercises: ["MCQs 1, 4, 5, 7, 8 | SAQs 1, 2 | Longs 1, 2"] },
      { chapterNo: "6", chapterName: "Emerging Technologies", deletedTopics: ["6.4 Introduction to Blockchain, 6.5 Applications & Implications of Blockchain"], deletedExercises: ["MCQs 3, 5, 8 | SAQs 1, 2 | Long 4"] },
      { chapterNo: "7", chapterName: "Legal and Ethical Aspects of Computing", deletedTopics: ["7.3 The Digital Divide and its Impacts"], deletedExercises: ["MCQ 5 | SAQ 3 | Long 2"] },
      { chapterNo: "9", chapterName: "Entrepreneurship in Digital Age", deletedTopics: ["9.5 Financial Concepts for Business"], deletedExercises: ["MCQ 8 | SAQ 7"] },
    ],
    pairingScheme: [
      {
        section: "Part-I: Objective",
        title: "Q-1: 15 Multiple Choice Questions",
        marks: "1 × 15 = 15 Marks",
        details: ["Ch 1 (3), Ch 2 (1), Ch 3 (1), Ch 4 (1), Ch 5 (2), Ch 6 (1), Ch 7 (2), Ch 8 (2), Ch 9 (2)"],
      },
      {
        section: "Part-II: Short Qs",
        title: "Q-2, Q-3, Q-4: Short Answers (Attempt 6/9 each)",
        marks: "3 × 12 = 36 Marks",
        details: ["Q-2: Ch 1, 2, 8 | Q-3: Ch 3, 6, 7 | Q-4: Ch 4, 5, 9"],
      },
      {
        section: "Part-III: Detailed",
        title: "Q-5 to Q-9: Long Questions (Attempt 3 out of 5)",
        marks: "3 × 8 = 24 Marks",
        details: ["Q-5: Ch 2 | Q-6: Ch 3 | Q-7: Ch 4 | Q-8: Ch 5 | Q-9: Ch 7"],
      },
    ],
    faqs: [],
  },
  {
    slug: "11th-class-english-2026-27",
    classLabel: "Class 11th",
    subjectName: "English (Compulsory)",
    subjectNameUr: "انگلش لازمی (گیارہویں جماعت)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 100,
    objectiveMarks: 20,
    subjectiveMarks: 80,
    duration: "3 Hours (30 min Objective + 2:30 hrs Subjective)",
    pdfStartPage: 12,
    pdfPairingPage: 13,
    pdfModelPaperPage: 15,
    badgeColor: "violet",
    seoTitle:
      "11th Class English Smart Syllabus 2026-27 (ALP) – Excluded Units 4, 7, 9 & 12, Pairing Scheme & PDF",
    seoDescription:
      "Official PECTAA 11th Class (1st Year) English Smart Syllabus (ALP) 2026-27 for Punjab Boards. Units 4, 7, 9, and 12 excluded. View 100-mark pairing scheme & model paper PDF.",
    keywords: [
      "11th class english smart syllabus 2026-27",
      "1st year english excluded units 4 7 9 12",
      "11th english pairing scheme 2027 punjab board",
    ],
    officialNote:
      "Four units out of fourteen have been excluded from English-11 so students can focus on the remaining ten units.",
    exclusions: [
      { chapterNo: "Unit 4", chapterName: "Team Moon", deletedTopics: ["Complete Unit 4 excluded (Pages 42–55)"], fullChapterDeleted: true },
      { chapterNo: "Unit 7", chapterName: "What You Do is What You are", deletedTopics: ["Complete Unit 7 excluded (Pages 82–94)"], fullChapterDeleted: true },
      { chapterNo: "Unit 9", chapterName: "Freedom (Poem)", deletedTopics: ["Complete Unit 9 excluded (Pages 105–113)"], fullChapterDeleted: true },
      { chapterNo: "Unit 12", chapterName: "The Impact of AI on Society, Human Relationships, and Ethics", deletedTopics: ["Complete Unit 12 excluded (Pages 131–138)"], fullChapterDeleted: true },
    ],
    pairingScheme: [
      {
        section: "Objective (Part-I)",
        title: "Q-1: 20 Multiple Choice Questions",
        marks: "1 × 20 = 20 Marks",
        details: ["10 Synonyms + 5 Textbook MCQs + 5 Correct Form of Verb (excluding Units 4, 7, 9, 12)"],
      },
      {
        section: "Subjective (Section-I)",
        title: "Q-2 (7/10), Q-3 (5/8), Q-4 (3/5) Short Questions",
        marks: "14 + 10 + 6 = 30 Marks",
        details: ["Q-2: Units 1, 2, 5, 8, 10 | Q-3: Poems (Units 3, 6, 11, 13) | Q-4: Play (Unit 14)"],
      },
      {
        section: "Subjective (Section-II)",
        title: "Q-5 Letter/App, Q-6 Story, Q-7 Stanza/Punctuation/Pair of Words, Q-8 Translation",
        marks: "50 Marks",
        details: ["Q-5 (10) | Q-6 (10) | Q-7 (5+5+5=15) | Q-8 Translation into Urdu (15)"],
      },
    ],
    faqs: [],
  },
  {
    slug: "11th-class-urdu-2026-27",
    classLabel: "Class 11th",
    subjectName: "Urdu (Compulsory)",
    subjectNameUr: "اُردو لازمی (گیارہویں جماعت)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 100,
    objectiveMarks: 20,
    subjectiveMarks: 80,
    duration: "3 Hours (20 min Objective + 2:40 hrs Subjective)",
    pdfStartPage: 2,
    pdfPairingPage: 3,
    pdfModelPaperPage: 7,
    badgeColor: "amber",
    seoTitle:
      "11th Class Urdu Smart Syllabus 2026-27 (ALP) – Deleted Lessons, Pairing Scheme & Model Paper PDF",
    seoDescription:
      "Official PECTAA 11th Class (1st Year) Urdu Compulsory Smart Syllabus (ALP) 2026-27 for Punjab Boards. 4 lessons deleted (18 remaining). View 100-mark pairing scheme & model paper PDF.",
    keywords: [
      "11th class urdu smart syllabus 2026-27",
      "1st year urdu alp deleted lessons 2026-27",
      "11th urdu pairing scheme 2027 punjab board",
    ],
    officialNote:
      "Out of 22 lessons in Grade-11 Urdu, 4 lessons have been deleted so students can focus on the remaining 18 lessons.",
    exclusions: [
      { chapterNo: "حصہ نثر 1", chapterName: "چارپائی (از رشید احمد صدیقی)", deletedTopics: ["Complete prose lesson deleted (Pages 44–49)"], fullChapterDeleted: true },
      { chapterNo: "حصہ نثر 2", chapterName: "پاکستانی زبانیں اور ان کا باہمی رشتہ (از ڈاکٹر ممتاز منگلوری)", deletedTopics: ["Complete prose lesson deleted (Pages 90–96)"], fullChapterDeleted: true },
      { chapterNo: "حصہ نظم 3", chapterName: "کھڑا ڈنر (از سید محمد جعفری)", deletedTopics: ["Complete poem deleted (Pages 116–119)"], fullChapterDeleted: true },
      { chapterNo: "حصہ غزل 4", chapterName: "پتا پتا، بوٹا بوٹا، حال ہمارا جانے ہے (از میر تقی میر)", deletedTopics: ["Complete ghazal deleted (Pages 121–125)"], fullChapterDeleted: true },
    ],
    pairingScheme: [
      {
        section: "معروضی طرز (Objective)",
        title: "سوال 1: کثیر الانتخابی سوالات (20 MCQs)",
        marks: "1 × 20 = 20 Marks",
        details: ["5 MCQs from Prose + 15 MCQs from Grammar (Tazkeer-o-Tanees, Muhawarat, Ilm-e-Bayan, Sheri Istilahat)"],
      },
      {
        section: "انشائی طرز (Subjective)",
        title: "سوال 2 تا سوال 8: اشعار، پیراگراف، خلاصہ، مکالمہ/روداد، درخواست/رسید، تلخیص",
        marks: "80 Marks",
        details: ["Q-2 Ashar (20) | Q-3 Paragraph (15) | Q-4 Sabq Khulasa (10) | Q-5 Nazm Khulasa (5) | Q-6 Mukalma/Roodad (10) | Q-7 Application/Receipt (10) | Q-8 Talkhees (10)"],
      },
    ],
    faqs: [],
  },
  {
    slug: "11th-class-islamiyat-2026-27",
    classLabel: "Class 11th",
    subjectName: "Islamiyat (Compulsory)",
    subjectNameUr: "اسلامیات لازمی (گیارہویں جماعت)",
    session: "2026-27",
    examYear: "2027",
    totalMarks: 50,
    objectiveMarks: 10,
    subjectiveMarks: 40,
    duration: "2 Hours",
    pdfStartPage: 20,
    pdfPairingPage: 21,
    pdfModelPaperPage: 22,
    badgeColor: "rose",
    seoTitle:
      "11th Class Islamiyat Smart Syllabus 2026-27 (ALP) – Deleted Topics, 50-Mark Pairing Scheme & PDF",
    seoDescription:
      "Official PECTAA 11th Class (1st Year) Islamiyat Compulsory Smart Syllabus (ALP) 2026-27 for Punjab Boards. View excluded Ahadith, topics, 50-mark pairing scheme & model paper PDF.",
    keywords: [
      "11th class islamiyat smart syllabus 2026-27",
      "1st year islamiyat alp deleted topics 2026-27",
      "11th islamiyat 50 marks pairing scheme 2027",
    ],
    officialNote:
      "Selected Ahadith and topics from Bab 1, 4, 5, 6, and 7 are excluded for Academic Session 2026-27.",
    exclusions: [
      { chapterNo: "باب اول", chapterName: "احادیثِ مبارکہ", deletedTopics: ["احادیثِ مبارکہ نمبر 3، 5، 8 اور 12 حذف کر دی گئی ہیں"] },
      { chapterNo: "باب چہارم", chapterName: "اخلاق و آداب", deletedTopics: ["معاشرتی تعلقات کے اخلاق و آداب حذف"] },
      { chapterNo: "باب پنجم", chapterName: "حُسنِ معاملات و معاشرت", deletedTopics: ["وراثت کی اسلامی تعلیمات حذف"] },
      { chapterNo: "باب ششم", chapterName: "صوفیہ کرامؒ", deletedTopics: ["پیر سید مہر علی شاہؒ اور میاں شیر محمد شرقپوریؒ حذف"] },
      { chapterNo: "باب ہفتم", chapterName: "اسلامی تہذیب", deletedTopics: ["نظامِ اسلام کی نشاۃِ ثانیہ اور مسلمانوں کی ذمہ داریاں حذف"] },
    ],
    pairingScheme: [
      {
        section: "حصہ اول (Objective)",
        title: "سوال 1: کثیر الانتخابی سوالات (10 MCQs)",
        marks: "1 × 10 = 10 Marks",
        details: ["Bab 2 (3 MCQs), Bab 3 (2 MCQs), Bab 1, 4, 5, 6, 7 (1 MCQ each)"],
      },
      {
        section: "حصہ دوم و سوم (Subjective)",
        title: "سوال 2 و 3 (مختصر 20)، سوال 4 (احادیث 4)، سوال 5 (تفصیلی 16)",
        marks: "40 Marks",
        details: ["Q-2 (5/8=10) | Q-3 (5/8=10) | Q-4 Translate 2/4 Ahadith (4) | Q-5 Attempt 2/4 Long Qs (16)"],
      },
    ],
    faqs: [],
  },
];

export function getSmartSyllabusBySlug(slug: string): SmartSyllabusSubject | undefined {
  return SMART_SYLLABUS_SUBJECTS.find((s) => s.slug === slug);
}

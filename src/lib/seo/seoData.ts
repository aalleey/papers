import syllabusContent from "./syllabus-content.json";

export interface SeoClassItem {
  number: 9 | 10 | 11 | 12;
  slug: string;
  label: string;
  shortLabel: string;
  urduLabel: string;
  streamLabel: string;
}

export interface SeoSubjectItem {
  slug: string;
  name: string;
  urduName: string;
  classes: Array<9 | 10 | 11 | 12>;
  totalMarks: number;
  mcqMarks: number;
  shortMarks: number;
  longMarks: number;
  includedUnitsPlaceholder: string;
  deletedUnitsPlaceholder: string;
}

export interface SeoBoardItem {
  slug: string;
  name: string;
  city: string;
  urduName: string;
  districts: string;
}

export const SEO_CLASSES: SeoClassItem[] = [
  {
    number: 9,
    slug: "9th-class",
    label: "9th Class",
    shortLabel: "9th",
    urduLabel: "نہم کلاس",
    streamLabel: "Matric Part-I",
  },
  {
    number: 10,
    slug: "10th-class",
    label: "10th Class",
    shortLabel: "10th",
    urduLabel: "دہم کلاس",
    streamLabel: "Matric Part-II",
  },
  {
    number: 11,
    slug: "11th-class",
    label: "11th Class",
    shortLabel: "11th",
    urduLabel: "گیارہویں کلاس (فرسٹ ایئر)",
    streamLabel: "Inter Part-I (FSc / ICS)",
  },
  {
    number: 12,
    slug: "12th-class",
    label: "12th Class",
    shortLabel: "12th",
    urduLabel: "بارہویں کلاس (سیکنڈ ایئر)",
    streamLabel: "Inter Part-II (FSc / ICS)",
  },
];

export const SEO_SUBJECTS: SeoSubjectItem[] = [
  {
    slug: "computer-science",
    name: "Computer Science",
    urduName: "کمپیوٹر سائنس",
    classes: [9, 10, 11, 12],
    totalMarks: 50,
    mcqMarks: 10,
    shortMarks: 24,
    longMarks: 16,
    includedUnitsPlaceholder: "TODO_VERIFY: Confirm included Computer Science units from PECTAA Smart Syllabus 2027.",
    deletedUnitsPlaceholder: "TODO_VERIFY: Confirm excluded/reduced Computer Science exercises from PECTAA Smart Syllabus 2027.",
  },
  {
    slug: "mathematics",
    name: "Mathematics",
    urduName: "ریاضی",
    classes: [9, 10, 11, 12],
    totalMarks: 75,
    mcqMarks: 15,
    shortMarks: 36,
    longMarks: 24,
    includedUnitsPlaceholder: "TODO_VERIFY: Confirm included Mathematics exercises & theorems from PECTAA Smart Syllabus 2027.",
    deletedUnitsPlaceholder: "TODO_VERIFY: Confirm excluded Mathematics questions from PECTAA Smart Syllabus 2027.",
  },
  {
    slug: "physics",
    name: "Physics",
    urduName: "طبیعیات",
    classes: [9, 10, 11, 12],
    totalMarks: 60,
    mcqMarks: 12,
    shortMarks: 30,
    longMarks: 18,
    includedUnitsPlaceholder: "TODO_VERIFY: Confirm included Physics chapters & numericals from PECTAA Smart Syllabus 2027.",
    deletedUnitsPlaceholder: "TODO_VERIFY: Confirm excluded Physics topics from PECTAA Smart Syllabus 2027.",
  },
  {
    slug: "chemistry",
    name: "Chemistry",
    urduName: "کیمیا",
    classes: [9, 10, 11, 12],
    totalMarks: 60,
    mcqMarks: 12,
    shortMarks: 30,
    longMarks: 18,
    includedUnitsPlaceholder: "TODO_VERIFY: Confirm included Chemistry chapters from PECTAA Smart Syllabus 2027.",
    deletedUnitsPlaceholder: "TODO_VERIFY: Confirm excluded Chemistry topics from PECTAA Smart Syllabus 2027.",
  },
  {
    slug: "biology",
    name: "Biology",
    urduName: "حیاتیات",
    classes: [9, 10, 11, 12],
    totalMarks: 60,
    mcqMarks: 12,
    shortMarks: 30,
    longMarks: 18,
    includedUnitsPlaceholder: "TODO_VERIFY: Confirm included Biology chapters from PECTAA Smart Syllabus 2027.",
    deletedUnitsPlaceholder: "TODO_VERIFY: Confirm excluded Biology diagrams/topics from PECTAA Smart Syllabus 2027.",
  },
  {
    slug: "english",
    name: "English",
    urduName: "انگریزی",
    classes: [9, 10, 11, 12],
    totalMarks: 75,
    mcqMarks: 19,
    shortMarks: 10,
    longMarks: 46,
    includedUnitsPlaceholder: "TODO_VERIFY: Confirm included English lessons, poems & grammar from PECTAA Smart Syllabus 2027.",
    deletedUnitsPlaceholder: "TODO_VERIFY: Confirm excluded English lessons from PECTAA Smart Syllabus 2027.",
  },
  {
    slug: "urdu",
    name: "Urdu",
    urduName: "اردو",
    classes: [9, 10, 11, 12],
    totalMarks: 75,
    mcqMarks: 15,
    shortMarks: 10,
    longMarks: 50,
    includedUnitsPlaceholder: "TODO_VERIFY: Confirm included Urdu asbaaq, nazmein & ghazals from PECTAA Smart Syllabus 2027.",
    deletedUnitsPlaceholder: "TODO_VERIFY: Confirm excluded Urdu chapters from PECTAA Smart Syllabus 2027.",
  },
];

export const SEO_BOARDS: SeoBoardItem[] = [
  { slug: "bise-lahore", name: "BISE Lahore", city: "Lahore", urduName: "لاہور بورڈ", districts: "Lahore, Kasur, Sheikhupura, Nankana Sahib" },
  { slug: "bise-multan", name: "BISE Multan", city: "Multan", urduName: "ملتان بورڈ", districts: "Multan, Khanewal, Vehari, Lodhran" },
  { slug: "bise-bahawalpur", name: "BISE Bahawalpur", city: "Bahawalpur", urduName: "بہاولپور بورڈ", districts: "Bahawalpur, Bahawalnagar, Rahim Yar Khan" },
  { slug: "bise-faisalabad", name: "BISE Faisalabad", city: "Faisalabad", urduName: "فیصل آباد بورڈ", districts: "Faisalabad, Chiniot, Jhang, Toba Tek Singh" },
  { slug: "bise-rawalpindi", name: "BISE Rawalpindi", city: "Rawalpindi", urduName: "راولپنڈی بورڈ", districts: "Rawalpindi, Attock, Chakwal, Jhelum" },
  { slug: "bise-gujranwala", name: "BISE Gujranwala", city: "Gujranwala", urduName: "گوجرانوالہ بورڈ", districts: "Gujranwala, Gujrat, Hafizabad, Mandi Bahauddin, Narowal, Sialkot" },
  { slug: "bise-sargodha", name: "BISE Sargodha", city: "Sargodha", urduName: "سرگودھا بورڈ", districts: "Sargodha, Bhakkar, Khushab, Mianwali" },
  { slug: "bise-dg-khan", name: "BISE DG Khan", city: "DG Khan", urduName: "ڈیرہ غازی خان بورڈ", districts: "Dera Ghazi Khan, Layyah, Muzaffargarh, Rajanpur" },
  { slug: "bise-sahiwal", name: "BISE Sahiwal", city: "Sahiwal", urduName: "ساہیوال بورڈ", districts: "Sahiwal, Okara, Pakpattan" },
];

export const SEO_KEYWORDS = [
  "paperwala",
  "punjab smart syllabus 2027",
  "pectaa smart syllabus 2027",
  "9th class smart syllabus 2027 punjab",
  "10th class smart syllabus 2027 punjab",
  "11th class smart syllabus 2027 punjab",
  "12th class smart syllabus 2027 punjab",
  "pairing scheme 2027",
  "model papers 2027",
  "online paper maker Pakistan",
  "paper generator for teachers",
  "MCQ paper generator",
];

export const ROMAN_URDU_FAQS: Array<{ q: string; a: string }> = [
  {
    q: "Punjab smart syllabus 2027 kab aaye ga?",
    a: "PECTAA (Punjab Curriculum & Textbook Authority) jab official Smart Syllabus 2027 notification jari karega, us ke mutabiq PaperWala par tamam classes (9th, 10th, 11th, 12th) ke chapters aur pairing scheme update kar diye jayenge.",
  },
  {
    q: "PaperWala par online paper kaise banayen?",
    a: "PaperWala par apni class, subject aur chapters select karen, MCQs, Short aur Long questions choose karen, aur 1 click mein school logo ke sath A4 PDF ya Word (.docx) paper download karen.",
  },
  {
    q: "Kya PaperWala mein Urdu aur English dono medium mein paper ban sakta hai?",
    a: "Ji haan, PaperWala mein English, Urdu Nastaliq aur Bilingual (English + Urdu) teeno formats mein board pattern ke mutabiq paper aur answer key banayi ja sakti hai.",
  },
];

export function getSeoClass(slug: string): SeoClassItem | undefined {
  return SEO_CLASSES.find((c) => c.slug === slug);
}

export function getSeoSubject(slug: string): SeoSubjectItem | undefined {
  return SEO_SUBJECTS.find((s) => s.slug === slug);
}

export function getSeoBoard(slug: string): SeoBoardItem | undefined {
  return SEO_BOARDS.find((b) => b.slug === slug);
}

export function getSyllabusContentForClass(classSlug: string) {
  const map = syllabusContent.classes as Record<string, { summary: string; pairingNote: string }>;
  return {
    lastUpdated: syllabusContent.lastUpdated,
    pectaaNotice: syllabusContent.pectaaNotice,
    ...(map[classSlug] || {
      summary: "TODO_VERIFY: Official PECTAA Smart Syllabus 2027 summary pending.",
      pairingNote: "TODO_VERIFY: Official BISE pairing scheme 2027 pending.",
    }),
  };
}

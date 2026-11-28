export interface UpdatePost {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  author: string;
  category: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
  }>;
  todoVerifyNotes?: string[];
}

/**
 * To add a new update post, copy an object below and append it to UPDATE_POSTS.
 */
export const UPDATE_POSTS: UpdatePost[] = [
  {
    slug: "smart-syllabus-2027-what-changed",
    title: "Smart Syllabus 2027: What Changed",
    description:
      "Latest overview of Punjab Smart Syllabus 2027 (PECTAA) for 9th, 10th, 11th & 12th class, pairing scheme updates, and how teachers can generate papers.",
    datePublished: "2026-11-28",
    dateModified: "2026-11-28",
    author: "PaperWala Editorial Team",
    category: "Punjab Smart Syllabus 2027",
    sections: [
      {
        heading: "1. PECTAA Smart Syllabus 2027 Status",
        paragraphs: [
          "Teachers and students across all 9 Punjab Boards (BISE Lahore, Multan, Faisalabad, Rawalpindi, Gujranwala, Sargodha, Bahawalpur, DG Khan, and Sahiwal) are preparing for the 2027 annual examinations under PECTAA guidelines.",
          "TODO_VERIFY: Insert the official PECTAA Smart Syllabus 2027 notification number, release date, and exact list of included vs excluded chapters once published by PECTAA.",
        ],
      },
      {
        heading: "2. What Teachers Should Prepare Now",
        paragraphs: [
          "While waiting for final unit-by-unit confirmation, schools and academies can continue conducting chapter-wise tests, monthly assessments, and send-up exams using PaperWala's verified question bank.",
          "As soon as official PECTAA changes are confirmed, PaperWala updates the chapter filters and pairing schemes so you can generate aligned MCQs, Short Questions, and Long Questions in 60 seconds.",
        ],
      },
      {
        heading: "3. Bilingual Urdu & English Exam Paper Generation",
        paragraphs: [
          "PaperWala supports English, Urdu (Noto Nastaliq RTL), and Bilingual formats with A/B/C/D shuffled versions, OMR bubble sheets, Word (.docx) export, and 1-page A4 PDF printing.",
        ],
      },
    ],
    todoVerifyNotes: [
      "TODO_VERIFY: Confirm official PECTAA Smart Syllabus 2027 PDF notification date and circular number.",
      "TODO_VERIFY: Confirm exact deleted/included exercises per subject for 9th, 10th, 11th, and 12th class.",
    ],
  },
];

export function getUpdatePost(slug: string): UpdatePost | undefined {
  return UPDATE_POSTS.find((p) => p.slug === slug);
}

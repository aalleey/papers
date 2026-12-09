import type { Metadata } from "next";
import Link from "next/link";
import { LandingShell } from "@/components/seo/LandingShell";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";
import { SEO_CLASSES, SEO_SUBJECTS } from "@/lib/seo/seoData";
import { CLASS_HASHTAGS, GENERAL_HASHTAGS, formatHashtags } from "@/lib/seo/hashtags";

export const metadata: Metadata = {
  title: {
    absolute: "Punjab Pairing Scheme 2027 – 9th to 12th BISE | PaperWala",
  },
  description:
    "Check Punjab Boards Pairing Scheme 2027 for 9th, 10th, 11th & 12th class across all 9 BISE boards. View MCQ, Short & Long marks breakdown on PaperWala.",
  alternates: { canonical: "/pairing-scheme-2027" },
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "PaperWala",
    title: "Punjab Boards Pairing Scheme 2027 – All Classes | PaperWala",
    description:
      "Class-wise 2027 pairing schemes and marks distribution for 9th, 10th, 11th & 12th class across all 9 Punjab BISE boards.",
    url: "/pairing-scheme-2027",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Punjab Boards Pairing Scheme 2027 – All Classes | PaperWala",
    description:
      "Class-wise 2027 pairing schemes and marks distribution for 9th, 10th, 11th & 12th class across all 9 Punjab BISE boards.",
    images: ["/twitter-image"],
  },
};

const faqs = [
  {
    q: "Does the Punjab Pairing Scheme 2027 apply to all 9 Punjab Boards?",
    a: "Yes. All 9 Punjab Boards (Lahore, Multan, Faisalabad, Rawalpindi, Gujranwala, Sargodha, Bahawalpur, DG Khan, and Sahiwal) follow the unified Punjab board paper pattern and pairing scheme.",
  },
  {
    q: "Which classes are included in PaperWala Pairing Scheme 2027?",
    a: "PaperWala covers 9th Class (Matric Part-I), 10th Class (Matric Part-II), 11th Class (1st Year FSc/ICS), and 12th Class (2nd Year FSc/ICS).",
  },
  {
    q: "Can teachers generate board-pattern papers directly from the pairing scheme?",
    a: "Yes. Select any class below or open the PaperWala Paper Generator to automatically build MCQs, Short Questions, and Long Questions matching the board marks breakdown.",
  },
  {
    q: "Pairing scheme 2027 ke mutabiq test paper kaise banayen?",
    a: "Apni class ka pairing scheme page kholen ya Select Questions par click karke subject aur chapters choose karen aur board pattern ke mutabiq A4 PDF ya Word (.docx) paper download karen.",
  },
];

export default function PairingScheme2027HubPage() {
  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Pairing Scheme 2027", url: "/pairing-scheme-2027" },
      ]}
      shareTitle="Punjab Boards Pairing Scheme 2027 – All Classes | PaperWala"
      pagePath="/pairing-scheme-2027"
      hashtags={formatHashtags([...GENERAL_HASHTAGS.slice(0, 6), ...CLASS_HASHTAGS])}
    >
      <FAQPageJsonLd faqs={faqs} />

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs font-extrabold">
          All 9 Punjab BISE Boards &bull; Objective &amp; Subjective Marks Breakdown
        </span>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          Punjab Boards Pairing Scheme 2027 – 9th, 10th, 11th &amp; 12th Class
        </h1>

        <p
          dir="rtl"
          lang="ur"
          className="font-urdu text-lg sm:text-xl font-bold text-indigo-900 bg-indigo-50/70 border border-indigo-200 rounded-2xl px-4 py-3 leading-loose"
        >
          پنجاب بورڈز پیئرنگ سکیم 2027 — نہم، دہم، گیارہویں اور بارہویں کلاس کے تمام مضامین
        </p>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Explore the complete <strong>Punjab Boards Pairing Scheme 2027</strong> for Matric (9th &amp; 10th) and
          Intermediate (11th &amp; 12th) examinations. Choose your class below to view subject-wise MCQs, Short
          Questions, and Long Questions marks distribution and build matching board-pattern exams in seconds.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/select-questions"
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-sm transition-colors"
          >
            Generate Board-Pattern Paper &rarr;
          </Link>
          <Link
            href="/model-papers-2027"
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors"
          >
            Model Papers 2027
          </Link>
          <Link
            href="/punjab-smart-syllabus-2027"
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-400 text-slate-800 font-bold text-sm transition-colors"
          >
            Punjab Smart Syllabus 2027
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          Select Class for Pairing Scheme 2027
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SEO_CLASSES.map((cls) => (
            <div
              key={cls.slug}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-indigo-700 uppercase">{cls.streamLabel}</div>
                <h3 className="text-lg font-black text-slate-900">{cls.label}</h3>
                <p dir="rtl" lang="ur" className="font-urdu text-sm text-slate-600">
                  {cls.urduLabel}
                </p>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <Link
                  href={`/pairing-scheme-2027/${cls.slug}`}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black text-center transition-colors"
                >
                  {cls.label} Pairing Scheme &rarr;
                </Link>
                <Link
                  href={`/punjab-smart-syllabus-2027/${cls.slug}`}
                  className="text-xs font-bold text-emerald-700 hover:underline text-center"
                >
                  {cls.label} Smart Syllabus 2027
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          Standard Subject-Wise Marks Breakdown
        </h2>
        <p className="text-sm text-slate-600">
          Overview of objective and subjective marks across major Punjab Board subjects:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-bold">Subject</th>
                <th className="py-2.5 px-3 font-bold">Total Marks</th>
                <th className="py-2.5 px-3 font-bold">MCQs</th>
                <th className="py-2.5 px-3 font-bold">Short Qs</th>
                <th className="py-2.5 pl-3 font-bold">Long Qs</th>
              </tr>
            </thead>
            <tbody>
              {SEO_SUBJECTS.map((sub) => (
                <tr key={sub.slug} className="border-b border-slate-100">
                  <td className="py-2.5 pr-4 font-bold text-slate-900">
                    {sub.name}{" "}
                    <span dir="rtl" lang="ur" className="font-urdu text-xs font-normal text-slate-500 ml-1">
                      ({sub.urduName})
                    </span>
                  </td>
                  <td className="py-2.5 px-3">{sub.totalMarks}</td>
                  <td className="py-2.5 px-3">{sub.mcqMarks}</td>
                  <td className="py-2.5 px-3">{sub.shortMarks}</td>
                  <td className="py-2.5 pl-3">{sub.longMarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <div key={faq.q} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
              <h3 className="text-sm font-black text-slate-900">{faq.q}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </LandingShell>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { LandingShell } from "@/components/seo/LandingShell";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";
import { SEO_BOARDS, SEO_CLASSES } from "@/lib/seo/seoData";
import { BOARD_HASHTAGS, GENERAL_HASHTAGS, formatHashtags } from "@/lib/seo/hashtags";

export const metadata: Metadata = {
  title: {
    absolute: "Model Papers 2027 – All 9 Punjab BISE Boards | PaperWala",
  },
  description:
    "Generate 2027 board-pattern model papers for all 9 Punjab BISE boards across 9th, 10th, 11th & 12th class with OMR sheets and answer keys on PaperWala.",
  alternates: { canonical: "/model-papers-2027" },
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "PaperWala",
    title: "Punjab Boards Model Papers 2027 – All 9 BISE Boards | PaperWala",
    description:
      "Generate BISE-pattern 2027 model papers with OMR bubble sheets, answer keys, and bilingual Urdu/English formats for 9th, 10th, 11th & 12th class.",
    url: "/model-papers-2027",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Punjab Boards Model Papers 2027 – All 9 BISE Boards | PaperWala",
    description:
      "Generate BISE-pattern 2027 model papers with OMR bubble sheets, answer keys, and bilingual Urdu/English formats.",
    images: ["/twitter-image"],
  },
};

const faqs = [
  {
    q: "Which Punjab Boards are covered in PaperWala Model Papers 2027?",
    a: "All 9 Punjab Boards are covered: BISE Lahore, BISE Multan, BISE Bahawalpur, BISE Faisalabad, BISE Rawalpindi, BISE Gujranwala, BISE Sargodha, BISE DG Khan, and BISE Sahiwal.",
  },
  {
    q: "Which classes have 2027 model papers available?",
    a: "PaperWala provides 2027 model paper generators for 9th Class, 10th Class, 11th Class (1st Year), and 12th Class (2nd Year) across major science and compulsory subjects.",
  },
  {
    q: "Can schools print model papers with OMR bubble sheets and answer keys?",
    a: "Yes. Every model paper generated on PaperWala supports optional OMR bubble sheets, automatic teacher answer keys, shuffled Paper Codes (A/B/C/D), and English, Urdu Nastaliq, or Bilingual layouts.",
  },
  {
    q: "Punjab Boards ke model papers 2027 online kaise banayen?",
    a: "Neeche apna BISE board aur class select karen, subject choose karen, aur 1 click mein A4 PDF ya Word (.docx) format mein board-pattern model paper download karen.",
  },
];

export default function ModelPapers2027HubPage() {
  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Model Papers 2027", url: "/model-papers-2027" },
      ]}
      shareTitle="Punjab Boards Model Papers 2027 – All 9 BISE Boards | PaperWala"
      pagePath="/model-papers-2027"
      hashtags={formatHashtags([...GENERAL_HASHTAGS.slice(0, 5), ...BOARD_HASHTAGS])}
    >
      <FAQPageJsonLd faqs={faqs} />

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
          All 9 Punjab BISE Boards &bull; Matric &amp; Intermediate 2027
        </span>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          Punjab Boards Model Papers 2027 (All 9 BISE Boards)
        </h1>

        <p
          dir="rtl"
          lang="ur"
          className="font-urdu text-lg sm:text-xl font-bold text-emerald-900 bg-emerald-50/70 border border-emerald-200 rounded-2xl px-4 py-3 leading-loose"
        >
          پنجاب کے تمام 9 تعلیمی بورڈز کے ماڈل پیپرز 2027 — نہم، دہم، گیارہویں اور بارہویں کلاس
        </p>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Select your Punjab Board (BISE) and class below to explore <strong>2027 Model Papers</strong>, official exam
          formats, and subject-wise paper generators. Teachers and academies can generate printable A4 PDF and editable
          Word (.docx) papers in English, Urdu Nastaliq, or Bilingual layouts with OMR bubble sheets and answer keys.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/select-questions"
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-sm transition-colors"
          >
            Generate Custom Model Paper &rarr;
          </Link>
          <Link
            href="/pairing-scheme-2027"
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors"
          >
            Pairing Scheme 2027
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
          Browse Model Papers 2027 by Punjab Board &amp; Class
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SEO_BOARDS.map((board) => (
            <div
              key={board.slug}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-black text-slate-900">{board.name}</h3>
                  <span dir="rtl" lang="ur" className="font-urdu text-sm font-bold text-emerald-800">
                    {board.urduName}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Districts: {board.districts}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {SEO_CLASSES.map((cls) => (
                  <Link
                    key={`${board.slug}-${cls.slug}`}
                    href={`/model-papers-2027/${board.slug}/${cls.slug}`}
                    className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-800 hover:text-emerald-800 text-xs font-bold transition-colors text-center"
                  >
                    {cls.label} &rarr;
                  </Link>
                ))}
              </div>
            </div>
          ))}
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

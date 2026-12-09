import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LandingShell } from "@/components/seo/LandingShell";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";
import {
  SEO_CLASSES,
  SEO_SUBJECTS,
  getSeoClass,
  getSeoSubject,
} from "@/lib/seo/seoData";
import { CLASS_HASHTAGS, GENERAL_HASHTAGS, formatHashtags } from "@/lib/seo/hashtags";

export async function generateStaticParams() {
  const params: Array<{ class: string; subject: string }> = [];
  for (const cls of SEO_CLASSES) {
    for (const sub of SEO_SUBJECTS) {
      if (sub.classes.includes(cls.number)) {
        params.push({ class: cls.slug, subject: sub.slug });
      }
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ class: string; subject: string }>;
}): Promise<Metadata> {
  const { class: classSlug, subject: subjectSlug } = await params;
  const cls = getSeoClass(classSlug);
  const sub = getSeoSubject(subjectSlug);
  if (!cls || !sub) return { title: "Not Found" };

  return {
    title: { absolute: `${cls.label} ${sub.name} Paper Generator | PaperWala` },
    description: `Generate ${cls.label} ${sub.name} MCQs, Short & Long exam papers online in Urdu & English. Print 1-page A4 PDF or Word (.docx) on PaperWala.`,
    alternates: { canonical: `/paper-generator/${cls.slug}/${sub.slug}` },
  };
}

export default async function SubjectPaperGeneratorPage({
  params,
}: {
  params: Promise<{ class: string; subject: string }>;
}) {
  const { class: classSlug, subject: subjectSlug } = await params;
  const cls = getSeoClass(classSlug);
  const sub = getSeoSubject(subjectSlug);
  if (!cls || !sub || !sub.classes.includes(cls.number)) notFound();

  const faqs = [
    {
      q: `How do I create a ${cls.label} ${sub.name} paper on PaperWala?`,
      a: `Click 'Generate paper from this syllabus' below, choose your ${cls.label} ${sub.name} chapters, select MCQs, short questions, and long questions, and print or download Word (.docx).`,
    },
    {
      q: `Can I add my school logo to ${cls.label} ${sub.name} papers?`,
      a: `Yes, PaperWala lets you save your school or academy name, logo, watermark, and paper instructions in your profile template.`,
    },
    {
      q: `Are ${cls.label} ${sub.name} MCQs available with answer keys?`,
      a: `Yes, every MCQ test includes an optional OMR bubble sheet and an automatic teacher answer key.`,
    },
    {
      q: `${cls.label} ${sub.name} ka paper Urdu aur English dono mein ban sakta hai?`,
      a: `Ji haan, PaperWala par aap English, Urdu Nastaliq aur Bilingual format mein paper bana sakte hain.`,
    },
  ];

  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Paper Generator", url: "/paper-generator" },
        { name: `${cls.label} ${sub.name}`, url: `/paper-generator/${cls.slug}/${sub.slug}` },
      ]}
      shareTitle={`${cls.label} ${sub.name} Paper Generator – PaperWala`}
      pagePath={`/paper-generator/${cls.slug}/${sub.slug}`}
      hashtags={formatHashtags([...GENERAL_HASHTAGS.slice(0, 6), ...CLASS_HASHTAGS])}
    >
      <FAQPageJsonLd faqs={faqs} />

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
          {cls.label} &bull; {sub.name} &bull; {sub.totalMarks} Marks Board Pattern
        </span>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          {cls.label} {sub.name} Online Paper Generator
        </h1>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Build chapter-wise, half-book, and full-book <strong>{cls.label} {sub.name}</strong> exam papers in 60
          seconds. PaperWala formats your paper according to Punjab Board (BISE) &amp; FBISE standards with{" "}
          {sub.mcqMarks} marks MCQs, {sub.shortMarks} marks Short Questions, and {sub.longMarks} marks Long Questions.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link
            href={`/select-questions?class=${cls.number}&subject=${sub.slug}`}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-sm"
          >
            Generate paper from this syllabus &rarr;
          </Link>
          <Link
            href={`/punjab-smart-syllabus-2027/${cls.slug}/${sub.slug}`}
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm"
          >
            View {cls.label} {sub.name} Smart Syllabus 2027
          </Link>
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

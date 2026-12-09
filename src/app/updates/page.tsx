import type { Metadata } from "next";
import Link from "next/link";
import { LandingShell } from "@/components/seo/LandingShell";
import { UPDATE_POSTS } from "@/lib/seo/updates-data";
import { GENERAL_HASHTAGS, formatHashtags } from "@/lib/seo/hashtags";

export const metadata: Metadata = {
  title: { absolute: "Punjab Smart Syllabus 2027 & Board Exam News | PaperWala" },
  description:
    "Latest updates on Punjab Smart Syllabus 2027 (PECTAA), BISE pairing schemes, model papers, and PaperWala online exam generator features.",
  alternates: { canonical: "/updates" },
};

export default function UpdatesIndexPage() {
  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Updates", url: "/updates" },
      ]}
      shareTitle="PaperWala Updates – Punjab Smart Syllabus 2027"
      pagePath="/updates"
      hashtags={formatHashtags(GENERAL_HASHTAGS)}
    >
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4 shadow-xs">
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
          PaperWala Updates &amp; Board Exam News
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Official notifications, PECTAA Smart Syllabus 2027 summaries, and pairing scheme updates for Pakistani teachers and students.
        </p>
      </section>

      <section className="grid gap-4">
        {UPDATE_POSTS.map((post) => (
          <article
            key={post.slug}
            className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-2xs"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-700">
              <span>{post.category}</span>
              <span>&bull;</span>
              <time dateTime={post.dateModified}>Last updated: {post.dateModified}</time>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              <Link href={`/updates/${post.slug}`} className="hover:text-emerald-700 hover:underline">
                {post.title}
              </Link>
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{post.description}</p>
            <Link
              href={`/updates/${post.slug}`}
              className="inline-block text-xs font-extrabold text-emerald-700 hover:underline"
            >
              Read full update &rarr;
            </Link>
          </article>
        ))}
      </section>
    </LandingShell>
  );
}

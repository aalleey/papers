import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LandingShell } from "@/components/seo/LandingShell";
import { ArticleJsonLd } from "@/components/seo/JsonLd";
import { UPDATE_POSTS, getUpdatePost } from "@/lib/seo/updates-data";
import { GENERAL_HASHTAGS, formatHashtags } from "@/lib/seo/hashtags";

export async function generateStaticParams() {
  return UPDATE_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getUpdatePost(slug);
  if (!post) return { title: "Not Found" };

  const metaTitle =
    post.title.length <= 48
      ? `${post.title} | PaperWala`
      : `${post.title.slice(0, 45).replace(/\s+\S*$/, "")} | PaperWala`;
  const metaDescription =
    post.description.length <= 155
      ? post.description
      : `${post.description.slice(0, 152).replace(/\s+\S*$/, "")}...`;

  return {
    title: { absolute: metaTitle },
    description: metaDescription,
    alternates: { canonical: `/updates/${post.slug}` },
  };
}

export default async function UpdatePostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getUpdatePost(slug);
  if (!post) notFound();

  return (
    <LandingShell
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Updates", url: "/updates" },
        { name: post.title, url: `/updates/${post.slug}` },
      ]}
      shareTitle={post.title}
      pagePath={`/updates/${post.slug}`}
      hashtags={formatHashtags(GENERAL_HASHTAGS)}
    >
      <ArticleJsonLd
        headline={post.title}
        description={post.description}
        url={`/updates/${post.slug}`}
        datePublished={post.datePublished}
        dateModified={post.dateModified}
        authorName={post.author}
      />

      <article className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="space-y-2 border-b border-slate-200 pb-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-700">
            <span>{post.category}</span>
            <span>&bull;</span>
            <time dateTime={post.dateModified}>Last updated: {post.dateModified}</time>
            <span>&bull;</span>
            <span>{post.author}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
            {post.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">{post.description}</p>
        </div>

        <div className="space-y-6">
          {post.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900">{sec.heading}</h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-sm text-slate-700 leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-3">
          <Link
            href="/select-questions"
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm"
          >
            Generate paper from this syllabus &rarr;
          </Link>
          <Link
            href="/punjab-smart-syllabus-2027"
            className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm"
          >
            Punjab Smart Syllabus 2027 Hub
          </Link>
        </div>
      </article>
    </LandingShell>
  );
}

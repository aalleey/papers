import { MetadataRoute } from "next";
import { SEO_LANDINGS } from "@/lib/seo-landings";
import { getNotesCatalog } from "@/lib/notes";
import { SMART_SYLLABUS_SUBJECTS } from "@/lib/smart-syllabus";
import { SEO_BOARDS, SEO_CLASSES, SEO_SUBJECTS } from "@/lib/seo/seoData";
import { getAllGuessPaperParams } from "@/lib/seo/guess-papers-2027";
import { UPDATE_POSTS } from "@/lib/seo/updates-data";
import { SITE_URL } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;
  const ogImage = `${baseUrl}/opengraph-image`;

  const notesRoutes: Array<{
    path: string;
    changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
    priority: number;
    lastModified?: Date;
  }> = [{ path: "/notes", changeFrequency: "daily", priority: 0.92 }];

  try {
    const catalog = await getNotesCatalog();
    for (const cls of catalog.classes) {
      for (const subj of cls.subjects) {
        notesRoutes.push({
          path: `/notes/${subj.classSlug}/${subj.slug}`,
          changeFrequency: "weekly",
          priority: 0.88,
        });
        for (const ch of subj.chapters) {
          notesRoutes.push({
            path: `/notes/${ch.classSlug}/${ch.subjectSlug}/${ch.slug}`,
            changeFrequency: "weekly",
            priority: 0.85,
          });
        }
      }
    }
  } catch (err) {
    console.error("Failed to build dynamic /notes sitemap routes:", err);
  }

  const routes: Array<{
    path: string;
    changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
    priority: number;
    lastModified?: Date;
  }> = [
    { path: "", changeFrequency: "daily", priority: 1.0 },
    { path: "/select-questions", changeFrequency: "daily", priority: 0.95 },
    { path: "/quick-paper", changeFrequency: "daily", priority: 0.95 },
    { path: "/paper-maker", changeFrequency: "weekly", priority: 0.9 },
    { path: "/punjab-smart-syllabus-2027", changeFrequency: "daily", priority: 0.96 },
    { path: "/guess-papers-2027", changeFrequency: "weekly", priority: 0.94 },
    { path: "/model-papers-2027", changeFrequency: "weekly", priority: 0.92 },
    { path: "/pairing-scheme-2027", changeFrequency: "weekly", priority: 0.93 },
    { path: "/paper-generator", changeFrequency: "weekly", priority: 0.94 },
    { path: "/updates", changeFrequency: "daily", priority: 0.9 },
    ...getAllGuessPaperParams().map((p) => ({
      path: `/guess-papers-2027/${p.class}/${p.subject}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...SEO_CLASSES.map((c) => ({
      path: `/punjab-smart-syllabus-2027/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.93,
    })),
    ...SEO_CLASSES.flatMap((c) =>
      SEO_SUBJECTS.filter((s) => s.classes.includes(c.number)).map((s) => ({
        path: `/punjab-smart-syllabus-2027/${c.slug}/${s.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.9,
      }))
    ),
    ...SEO_BOARDS.flatMap((b) =>
      SEO_CLASSES.map((c) => ({
        path: `/model-papers-2027/${b.slug}/${c.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.88,
      }))
    ),
    ...SEO_CLASSES.flatMap((c) =>
      SEO_SUBJECTS.filter((s) => s.classes.includes(c.number)).map((s) => ({
        path: `/paper-generator/${c.slug}/${s.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.89,
      }))
    ),
    ...SEO_CLASSES.map((c) => ({
      path: `/pairing-scheme-2027/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.91,
    })),
    ...UPDATE_POSTS.map((p) => ({
      path: `/updates/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.88,
      ...(p.dateModified || p.datePublished
        ? { lastModified: new Date(p.dateModified || p.datePublished) }
        : {}),
    })),
    { path: "/smart-syllabus", changeFrequency: "daily", priority: 0.95 },
    { path: "/e-sheet", changeFrequency: "weekly", priority: 0.94 },
    { path: "/e-sheet/institute", changeFrequency: "weekly", priority: 0.90 },
    ...SMART_SYLLABUS_SUBJECTS.map((s) => ({
      path: `/smart-syllabus/${s.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.92,
    })),
    { path: "/pricing", changeFrequency: "weekly", priority: 0.85 },
    { path: "/about", changeFrequency: "monthly", priority: 0.65 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.65 },
    { path: "/privacy-policy", changeFrequency: "monthly", priority: 0.55 },
    { path: "/terms", changeFrequency: "monthly", priority: 0.55 },
    ...SEO_LANDINGS.map((l) => ({
      path: `/paper-maker/${l.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...notesRoutes,
  ];

  const seenPaths = new Set<string>();
  const uniqueRoutes = routes.filter((route) => {
    if (seenPaths.has(route.path)) return false;
    seenPaths.add(route.path);
    return true;
  });

  return uniqueRoutes.map((route) => {
    const fullUrl = `${baseUrl}${route.path}`;
    return {
      url: fullUrl,
      ...(route.lastModified ? { lastModified: route.lastModified } : {}),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      images: [ogImage],
    };
  });
}

import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

const requiredFiles = [
  "src/components/seo/JsonLd.tsx",
  "src/components/seo/ShareAndChannelBar.tsx",
  "src/components/seo/LandingShell.tsx",
  "src/lib/seo/hashtags.ts",
  "src/lib/seo/seoData.ts",
  "src/lib/seo/syllabus-content.json",
  "src/lib/seo/updates-data.ts",
  "src/app/punjab-smart-syllabus-2027/page.tsx",
  "src/app/punjab-smart-syllabus-2027/[class]/page.tsx",
  "src/app/punjab-smart-syllabus-2027/[class]/[subject]/page.tsx",
  "src/app/model-papers-2027/[board]/[class]/page.tsx",
  "src/app/paper-generator/page.tsx",
  "src/app/paper-generator/[class]/[subject]/page.tsx",
  "src/app/pairing-scheme-2027/[class]/page.tsx",
  "src/app/updates/page.tsx",
  "src/app/updates/[slug]/page.tsx",
];

for (const rel of requiredFiles) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing required SEO file: ${rel}`);
  }
}

const pageFiles = requiredFiles.filter((f) => f.endsWith("page.tsx"));
for (const rel of pageFiles) {
  const content = fs.readFileSync(path.join(root, rel), "utf8");
  if (!content.includes("<h1")) errors.push(`Missing <h1> in ${rel}`);
  if (!content.includes("alternates:") || !content.includes("canonical:")) {
    errors.push(`Missing canonical metadata in ${rel}`);
  }
  if (/noindex/i.test(content)) {
    errors.push(`Unexpected noindex in public SEO page ${rel}`);
  }
}

if (errors.length > 0) {
  console.error("SEO Audit FAILED:\n" + errors.map((e) => " - " + e).join("\n"));
  process.exit(1);
}

console.log(`PASS: SEO audit verified ${requiredFiles.length} files (${pageFiles.length} public landing pages).`);

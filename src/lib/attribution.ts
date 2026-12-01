import type { AcquisitionInfo, AcquisitionSource } from "./types";

const ATTRIBUTION_STORAGE_KEY = "pw_attribution_v1";
const ATTRIBUTION_COOKIE_NAME = "pw_attr";

function titleCaseSlug(slug: string): string {
  return decodeURIComponent(slug)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

/**
 * Best-effort extraction of class/subject intent from PaperWala SEO landing URLs.
 * Examples:
 *  - /paper-generator/class-10/computer-science
 *  - /punjab-smart-syllabus-2027/class-9/physics
 *  - /notes/class-10/biology
 *  - /paper-maker/9th-class-mathematics
 */
export function parseIntentFromPath(pathname: string): {
  inferredClass: string | null;
  inferredSubject: string | null;
} {
  const clean = (pathname || "").split("?")[0].replace(/\/+$/, "");
  if (!clean || clean === "/") {
    return { inferredClass: null, inferredSubject: null };
  }

  const segments = clean.split("/").filter(Boolean);

  // /paper-generator/[class]/[subject], /punjab-smart-syllabus-2027/[class]/[subject], /notes/[class]/[subject]
  if (
    segments.length >= 2 &&
    ["paper-generator", "punjab-smart-syllabus-2027", "notes"].includes(segments[0])
  ) {
    return {
      inferredClass: segments[1] ? titleCaseSlug(segments[1]) : null,
      inferredSubject: segments[2] ? titleCaseSlug(segments[2]) : null,
    };
  }

  // /model-papers-2027/[board]/[class]
  if (segments.length >= 3 && segments[0] === "model-papers-2027") {
    return {
      inferredClass: titleCaseSlug(segments[2]),
      inferredSubject: null,
    };
  }

  // /pairing-scheme-2027/[class]
  if (segments.length >= 2 && segments[0] === "pairing-scheme-2027") {
    return {
      inferredClass: titleCaseSlug(segments[1]),
      inferredSubject: null,
    };
  }

  // /paper-maker/[slug] or /smart-syllabus/[slug]
  if (segments.length >= 2 && ["paper-maker", "smart-syllabus"].includes(segments[0])) {
    const slug = segments[1].toLowerCase();
    const classMatch = slug.match(/\b(9th|10th|11th|12th|1st-year|2nd-year|class-\d+)\b/i);
    const subjectKeywords = [
      "computer-science",
      "computer",
      "mathematics",
      "math",
      "physics",
      "chemistry",
      "biology",
      "english",
      "urdu",
      "islamiat",
      "pak-studies",
      "pakistan-studies",
      "tarjuma-tul-quran",
    ];
    const matchedSubject = subjectKeywords.find((kw) => slug.includes(kw));
    return {
      inferredClass: classMatch ? titleCaseSlug(classMatch[0]) : null,
      inferredSubject: matchedSubject ? titleCaseSlug(matchedSubject) : null,
    };
  }

  return { inferredClass: null, inferredSubject: null };
}

function detectSource(
  referrer: string,
  utmSource: string | null,
  utmMedium: string | null,
  gclid: string | null
): AcquisitionSource {
  const src = (utmSource || "").toLowerCase();
  const med = (utmMedium || "").toLowerCase();
  const ref = (referrer || "").toLowerCase();

  if (gclid || (src === "google" && ["cpc", "ppc", "paid", "adwords", "ads"].includes(med))) {
    return "google_ads";
  }

  if (src === "google" || /^https?:\/\/([a-z0-9-]+\.)?google\.[a-z.]+(\/|$)/i.test(ref)) {
    return "google_organic";
  }

  if (src.includes("whatsapp") || src === "wa" || ref.includes("whatsapp.com") || ref.includes("wa.me")) {
    return "whatsapp";
  }

  if (
    src.includes("facebook") ||
    src === "fb" ||
    src === "ig" ||
    src.includes("instagram") ||
    ref.includes("facebook.com") ||
    ref.includes("fb.com") ||
    ref.includes("instagram.com")
  ) {
    return "facebook";
  }

  if (src.includes("youtube") || src === "yt" || ref.includes("youtube.com") || ref.includes("youtu.be")) {
    return "youtube";
  }

  if (ref && typeof window !== "undefined") {
    try {
      const refHost = new URL(referrer).hostname;
      if (refHost && refHost !== window.location.hostname) {
        return "referral";
      }
    } catch {
      // ignore malformed referrer
    }
  }

  return "direct";
}

function isStrongerSource(incoming: AcquisitionSource, existing?: AcquisitionSource): boolean {
  if (!existing) return true;
  if (existing === "direct" && incoming !== "direct") return true;
  if (existing === "referral" && (incoming === "google_organic" || incoming === "google_ads")) {
    return true;
  }
  return false;
}

/**
 * Captures first-touch acquisition metadata in localStorage + first-party cookie.
 * Upgrades a prior "direct" visit if a subsequent visit arrives from Google/Ads/UTM.
 */
export function captureAttributionFromWindow(): AcquisitionInfo | null {
  if (typeof window === "undefined") return null;

  try {
    const existing = getStoredAttribution();
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source");
    const utmMedium = params.get("utm_medium");
    const utmCampaign = params.get("utm_campaign");
    const utmTerm = params.get("utm_term") || params.get("q");
    const gclid = params.get("gclid");
    const referrer = document.referrer || "";
    const pathname = window.location.pathname || "/";

    const detectedSource = detectSource(referrer, utmSource, utmMedium, gclid);
    const intent = parseIntentFromPath(pathname);

    if (existing) {
      const shouldUpgradeSource = isStrongerSource(detectedSource, existing.source);
      const shouldFillIntent =
        (!existing.inferredSubject && intent.inferredSubject) ||
        (!existing.inferredClass && intent.inferredClass);

      if (!shouldUpgradeSource && !shouldFillIntent) {
        return existing;
      }

      const merged: AcquisitionInfo = {
        ...existing,
        ...(shouldUpgradeSource
          ? {
              source: detectedSource,
              referrer: referrer || existing.referrer || null,
              utmSource: utmSource || existing.utmSource || null,
              utmMedium: utmMedium || existing.utmMedium || null,
              utmCampaign: utmCampaign || existing.utmCampaign || null,
              utmTerm: utmTerm || existing.utmTerm || null,
              gclid: gclid || existing.gclid || null,
            }
          : {}),
        inferredClass: existing.inferredClass || intent.inferredClass || null,
        inferredSubject: existing.inferredSubject || intent.inferredSubject || null,
      };
      persistAttribution(merged);
      return merged;
    }

    const fresh: AcquisitionInfo = {
      source: detectedSource,
      referrer: referrer || null,
      landingPath: pathname,
      utmSource: utmSource || null,
      utmMedium: utmMedium || null,
      utmCampaign: utmCampaign || null,
      utmTerm: utmTerm || null,
      gclid: gclid || null,
      inferredClass: intent.inferredClass,
      inferredSubject: intent.inferredSubject,
      firstSeenAt: new Date().toISOString(),
    };

    persistAttribution(fresh);
    return fresh;
  } catch {
    return null;
  }
}

function persistAttribution(info: AcquisitionInfo): void {
  try {
    const serialized = JSON.stringify(info);
    window.localStorage.setItem(ATTRIBUTION_STORAGE_KEY, serialized);
    document.cookie = `${ATTRIBUTION_COOKIE_NAME}=${encodeURIComponent(serialized)}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export function getStoredAttribution(): AcquisitionInfo | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AcquisitionInfo;
      if (parsed && parsed.source) return parsed;
    }
    const cookieMatch = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${ATTRIBUTION_COOKIE_NAME}=`));
    if (cookieMatch) {
      const val = decodeURIComponent(cookieMatch.split("=").slice(1).join("="));
      const parsed = JSON.parse(val) as AcquisitionInfo;
      if (parsed && parsed.source) return parsed;
    }
  } catch {
    // ignore parse errors
  }
  return null;
}

export function formatAcquisitionSourceLabel(source?: AcquisitionSource | null): string {
  switch (source) {
    case "google_organic":
      return "Google Search";
    case "google_ads":
      return "Google Ads";
    case "whatsapp":
      return "WhatsApp";
    case "facebook":
      return "Facebook / IG";
    case "youtube":
      return "YouTube";
    case "referral":
      return "Referral";
    default:
      return "Direct";
  }
}

export function isGoogleAcquisition(info?: AcquisitionInfo | null): boolean {
  return info?.source === "google_organic" || info?.source === "google_ads";
}

import { isPaidSubscriber, type ClientUser } from "./types";

export type MonetizationMode = "hybrid" | "ads" | "subscription";

export function parseMonetizationMode(raw?: string | null): MonetizationMode {
  const val = (raw || "").trim().toLowerCase();
  if (val === "ads" || val === "subscription" || val === "hybrid") {
    return val;
  }
  return "hybrid";
}

export const MONETIZATION_MODE: MonetizationMode = parseMonetizationMode(
  process.env.NEXT_PUBLIC_MONETIZATION_MODE
);

export const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || "ca-pub-3193082620179473";

export const ADSENSE_SLOTS = {
  banner: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BANNER?.trim() || "",
  inArticle: process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE?.trim() || "",
  editor: process.env.NEXT_PUBLIC_ADSENSE_SLOT_EDITOR?.trim() || "",
} as const;

export type AdSlotKey = keyof typeof ADSENSE_SLOTS;

/**
 * Returns true only when strict subscription paywalls are enforced.
 * In "hybrid" (default) and "ads" modes, paper making, board blueprints,
 * PDF/Print, Word (.docx), Answer Keys, and OMR sheets are 100% free.
 */
export function isPaywallEnabled(
  mode: MonetizationMode = MONETIZATION_MODE
): boolean {
  return mode === "subscription";
}

/**
 * Guests can browse questions, generate board blueprints, edit papers,
 * print/PDF, and export Word (.docx) without logging in when paywall is off.
 */
export function allowsGuestPaperMaking(
  mode: MonetizationMode = MONETIZATION_MODE
): boolean {
  return !isPaywallEnabled(mode);
}

/**
 * Determines whether Google AdSense ad slots should render for this user.
 * Never shows ads to admins, in "subscription"-only mode, or to paid "Ad-Free"
 * subscribers in "hybrid" mode.
 */
export function shouldShowAds(
  client?: ClientUser | null,
  isAdmin?: boolean,
  mode: MonetizationMode = MONETIZATION_MODE
): boolean {
  if (mode === "subscription") return false;
  if (isAdmin) return false;
  if (mode === "hybrid" && isPaidSubscriber(client)) {
    return false;
  }
  return true;
}

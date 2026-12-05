import {
  ClientUser,
  FREE_TRIAL_PAPER_CREDITS,
  isPaidSubscriber,
  isTrialExpired,
} from "./types";

export type LeadTemperature =
  | "converted"
  | "hot"
  | "warm"
  | "expired"
  | "new"
  | "pending_payment";

export interface LeadStatusSummary {
  temperature: LeadTemperature;
  label: string;
  demoPapersUsed: number;
  badgeClass: string;
}

/**
 * Normalizes a Pakistani mobile number (or email-field mobile) into international WhatsApp digits (e.g. 923001234567).
 * Returns null if no valid phone number is found.
 */
export function extractWhatsAppDigits(client: ClientUser): string | null {
  const candidates = [client.phone, client.email].filter(
    (v): v is string => typeof v === "string" && v.trim().length > 0
  );

  for (const raw of candidates) {
    if (raw.includes("@")) continue;
    const digits = raw.replace(/\D/g, "");
    if (digits.startsWith("0092") && digits.length >= 14) {
      return `92${digits.slice(4, 14)}`;
    }
    if (digits.startsWith("92") && digits.length === 12) {
      return digits;
    }
    if (digits.startsWith("03") && digits.length === 11) {
      return `92${digits.slice(1)}`;
    }
    if (digits.startsWith("3") && digits.length === 10) {
      return `92${digits}`;
    }
  }

  return null;
}

export function getLeadStatusSummary(client: ClientUser): LeadStatusSummary {
  if (isPaidSubscriber(client)) {
    return {
      temperature: "converted",
      label: "Paid Active",
      demoPapersUsed: client.paperStats?.totalPapers ?? 0,
      badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    };
  }

  if (client.subscription?.status === "pending_verification") {
    return {
      temperature: "pending_payment",
      label: "Pending Payment",
      demoPapersUsed: client.paperStats?.totalPapers ?? 0,
      badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    };
  }

  const remaining = Math.max(0, client.subscription?.paperCredits ?? 0);
  const demoUsedByCredits = Math.max(0, FREE_TRIAL_PAPER_CREDITS - remaining);
  const demoUsed = Math.max(demoUsedByCredits, client.paperStats?.totalPapers ?? 0);

  if (demoUsed >= FREE_TRIAL_PAPER_CREDITS) {
    return {
      temperature: "hot",
      label: `Hot Lead (${demoUsed}/${FREE_TRIAL_PAPER_CREDITS} Demo)`,
      demoPapersUsed: demoUsed,
      badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    };
  }

  if (demoUsed >= 1) {
    return {
      temperature: "warm",
      label: `Warm (${demoUsed}/${FREE_TRIAL_PAPER_CREDITS} Demo)`,
      demoPapersUsed: demoUsed,
      badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
    };
  }

  if (isTrialExpired(client)) {
    return {
      temperature: "expired",
      label: "Trial Expired",
      demoPapersUsed: demoUsed,
      badgeClass: "bg-slate-200 text-slate-700 border-slate-300",
    };
  }

  return {
    temperature: "new",
    label: `New Trial (0/${FREE_TRIAL_PAPER_CREDITS} Demo)`,
    demoPapersUsed: 0,
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
  };
}

/**
 * Generates a polite, stage-aware WhatsApp follow-up message tailored to Pakistani educators.
 */
export function buildLeadWhatsAppMessage(client: ClientUser): string {
  const name = client.fullName?.trim() || "Sir/Madam";
  const academy =
    client.academyName &&
    client.academyName !== "My Academy" &&
    client.academyName !== "My School / Academy"
      ? client.academyName.trim()
      : null;
  const subjectHint =
    client.acquisition?.inferredSubject ||
    client.paperStats?.topSubjects?.[0]?.subject ||
    null;
  const status = getLeadStatusSummary(client);

  if (status.temperature === "hot" || status.temperature === "warm") {
    return `Assalam-o-Alaikum ${name}! Hope you liked the${
      subjectHint ? ` ${subjectHint}` : ""
    } sample paper you created${
      academy ? ` for ${academy}` : ""
    } on PaperWala. Would you like to remove the demo watermark and unlock editable Word (.docx), Answer Keys & unlimited papers? Plans start at just Rs. 500/subject or Rs. 1,000/month (all classes & subjects) with instant 2-minute activation.`;
  }

  if (status.temperature === "pending_payment") {
    return `Assalam-o-Alaikum ${name}! Thank you for registering on PaperWala${
      academy ? ` (${academy})` : ""
    }. Please send your payment screenshot here whenever ready so I can activate your account immediately.`;
  }

  if (status.temperature === "expired") {
    return `Assalam-o-Alaikum ${name}! Your PaperWala free demo trial${
      academy ? ` for ${academy}` : ""
    } has ended. Whenever you have upcoming class tests or exams, reply here and I will activate your account in 2 minutes (Rs. 500/subject or Rs. 1,000/month all papers).`;
  }

  // New trial, 0 demo papers used yet
  return `Assalam-o-Alaikum ${name}! Welcome to PaperWala${
    academy ? ` (${academy})` : ""
  }. You have 1 free sample paper ready in your account across all classes & subjects${
    subjectHint ? ` (including ${subjectHint})` : ""
  } — you can even add your own school/academy header! Need a quick 1-minute guide to generate your first paper?`;
}

export function buildLeadWhatsAppUrl(client: ClientUser): string | null {
  const digits = extractWhatsAppDigits(client);
  if (!digits) return null;
  const msg = buildLeadWhatsAppMessage(client);
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

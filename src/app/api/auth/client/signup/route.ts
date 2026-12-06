import { NextRequest, NextResponse } from "next/server";
import { createClientSession } from "@/lib/auth";
import {
  AcquisitionInfo,
  SubscriptionPlanId,
  getTrialPermissions,
} from "@/lib/types";
import { sendWelcomeEmail } from "@/lib/email";
import { db } from "@/lib/db";
import { isServerPaywallEnabled } from "@/lib/site-settings";

function sanitizeAcquisition(raw: unknown): AcquisitionInfo | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const validSources = new Set([
    "google_organic",
    "google_ads",
    "facebook",
    "youtube",
    "whatsapp",
    "referral",
    "direct",
  ]);
  const source =
    typeof obj.source === "string" && validSources.has(obj.source)
      ? (obj.source as AcquisitionInfo["source"])
      : "direct";

  const str = (v: unknown, max = 250): string | null =>
    typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;

  return {
    source,
    referrer: str(obj.referrer, 400),
    landingPath: str(obj.landingPath, 250),
    utmSource: str(obj.utmSource, 100),
    utmMedium: str(obj.utmMedium, 100),
    utmCampaign: str(obj.utmCampaign, 150),
    utmTerm: str(obj.utmTerm, 150),
    gclid: str(obj.gclid, 150),
    inferredClass: str(obj.inferredClass, 80),
    inferredSubject: str(obj.inferredSubject, 100),
    firstSeenAt: str(obj.firstSeenAt, 60) || new Date().toISOString(),
  };
}

function extractPhoneIfMobile(emailOrPhone: string): string | null {
  const digits = emailOrPhone.replace(/\D/g, "");
  if (
    (digits.startsWith("03") && digits.length === 11) ||
    (digits.startsWith("923") && digits.length === 12) ||
    (digits.startsWith("3") && digits.length === 10)
  ) {
    return emailOrPhone.trim();
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      email,
      fullName,
      academyName,
      phone,
      password,
      planId,
      mode,
      requestedSubjectIds,
      acquisition: rawAcquisition,
    } = body;

    if (!email || !fullName) {
      return NextResponse.json({ error: "Name and Email are required." }, { status: 400 });
    }

    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    // Check if account already exists by email or phone
    const existing = await db.getClientByEmailOrPhone(String(email).trim());
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email or phone already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    const acquisition = sanitizeAcquisition(rawAcquisition) || {
      source: "direct",
      landingPath: "/register",
      firstSeenAt: new Date().toISOString(),
    };

    const resolvedPhone =
      (typeof phone === "string" && phone.trim()) ||
      extractPhoneIfMobile(String(email).trim()) ||
      null;

    const isTrialSignup =
      mode === "trial" ||
      planId === "free" ||
      planId === "trial" ||
      (!mode && !planId);

    if (isTrialSignup) {
      const trialSub = getTrialPermissions();
      const paywallEnabled = await isServerPaywallEnabled();
      const freeSub = paywallEnabled
        ? trialSub
        : {
            ...trialSub,
            status: "active" as const,
            planId: "free" as const,
            planName: "Free Educator (Ad-Supported)",
            expiresAt: null,
            paperCredits: 999999,
            canAccessAllClasses: true,
            canUnlimitedExport: true,
            canCustomBranding: true,
            canAutoBoardPattern: true,
          };
      const client = await createClientSession({
        email: String(email).trim(),
        fullName: String(fullName).trim(),
        academyName: academyName || "My Academy",
        phone: resolvedPhone,
        password: password || null,
        planId: "free",
        subscription: freeSub,
        acquisition,
        leadFollowUp: {
          stage: "new",
          contactCount: 0,
          lastContactedAt: null,
        },
        isVerified: true,
      });

      try {
        await sendWelcomeEmail(client);
      } catch (emailErr) {
        console.warn("Failed to dispatch welcome email:", emailErr);
      }

      return NextResponse.json({
        success: true,
        client,
        requireVerification: false,
        isTrial: true,
      });
    }

    const normalizedPlan: SubscriptionPlanId =
      planId === "per_subject" ? "per_subject" : (planId as SubscriptionPlanId) || "monthly";
    const cleanSubjectIds: string[] = Array.isArray(requestedSubjectIds)
      ? Array.from(
          new Set(
            requestedSubjectIds
              .map((v: unknown) => String(v || "").trim())
              .filter(Boolean)
          )
        )
      : [];

    const client = await createClientSession({
      email: String(email).trim(),
      fullName: String(fullName).trim(),
      academyName: academyName || "My Academy",
      phone: resolvedPhone,
      password: password || null,
      planId: normalizedPlan,
      subscription: {
        status: "pending_verification",
        ...(normalizedPlan === "per_subject"
          ? {
              canAccessAllClasses: false,
              allowedClassIds: [],
              allowedSubjectIds: cleanSubjectIds,
            }
          : {}),
      },
      acquisition,
      leadFollowUp: {
        stage: "new",
        contactCount: 0,
        lastContactedAt: null,
      },
      isVerified: false,
    });

    // Send Welcome Email to the newly registered educator
    try {
      await sendWelcomeEmail(client);
    } catch (emailErr) {
      console.warn("Failed to dispatch welcome email:", emailErr);
    }

    return NextResponse.json({
      success: true,
      client,
      requireVerification: true,
      isTrial: false,
    });
  } catch {
    return NextResponse.json({ error: "Failed to sign up" }, { status: 500 });
  }
}

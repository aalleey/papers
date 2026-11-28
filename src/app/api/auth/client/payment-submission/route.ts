import { NextRequest, NextResponse } from "next/server";
import { getCurrentClient } from "@/lib/auth";
import { db } from "@/lib/db";
import { PaymentSubmission, SubscriptionPlanId } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const client = await getCurrentClient();
    if (!client) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const body = await req.json();
    const {
      transactionRef,
      senderPhone,
      senderName,
      amount,
      planRequested,
      requestedSubjectIds,
      requestedSubjectLabels,
      notes,
    } = body;

    const normalizedPlan: SubscriptionPlanId =
      planRequested === "per_subject" ? "per_subject" : (planRequested as SubscriptionPlanId) || "monthly";
    const cleanSubjectIds: string[] = Array.isArray(requestedSubjectIds)
      ? Array.from(
          new Set(
            requestedSubjectIds
              .map((v: unknown) => String(v || "").trim())
              .filter(Boolean)
          )
        )
      : [];
    const cleanSubjectLabels: string[] = Array.isArray(requestedSubjectLabels)
      ? Array.from(
          new Set(
            requestedSubjectLabels
              .map((v: unknown) => String(v || "").trim())
              .filter(Boolean)
          )
        )
      : [];

    const defaultAmount =
      normalizedPlan === "per_subject"
        ? String(Math.max(1, cleanSubjectIds.length) * 500)
        : "1000";

    // Transaction ID is optional; admin can verify via the WhatsApp screenshot instead
    const tid = typeof transactionRef === "string" && transactionRef.trim() ? transactionRef.trim() : "Not provided";

    const paymentSubmission: PaymentSubmission = {
      method: "raast",
      raastId: "03473576122",
      transactionRef: tid,
      senderPhone: senderPhone?.trim() || client.phone || "",
      senderName: senderName?.trim() || client.fullName || "",
      amount: amount?.trim() || defaultAmount,
      planRequested: normalizedPlan,
      ...(cleanSubjectIds.length > 0 ? { requestedSubjectIds: cleanSubjectIds } : {}),
      ...(cleanSubjectLabels.length > 0 ? { requestedSubjectLabels: cleanSubjectLabels } : {}),
      submittedAt: new Date().toISOString(),
      notes: notes?.trim() || "WhatsApp (03473576122) payment awaiting admin verification.",
    };

    const nextSubscription =
      normalizedPlan === "per_subject"
        ? {
            ...client.subscription,
            planId: "per_subject" as SubscriptionPlanId,
            planName: "Per Subject Unlimited",
            canAccessAllClasses: false,
            allowedClassIds: [],
            allowedSubjectIds: cleanSubjectIds,
            status: "pending_verification" as const,
          }
        : {
            ...client.subscription,
            planId: "monthly" as SubscriptionPlanId,
            planName: "All Papers Monthly",
            canAccessAllClasses: true,
            allowedClassIds: [],
            allowedSubjectIds: [],
            status: "pending_verification" as const,
          };

    const subjectNote =
      normalizedPlan === "per_subject" && cleanSubjectLabels.length > 0
        ? ` | Subjects: ${cleanSubjectLabels.join(", ")}`
        : "";

    // Update client with payment proof and lock profile under pending_verification
    const updated = await db.updateClient(client.id, {
      paymentSubmission,
      isVerified: false,
      subscription: nextSubscription,
      notes: `[Plan: ${normalizedPlan} | Rs. ${paymentSubmission.amount}${subjectNote} | TID: ${paymentSubmission.transactionRef} | WhatsApp: 03473576122] ${notes?.trim() || ""}`,
    });

    return NextResponse.json({
      success: true,
      client: updated,
      message: "Payment receipt submitted successfully. Profile is under admin verification.",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to submit payment verification." },
      { status: 500 }
    );
  }
}

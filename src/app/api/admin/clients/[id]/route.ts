import { NextRequest, NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  getPlanPermissions,
  LeadFollowUpInfo,
  LeadStage,
  SubscriptionPlanId,
} from "@/lib/types";
import { sendWelcomeEmail } from "@/lib/email";
import { sanitizeTestSeriesPermissions } from "@/lib/test-series/permissions";

export const dynamic = "force-dynamic";

// GET /api/admin/clients/[id] - Fetch detailed profile of a specific client
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminPermission("users");
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Educators CRM permission required." }, { status: 403 });
  }

  const { id } = await params;
  const client = await db.getClientById(id);

  if (!client) {
    return NextResponse.json({ error: "Client not found." }, { status: 404 });
  }

  return NextResponse.json({ client });
}

// PUT /api/admin/clients/[id] - Update client profile, plan, and fine-grained permissions
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminPermission("users");
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Educators CRM permission required." }, { status: 403 });
  }

  const { id } = await params;
  const client = await db.getClientById(id);
  if (!client) {
    return NextResponse.json({ error: "Client not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const {
      fullName,
      email,
      phone,
      academyName,
      password,
      notes,
      planId,
      status,
      expiresAt,
      paperCredits,
      permissions,
      isVerified,
      paymentSubmission,
    } = body;

    // Check email uniqueness if email is changed
    if (email && email.toLowerCase() !== client.email.toLowerCase()) {
      const emailConflict = await db.getClientByEmail(email);
      if (emailConflict && emailConflict.id !== id) {
        return NextResponse.json(
          { error: "Another educator already uses this email address." },
          { status: 409 }
        );
      }
    }

    // Determine target subscription base
    let targetSub = { ...client.subscription };
    if (planId && planId !== client.subscription.planId) {
      // Re-initialize permissions preset for the new plan
      const basePlan = getPlanPermissions(planId as SubscriptionPlanId);
      targetSub = {
        ...basePlan,
        ...targetSub,
        planId: basePlan.planId,
        planName: basePlan.planName,
        canAutoBoardPattern: basePlan.canAutoBoardPattern,
        canCustomBranding: basePlan.canCustomBranding,
        canExportAnswerKey: basePlan.canExportAnswerKey,
        canFullBoardPaper: basePlan.canFullBoardPaper,
        canUnlimitedExport: basePlan.canUnlimitedExport,
        canAccessAllClasses: basePlan.canAccessAllClasses,
        maxQuestionsPerPaper: basePlan.maxQuestionsPerPaper,
        allowedSubjectIds:
          basePlan.planId === "per_subject"
            ? targetSub.allowedSubjectIds && targetSub.allowedSubjectIds.length > 0
              ? targetSub.allowedSubjectIds
              : client.paymentSubmission?.requestedSubjectIds || []
            : [],
        allowedClassIds: basePlan.planId === "monthly" ? [] : targetSub.allowedClassIds || [],
      };
      if (basePlan.expiresAt) targetSub.expiresAt = basePlan.expiresAt;
      if (basePlan.paperCredits !== undefined) targetSub.paperCredits = basePlan.paperCredits;
    }

    // Override status if provided
    if (status) {
      targetSub.status = status;
    }

    // Override expiry date if provided
    if (expiresAt !== undefined) {
      targetSub.expiresAt = expiresAt;
    }

    // Override paper credits if provided
    if (paperCredits !== undefined) {
      targetSub.paperCredits = Number(paperCredits);
    }

    // Override fine-grained permissions if provided
    if (permissions && typeof permissions === "object") {
      if (permissions.canAutoBoardPattern !== undefined) {
        targetSub.canAutoBoardPattern = Boolean(permissions.canAutoBoardPattern);
      }
      if (permissions.canCustomBranding !== undefined) {
        targetSub.canCustomBranding = Boolean(permissions.canCustomBranding);
      }
      if (permissions.canExportAnswerKey !== undefined) {
        targetSub.canExportAnswerKey = Boolean(permissions.canExportAnswerKey);
      }
      if (permissions.canFullBoardPaper !== undefined) {
        targetSub.canFullBoardPaper = Boolean(permissions.canFullBoardPaper);
      }
      if (permissions.canUnlimitedExport !== undefined) {
        targetSub.canUnlimitedExport = Boolean(permissions.canUnlimitedExport);
      }
      if (permissions.canAccessAllClasses !== undefined) {
        targetSub.canAccessAllClasses = Boolean(permissions.canAccessAllClasses);
      }
      if (permissions.allowedClassIds !== undefined) {
        targetSub.allowedClassIds = Array.isArray(permissions.allowedClassIds)
          ? Array.from(
              new Set(
                permissions.allowedClassIds
                  .map((v: unknown) => String(v || "").trim())
                  .filter(Boolean)
              )
            )
          : [];
      }
      if (permissions.allowedSubjectIds !== undefined) {
        targetSub.allowedSubjectIds = Array.isArray(permissions.allowedSubjectIds)
          ? Array.from(
              new Set(
                permissions.allowedSubjectIds
                  .map((v: unknown) => String(v || "").trim())
                  .filter(Boolean)
              )
            )
          : [];
      }
      if (
        (targetSub.allowedSubjectIds && targetSub.allowedSubjectIds.length > 0) ||
        (targetSub.allowedClassIds && targetSub.allowedClassIds.length > 0)
      ) {
        targetSub.canAccessAllClasses = false;
      } else if (permissions.canAccessAllClasses === true) {
        targetSub.canAccessAllClasses = true;
        targetSub.allowedClassIds = [];
        targetSub.allowedSubjectIds = [];
      }
      if (permissions.maxQuestionsPerPaper !== undefined) {
        targetSub.maxQuestionsPerPaper = Number(permissions.maxQuestionsPerPaper);
      }
      if (
        (targetSub.allowedClassIds && targetSub.allowedClassIds.length > 0) ||
        (targetSub.allowedSubjectIds && targetSub.allowedSubjectIds.length > 0)
      ) {
        targetSub.canAccessAllClasses = false;
      }
      if (permissions.testSeriesAccess !== undefined) {
        targetSub.testSeriesAccess = sanitizeTestSeriesPermissions(
          permissions.testSeriesAccess
        );
      }
    }

    const wasPending = client.subscription.status !== "active" || client.isVerified === false;
    const isNowActive = targetSub.status === "active" || isVerified === true;

    const updated = await db.updateClient(id, {
      fullName: fullName !== undefined ? fullName : client.fullName,
      email: email !== undefined ? email : client.email,
      phone: phone !== undefined ? phone : client.phone,
      academyName: academyName !== undefined ? academyName : client.academyName,
      password: password !== undefined ? password : client.password,
      notes: notes !== undefined ? notes : client.notes,
      subscription: targetSub,
      isVerified: isVerified !== undefined ? isVerified : status === "active" ? true : client.isVerified,
      paymentSubmission: paymentSubmission !== undefined ? paymentSubmission : client.paymentSubmission,
      ...(wasPending && isNowActive && targetSub.planId !== "free"
        ? {
            leadFollowUp: {
              ...(client.leadFollowUp || { stage: "converted", contactCount: 0 }),
              stage: "converted" as LeadStage,
            },
          }
        : {}),
    });

    let emailResult = null;
    if (updated && wasPending && isNowActive) {
      try {
        emailResult = await sendWelcomeEmail(updated);
      } catch (emailErr) {
        console.warn("Failed to dispatch approval email:", emailErr);
      }
    }

    return NextResponse.json({ success: true, client: updated, emailResult });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update client";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// PATCH /api/admin/clients/[id] - Update CRM lead follow-up stage & outreach log
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminPermission("users");
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Educators CRM permission required." }, { status: 403 });
  }

  const { id } = await params;
  const client = await db.getClientById(id);
  if (!client) {
    return NextResponse.json({ error: "Client not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const validStages = new Set<LeadStage>([
      "new",
      "contacted",
      "interested",
      "converted",
      "not_interested",
    ]);

    const current = client.leadFollowUp || {
      stage: "new" as LeadStage,
      contactCount: 0,
      lastContactedAt: null,
    };

    const nextStage: LeadStage =
      typeof body.stage === "string" && validStages.has(body.stage as LeadStage)
        ? (body.stage as LeadStage)
        : current.stage;

    const incremented = body.recordOutreach === true;

    const nextLeadFollowUp: LeadFollowUpInfo = {
      ...current,
      stage: nextStage,
      contactCount: incremented
        ? (current.contactCount || 0) + 1
        : typeof body.contactCount === "number"
        ? body.contactCount
        : current.contactCount || 0,
      lastContactedAt: incremented
        ? new Date().toISOString()
        : body.lastContactedAt !== undefined
        ? body.lastContactedAt
        : current.lastContactedAt || null,
      lastChannel:
        body.channel === "whatsapp" || body.channel === "email" || body.channel === "call"
          ? body.channel
          : current.lastChannel,
      note: body.note !== undefined ? String(body.note).slice(0, 300) : current.note,
    };

    const updated = await db.updateClient(id, {
      leadFollowUp: nextLeadFollowUp,
    });

    return NextResponse.json({ success: true, client: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update lead follow-up";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE /api/admin/clients/[id] - Remove client profile
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminPermission("users");
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Educators CRM permission required." }, { status: 403 });
  }

  const { id } = await params;
  const deleted = await db.deleteClient(id);

  if (!deleted) {
    return NextResponse.json({ error: "Client not found or already deleted." }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: "Client deleted successfully." });
}

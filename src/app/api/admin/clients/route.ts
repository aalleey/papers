import { NextRequest, NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/auth";
import { db } from "@/lib/db";
import { SubscriptionPlanId } from "@/lib/types";
import { sendWelcomeEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

// GET /api/admin/clients - Fetch registered clients with filtering & stats
export async function GET(req: NextRequest) {
  const admin = await requireAdminPermission("users");
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Educators CRM permission required." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || undefined;
  const planId = searchParams.get("plan") || undefined;
  const status = searchParams.get("status") || undefined;

  try {
    const [clients, allClients] = await Promise.all([
      db.getClients({ search, planId, status }),
      db.getClients(),
    ]);

    // Enrich each client with paper generation telemetry
    const enrichedClients = await Promise.all(
      clients.map(async (c) => {
        const paperStats = await db.getClientPaperStats(c.id);
        return {
          ...c,
          paperStats: {
            totalPapers: paperStats.totalPapers,
            papersThisMonth: paperStats.papersThisMonth,
            papersThisWeek: paperStats.papersThisWeek,
            totalQuestions: paperStats.totalQuestions,
            totalMarks: paperStats.totalMarks,
            withAnswerKey: paperStats.withAnswerKey,
            lastPaperAt: paperStats.lastPaperAt,
            topSubjects: paperStats.bySubject.slice(0, 3),
          },
        };
      })
    );

    const totalPapersGenerated = enrichedClients.reduce(
      (sum, c) => sum + (c.paperStats?.totalPapers || 0),
      0
    );

    // Summary statistics for admin dashboard
    const stats = {
      total: allClients.length,
      active: allClients.filter((c) => c.subscription.status === "active" && c.isVerified !== false).length,
      pendingVerification: allClients.filter((c) => c.subscription.status === "pending_verification" || c.isVerified === false).length,
      free: allClients.filter((c) => c.subscription.planId === "free").length,
      paid: allClients.filter((c) => c.subscription.planId !== "free").length,
      standard: allClients.filter((c) => c.subscription.planId === "standard" || c.subscription.planId === "monthly").length,
      annual: allClients.filter((c) => c.subscription.planId === "annual").length,
      payAsYouGo: allClients.filter((c) => c.subscription.planId === "pay_as_you_go" || c.subscription.planId === "pay_per_paper").length,
      suspended: allClients.filter((c) => c.subscription.status === "suspended").length,
      totalPapersGenerated,
    };

    return NextResponse.json({ clients: enrichedClients, stats });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load clients";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST /api/admin/clients - Register / Create a client manually from Admin Panel
export async function POST(req: NextRequest) {
  const admin = await requireAdminPermission("users");
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Educators CRM permission required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const {
      email,
      fullName,
      academyName,
      phone,
      password,
      planId,
      subscription,
      permissions,
      notes,
    } = body;

    if (!email || !fullName) {
      return NextResponse.json(
        { error: "Email and Full Name are required to register an educator." },
        { status: 400 }
      );
    }

    // Check if client with this email already exists
    const existing = await db.getClientByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "An educator account with this email already exists." },
        { status: 409 }
      );
    }

    const normalizedClassIds = Array.isArray(permissions?.allowedClassIds)
      ? Array.from(
          new Set(
            permissions.allowedClassIds
              .map((v: unknown) => String(v || "").trim())
              .filter(Boolean)
          )
        )
      : undefined;

    const normalizedSubjectIds = Array.isArray(permissions?.allowedSubjectIds)
      ? Array.from(
          new Set(
            permissions.allowedSubjectIds
              .map((v: unknown) => String(v || "").trim())
              .filter(Boolean)
          )
        )
      : undefined;

    const hasRestrictedScope =
      permissions?.canAccessAllClasses === false ||
      (normalizedClassIds && normalizedClassIds.length > 0) ||
      (normalizedSubjectIds && normalizedSubjectIds.length > 0);

    const mergedSubscriptionOverride =
      subscription || permissions
        ? {
            ...(subscription || {}),
            ...(permissions?.canAccessAllClasses !== undefined || hasRestrictedScope
              ? { canAccessAllClasses: hasRestrictedScope ? false : Boolean(permissions?.canAccessAllClasses) }
              : {}),
            ...(normalizedClassIds !== undefined
              ? { allowedClassIds: hasRestrictedScope ? normalizedClassIds : [] }
              : {}),
            ...(normalizedSubjectIds !== undefined
              ? { allowedSubjectIds: hasRestrictedScope ? normalizedSubjectIds : [] }
              : {}),
          }
        : undefined;

    const client = await db.saveClient({
      email,
      fullName,
      academyName: academyName || "Educator Academy",
      phone: phone || null,
      password: password || "eduPass" + Math.floor(1000 + Math.random() * 9000),
      planId: (planId as SubscriptionPlanId) || "free",
      subscription: mergedSubscriptionOverride,
      isVerified: true,
      notes: notes || null,
    });

    // Send Welcome Email to newly registered educator
    try {
      await sendWelcomeEmail(client);
    } catch (emailErr) {
      console.warn("Failed to dispatch welcome email from admin:", emailErr);
    }

    return NextResponse.json({ success: true, client }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create client";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE /api/admin/clients - Bulk delete multiple client profiles
export async function DELETE(req: NextRequest) {
  const admin = await requireAdminPermission("users");
  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized. Educators CRM permission required." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const rawIds: unknown = body?.ids;
    if (!Array.isArray(rawIds)) {
      return NextResponse.json(
        { error: "ids must be a non-empty array of client IDs." },
        { status: 400 }
      );
    }

    const ids = Array.from(
      new Set(
        rawIds
          .map((v) => String(v || "").trim())
          .filter(Boolean)
      )
    );

    if (ids.length === 0) {
      return NextResponse.json(
        { error: "At least one valid client ID is required." },
        { status: 400 }
      );
    }

    const deletedIds: string[] = [];
    const failedIds: string[] = [];

    for (const id of ids) {
      try {
        const ok = await db.deleteClient(id);
        if (ok) {
          deletedIds.push(id);
        } else {
          failedIds.push(id);
        }
      } catch {
        failedIds.push(id);
      }
    }

    return NextResponse.json({
      success: true,
      deletedCount: deletedIds.length,
      failedCount: failedIds.length,
      deletedIds,
      failedIds,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to bulk delete clients";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

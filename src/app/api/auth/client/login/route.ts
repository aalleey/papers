import { NextRequest, NextResponse } from "next/server";
import { clearAdminSession, clearClientSession, createAdminSession, createClientSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { isServerPaywallEnabled } from "@/lib/site-settings";
import {
  SUPER_ADMIN_EMAIL,
  SUPER_ADMIN_PHONE,
  getFirstAllowedAdminRoute,
  isSuperAdminIdentifier,
} from "@/lib/admin-permissions";
import { verifySubAdminCredentials } from "@/lib/subadmins";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawIdentifier = String(body.identifier || body.email || body.phone || "").trim();
    const { password } = body;

    if (!rawIdentifier) {
      return NextResponse.json({ error: "Email or mobile number is required." }, { status: 400 });
    }

    if (!password) {
      return NextResponse.json({ error: "Password is required." }, { status: 400 });
    }

    // 1. Check if user is the Super Admin (email ali.khaliq50@gmail.com OR mobile 03092770207)
    const isDefaultAdmin = isSuperAdminIdentifier(rawIdentifier);
    if (isDefaultAdmin) {
      if (password !== "laptop321") {
        return NextResponse.json(
          { error: "Incorrect password. Please try again." },
          { status: 401 }
        );
      }

      await createAdminSession({
        id: "admin-client-ali",
        email: SUPER_ADMIN_EMAIL,
        phone: SUPER_ADMIN_PHONE,
        fullName: "Ali Khaliq",
        isSuperAdmin: true,
      });

      let existing = await db.getClientByEmail(SUPER_ADMIN_EMAIL);
      if (!existing) {
        existing = await db.saveClient({
          id: "admin-client-ali",
          email: SUPER_ADMIN_EMAIL,
          fullName: "Ali Khaliq",
          academyName: "PaperWala Administration",
          phone: SUPER_ADMIN_PHONE,
          password: "laptop321",
          planId: "annual",
          subscription: {
            planId: "annual",
            planName: "Administrator Premium Plan",
            status: "active",
            expiresAt: new Date(Date.now() + 3650 * 24 * 60 * 60 * 1000).toISOString(),
            paperCredits: 999999,
            canAutoBoardPattern: true,
            canCustomBranding: true,
            canExportAnswerKey: true,
            canFullBoardPaper: true,
            canUnlimitedExport: true,
            canAccessAllClasses: true,
            maxQuestionsPerPaper: 100,
          },
          isVerified: true,
        });
      } else if (existing.phone !== SUPER_ADMIN_PHONE) {
        existing = (await db.updateClient(existing.id, { phone: SUPER_ADMIN_PHONE })) || existing;
      }

      const client = await createClientSession({
        id: existing.id,
        email: existing.email,
        fullName: existing.fullName,
        academyName: existing.academyName,
        phone: SUPER_ADMIN_PHONE,
        password: "laptop321",
        subscription: existing.subscription,
        isVerified: true,
      });

      return NextResponse.json({
        success: true,
        client,
        isAdmin: true,
        isSuperAdmin: true,
        isSubAdmin: false,
        adminLandingPath: "/admin/users",
        isPendingVerification: false,
      });
    }

    // 1b. Check if user is an active Sub-Admin created by Super Admin
    const subAdmin = await verifySubAdminCredentials(rawIdentifier, password);
    if (subAdmin) {
      await clearClientSession();
      const adminUser = await createAdminSession({
        id: subAdmin.id,
        email: subAdmin.email,
        phone: subAdmin.phone,
        fullName: subAdmin.fullName,
        isSuperAdmin: false,
        adminPermissions: subAdmin.permissions,
      });
      const landingPath = getFirstAllowedAdminRoute(adminUser);

      return NextResponse.json({
        success: true,
        isAdmin: true,
        isSuperAdmin: false,
        isSubAdmin: true,
        adminLandingPath: landingPath,
        adminPermissions: subAdmin.permissions,
        isPendingVerification: false,
        client: {
          id: subAdmin.id,
          email: subAdmin.email,
          fullName: subAdmin.fullName,
          academyName: "PaperWala Staff",
          phone: subAdmin.phone,
          role: "client",
          isVerified: true,
          createdAt: subAdmin.createdAt,
          subscription: {
            planId: "annual",
            planName: "Sub-Admin Staff",
            status: "active",
            expiresAt: null,
            paperCredits: 999999,
            canAutoBoardPattern: true,
            canCustomBranding: true,
            canExportAnswerKey: true,
            canFullBoardPaper: true,
            canUnlimitedExport: true,
            canAccessAllClasses: true,
            maxQuestionsPerPaper: 100,
          },
        },
      });
    }

    // 2. Check if user exists in database by email or mobile number
    const existing = await db.getClientByEmailOrPhone(rawIdentifier);

    if (!existing) {
      return NextResponse.json(
        { error: "No account found with this email or mobile number. Please register first." },
        { status: 404 }
      );
    }

    // 3. Check password
    // If account has a stored password, verify it matches
    if (existing.password && existing.password !== password) {
      return NextResponse.json(
        { error: "Incorrect password. Please try again." },
        { status: 401 }
      );
    }

    // If account was created without a password (legacy demo), save the entered password
    if (!existing.password) {
      await db.updateClient(existing.id, { password });
    }

    // 4. Clear any stale admin session cookie so non-admin client permissions are strictly enforced
    await clearAdminSession();

    // 5. Create active session for the verified client
    const client = await createClientSession({
      id: existing.id,
      email: existing.email,
      fullName: existing.fullName,
      academyName: existing.academyName,
      phone: existing.phone,
      password: existing.password || password,
      subscription: existing.subscription,
      paymentSubmission: existing.paymentSubmission,
      isVerified: existing.isVerified,
    });

    const paywallEnabled = await isServerPaywallEnabled();

    return NextResponse.json({
      success: true,
      client,
      isPendingVerification:
        paywallEnabled &&
        existing.subscription.status !== "trial" &&
        (existing.subscription.status === "pending_verification" || existing.isVerified === false),
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to login. Please try again." }, { status: 500 });
  }
}

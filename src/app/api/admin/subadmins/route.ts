import { NextRequest, NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/auth";
import { createSubAdmin, listSubAdmins } from "@/lib/subadmins";
import { sanitizeAdminPermissions } from "@/lib/admin-permissions";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdminPermission("super_admin");
  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized. Super Admin access required." },
      { status: 403 }
    );
  }

  const subadmins = await listSubAdmins();
  return NextResponse.json({ subadmins });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdminPermission("super_admin");
  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized. Super Admin access required." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim();
    const phone = body.phone ? String(body.phone).trim() : null;
    const password = String(body.password || "");
    const permissions = sanitizeAdminPermissions(body.permissions);
    const notes = body.notes ? String(body.notes).trim() : null;

    if (!fullName || !email) {
      return NextResponse.json(
        { error: "Full name and email are required." },
        { status: 400 }
      );
    }

    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (permissions.length === 0) {
      return NextResponse.json(
        { error: "Select at least 1 admin permission." },
        { status: 400 }
      );
    }

    const created = await createSubAdmin({
      fullName,
      email,
      phone,
      password,
      permissions,
      notes,
      createdBy: admin.email,
    });

    return NextResponse.json({ success: true, subadmin: created }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create sub-admin";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

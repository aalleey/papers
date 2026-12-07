import { NextRequest, NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/auth";
import { deleteSubAdmin, updateSubAdmin } from "@/lib/subadmins";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminPermission("super_admin");
  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized. Super Admin access required." },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const body = await req.json();

    const updated = await updateSubAdmin(id, {
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      password: body.password,
      permissions: body.permissions,
      isActive: body.isActive,
      notes: body.notes,
    });

    if (!updated) {
      return NextResponse.json({ error: "Sub-admin not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, subadmin: updated });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update sub-admin";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminPermission("super_admin");
  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized. Super Admin access required." },
      { status: 403 }
    );
  }

  const { id } = await params;
  const deleted = await deleteSubAdmin(id);
  if (!deleted) {
    return NextResponse.json({ error: "Sub-admin not found." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}

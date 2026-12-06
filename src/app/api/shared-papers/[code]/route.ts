import { NextRequest, NextResponse } from "next/server";
import { getCurrentClient, getCurrentUser } from "@/lib/auth";
import { sharedPapersDb } from "@/lib/shared-papers";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const paper = await sharedPapersDb.getSharedPaperByCode(code);
  if (!paper) {
    return NextResponse.json(
      { error: "Shared paper not found or link has expired." },
      { status: 404 }
    );
  }
  return NextResponse.json({ paper });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const [client, admin] = await Promise.all([getCurrentClient(), getCurrentUser()]);
  if (!client && !admin) {
    return NextResponse.json({ error: "Login required." }, { status: 401 });
  }

  const { code } = await context.params;
  const isAdmin = Boolean(admin && admin.role === "admin");
  const ownerId = client ? client.id : "admin";

  const deleted = await sharedPapersDb.deleteSharedPaper(code, ownerId, isAdmin);
  if (!deleted) {
    return NextResponse.json({ error: "Shared paper not found or unauthorized." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}

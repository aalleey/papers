import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentClient, getCurrentUser } from "@/lib/auth";
import { onlineTestsDb, toPublicTest } from "@/lib/online-tests";

export const dynamic = "force-dynamic";

const UpdateStatusSchema = z.object({
  status: z.enum(["active", "closed"]),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const test = await onlineTestsDb.getTestByCode(code);
  if (!test) {
    return NextResponse.json(
      { error: "Online test not found. Please verify the test link or code." },
      { status: 404 }
    );
  }

  if (test.status === "closed") {
    return NextResponse.json(
      {
        error: "This online test has been closed by the teacher and is no longer accepting submissions.",
        closed: true,
        title: test.title,
        institution: test.institution,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ test: toPublicTest(test) });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const [client, admin] = await Promise.all([getCurrentClient(), getCurrentUser()]);
  if (!client && !admin) {
    return NextResponse.json({ error: "Login required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = UpdateStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
  }

  const { code } = await context.params;
  const isAdmin = Boolean(admin && admin.role === "admin");
  const ownerId = client ? client.id : "admin";

  const updated = await onlineTestsDb.updateTestStatus(
    code,
    ownerId,
    parsed.data.status,
    isAdmin
  );
  if (!updated) {
    return NextResponse.json({ error: "Test not found or unauthorized." }, { status: 404 });
  }

  return NextResponse.json({ test: updated });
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

  const deleted = await onlineTestsDb.deleteTest(code, ownerId, isAdmin);
  if (!deleted) {
    return NextResponse.json({ error: "Test not found or unauthorized." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}

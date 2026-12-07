import { NextRequest, NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendWelcomeEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

// GET /api/admin/emails - Retrieve outgoing email records
export async function GET() {
  const admin = await requireAdminPermission("users");
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Educators CRM permission required." }, { status: 403 });
  }

  try {
    const emails = await db.getEmails(100);
    return NextResponse.json({ emails });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load email outbox";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST /api/admin/emails - Resend welcome email on demand to a client
export async function POST(req: NextRequest) {
  const admin = await requireAdminPermission("users");
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Educators CRM permission required." }, { status: 403 });
  }

  try {
    const { clientId, email } = await req.json();
    let targetClient = clientId ? await db.getClientById(clientId) : null;
    if (!targetClient && email) {
      targetClient = await db.getClientByEmail(email);
    }

    if (!targetClient) {
      return NextResponse.json({ error: "Client not found." }, { status: 404 });
    }

    const result = await sendWelcomeEmail(targetClient);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Email provider failed to send email.", result },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      simulated: Boolean(result.simulated),
      message: result.simulated
        ? `Email saved to Outbox in Simulation Mode (add SMTP_HOST or RESEND_API_KEY in .env.local for live email delivery)`
        : `Welcome email sent to ${targetClient.email}`,
      result,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to resend email";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

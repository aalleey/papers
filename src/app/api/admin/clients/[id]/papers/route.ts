import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { supportChatDb } from "@/lib/support-chat";

export const dynamic = "force-dynamic";

// GET /api/admin/clients/[id]/papers - admin view of a client's profile + paper history + support chats
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 401 });
  }

  const { id } = await params;
  const client = await db.getClientById(id);
  if (!client) {
    return NextResponse.json({ error: "Client not found." }, { status: 404 });
  }

  const [papers, stats, allInvoices, emails, allReports, supportResult] = await Promise.all([
    db.getPapersByClient(id),
    db.getClientPaperStats(id),
    db.getInvoices(500),
    db.getEmailsByRecipient(client.email),
    db.getQuestionReports(),
    supportChatDb.getConversationByUser(id, null, client.email),
  ]);

  const invoices = allInvoices.filter(
    (inv) => inv.clientId === id || inv.clientEmail.toLowerCase() === client.email.toLowerCase()
  );

  const reports = allReports.filter(
    (rep) =>
      rep.reporterId === id ||
      (rep.reporterEmail && rep.reporterEmail.toLowerCase() === client.email.toLowerCase())
  );

  return NextResponse.json({
    client,
    papers,
    stats,
    invoices,
    emails,
    reports,
    supportChats: supportResult.conversations,
  });
}

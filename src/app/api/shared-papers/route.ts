import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentClient, getCurrentUser } from "@/lib/auth";
import { canPrintDemoPaper, isPaidSubscriber } from "@/lib/types";
import { sharedPapersDb } from "@/lib/shared-papers";
import { isServerPaywallEnabled } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

const CreateSharedPaperSchema = z.object({
  title: z.string().trim().min(1).max(150),
  institution: z.string().trim().max(150).default(""),
  subject: z.string().trim().max(100).default("General"),
  className: z.string().trim().max(40).default(""),
  syllabus: z.string().trim().max(250).default(""),
  languageMode: z.enum(["Bilingual", "English", "Urdu"]).default("Bilingual"),
  headerStyle: z.enum(["style1", "style2"]).default("style1"),
  timeDuration: z.string().trim().max(40).default("2:00 hrs"),
  totalMarks: z.number().int().min(0).max(500).default(0),
  paperVersion: z.enum(["A", "B", "C", "D"]).default("A"),
  questions: z.array(z.any()).min(1, "Add at least 1 question before sharing."),
  boardBlueprint: z.any().nullable().default(null),
  allowClone: z.boolean().default(true),
});

export async function GET() {
  const [client, admin] = await Promise.all([getCurrentClient(), getCurrentUser()]);
  if (!client && !admin) {
    return NextResponse.json({ error: "Login required." }, { status: 401 });
  }

  const targetClientId = client ? client.id : "admin";
  const papers = await sharedPapersDb.listSharedPapersByClient(targetClientId);
  return NextResponse.json({ papers });
}

export async function POST(req: NextRequest) {
  const [client, admin] = await Promise.all([getCurrentClient(), getCurrentUser()]);
  if (!client && !admin) {
    return NextResponse.json({ error: "Login required." }, { status: 401 });
  }

  const paywallEnabled = await isServerPaywallEnabled();

  if (
    paywallEnabled &&
    client &&
    !admin &&
    (client.subscription.status === "pending_verification" || client.isVerified === false)
  ) {
    return NextResponse.json(
      { error: "Your account is on hold pending payment verification." },
      { status: 403 }
    );
  }

  const isPaid = isPaidSubscriber(client, admin);
  const isDemo = client ? canPrintDemoPaper(client) : false;
  if (paywallEnabled && client && !isPaid && !isDemo) {
    return NextResponse.json(
      { error: "Active subscription or demo trial required to share papers.", requireSubscription: true },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CreateSharedPaperSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid share payload." },
      { status: 400 }
    );
  }

  const targetClientId = client ? client.id : "admin";
  const sharedByName = client?.fullName || admin?.email || "Educator";

  const paper = await sharedPapersDb.createSharedPaper({
    clientId: targetClientId,
    sharedByName,
    ...parsed.data,
  });

  return NextResponse.json({ paper }, { status: 201 });
}

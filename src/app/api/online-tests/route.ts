import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentClient, getCurrentUser } from "@/lib/auth";
import { canPrintDemoPaper, isPaidSubscriber } from "@/lib/types";
import { onlineTestsDb } from "@/lib/online-tests";
import { isServerPaywallEnabled } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

const McqSchema = z.object({
  id: z.string().min(1),
  textEn: z.string().default(""),
  textUr: z.string().default(""),
  optionsEn: z.array(z.string()).min(2).max(4),
  optionsUr: z.array(z.string()).max(4).default([]),
  correctOption: z.number().int().min(1).max(4),
  marks: z.number().int().min(1).max(20).default(1),
});

const CreateOnlineTestSchema = z.object({
  title: z.string().trim().min(1, "Test title is required").max(150),
  institution: z.string().trim().max(150).default(""),
  subject: z.string().trim().max(100).default("General"),
  className: z.string().trim().max(40).default(""),
  syllabus: z.string().trim().max(250).default(""),
  languageMode: z.enum(["Bilingual", "English", "Urdu"]).default("Bilingual"),
  timeLimitMinutes: z.number().int().min(0).max(240).default(15),
  passingPercentage: z.number().int().min(1).max(100).default(40),
  shuffleQuestions: z.boolean().default(false),
  showInstantResult: z.boolean().default(true),
  requireRollNo: z.boolean().default(true),
  questions: z.array(McqSchema).min(1, "At least 1 MCQ with a valid answer key is required."),
});

export async function GET() {
  const [client, admin] = await Promise.all([getCurrentClient(), getCurrentUser()]);
  if (!client && !admin) {
    return NextResponse.json({ error: "Login required." }, { status: 401 });
  }

  const targetClientId = client ? client.id : "admin";
  const tests = await onlineTestsDb.listTestsByClient(targetClientId);
  return NextResponse.json({ tests });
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
      { error: "Active subscription or demo trial required to publish online tests.", requireSubscription: true },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CreateOnlineTestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid test payload." },
      { status: 400 }
    );
  }

  const targetClientId = client ? client.id : "admin";
  const test = await onlineTestsDb.createTest({
    clientId: targetClientId,
    ...parsed.data,
  });

  return NextResponse.json({ test }, { status: 201 });
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { onlineTestsDb } from "@/lib/online-tests";

export const dynamic = "force-dynamic";

const SubmitSchema = z.object({
  studentName: z.string().trim().min(1, "Student name is required").max(100),
  rollNo: z.string().trim().max(40).default(""),
  section: z.string().trim().max(40).default(""),
  answers: z.record(z.string(), z.number().int().min(1).max(4)).default({}),
  timeTakenSeconds: z.number().int().min(0).max(86400).default(0),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const test = await onlineTestsDb.getTestByCode(code);

  if (!test) {
    return NextResponse.json({ error: "Online test not found." }, { status: 404 });
  }

  if (test.status === "closed") {
    return NextResponse.json(
      { error: "This test has been closed by the teacher.", closed: true },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON submission." }, { status: 400 });
  }

  const parsed = SubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid submission fields." },
      { status: 400 }
    );
  }

  if (test.requireRollNo && !parsed.data.rollNo.trim()) {
    return NextResponse.json(
      { error: "Roll Number is required for this test." },
      { status: 400 }
    );
  }

  const result = await onlineTestsDb.gradeAndSaveAttempt(test, parsed.data);

  return NextResponse.json({
    attempt: result.attempt,
    review: result.review,
    showInstantResult: test.showInstantResult,
    passingPercentage: test.passingPercentage,
  });
}

import { NextRequest, NextResponse } from "next/server";
import { getCurrentClient, getCurrentUser } from "@/lib/auth";
import { onlineTestsDb } from "@/lib/online-tests";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const [client, admin] = await Promise.all([getCurrentClient(), getCurrentUser()]);
  if (!client && !admin) {
    return NextResponse.json({ error: "Login required." }, { status: 401 });
  }

  const { code } = await context.params;
  const test = await onlineTestsDb.getTestByCode(code);
  if (!test) {
    return NextResponse.json({ error: "Test not found." }, { status: 404 });
  }

  const isAdmin = Boolean(admin && admin.role === "admin");
  const ownerId = client ? client.id : "admin";
  if (!isAdmin && test.clientId !== ownerId) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  const attempts = await onlineTestsDb.listAttemptsByTest(test.id);
  const attemptCount = attempts.length;
  const avgPercentage =
    attemptCount > 0
      ? Math.round((attempts.reduce((s, a) => s + a.percentage, 0) / attemptCount) * 10) / 10
      : 0;
  const passRate =
    attemptCount > 0
      ? Math.round((attempts.filter((a) => a.passed).length / attemptCount) * 100)
      : 0;

  return NextResponse.json({
    test,
    attempts,
    summary: {
      attemptCount,
      avgPercentage,
      passRate,
      highestScore: attemptCount > 0 ? Math.max(...attempts.map((a) => a.score)) : 0,
    },
  });
}

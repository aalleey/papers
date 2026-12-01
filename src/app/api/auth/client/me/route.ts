import { NextRequest, NextResponse } from "next/server";
import { clearClientSession, getClientSessionStatus } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const touch = req.nextUrl.searchParams.get("touch") === "1";
    const { client, reason } = await getClientSessionStatus({ touch });

    if (reason) {
      await clearClientSession();
      return NextResponse.json({
        client: null,
        sessionExpiredReason: reason,
      });
    }

    return NextResponse.json({
      client,
      sessionExpiredReason: null,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch client profile" }, { status: 500 });
  }
}

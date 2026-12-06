import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import type { MonetizationMode } from "@/lib/monetization";
import { getMonetizationSettings, setMonetizationSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

const VALID_MODES = new Set<MonetizationMode>(["ads", "hybrid", "subscription"]);

export async function GET() {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const monetization = await getMonetizationSettings();
  return NextResponse.json({ monetization });
}

export async function PATCH(req: NextRequest) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { mode?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const rawMode = typeof body.mode === "string" ? body.mode.trim().toLowerCase() : "";
  if (!VALID_MODES.has(rawMode as MonetizationMode)) {
    return NextResponse.json(
      { error: "Invalid mode. Must be 'ads', 'hybrid', or 'subscription'." },
      { status: 400 }
    );
  }

  const monetization = await setMonetizationSettings(
    rawMode as MonetizationMode,
    admin.email
  );
  return NextResponse.json({ success: true, monetization });
}

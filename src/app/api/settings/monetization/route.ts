import { NextResponse } from "next/server";
import { isPaywallEnabled } from "@/lib/monetization";
import { getMonetizationSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getMonetizationSettings();
  return NextResponse.json(
    {
      mode: settings.mode,
      paywallEnabled: isPaywallEnabled(settings.mode),
      updatedAt: settings.updatedAt,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

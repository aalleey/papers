"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureAttributionFromWindow } from "@/lib/attribution";

/**
 * Captures first-touch Google Search / Ads / UTM / SEO landing page attribution
 * in localStorage and a first-party cookie for registration lead enrichment.
 */
export function AttributionTracker() {
  const pathname = usePathname();

  useEffect(() => {
    captureAttributionFromWindow();
  }, [pathname]);

  return null;
}

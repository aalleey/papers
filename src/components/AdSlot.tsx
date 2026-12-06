"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  ADSENSE_CLIENT,
  ADSENSE_SLOTS,
  shouldShowAds,
  type AdSlotKey,
} from "@/lib/monetization";
import { useMonetizationMode } from "@/lib/monetization-client";
import type { ClientUser } from "@/lib/types";

interface AdSlotProps {
  slotKey: AdSlotKey;
  slotId?: string;
  format?: "auto" | "fluid" | "rectangle";
  className?: string;
  client?: ClientUser | null;
  isAdmin?: boolean;
}

const EXCLUDED_PATH_PREFIXES = [
  "/admin",
  "/login",
  "/register",
  "/verification-pending",
  "/offline",
];

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSlot({
  slotKey,
  slotId,
  format = "auto",
  className = "",
  client,
  isAdmin = false,
}: AdSlotProps) {
  const pathname = usePathname() || "/";
  const pushedKeyRef = useRef<string | null>(null);
  const { mode } = useMonetizationMode();

  const isExcludedRoute = EXCLUDED_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  const resolvedSlot = (slotId || ADSENSE_SLOTS[slotKey] || "").trim();
  const visible =
    !isExcludedRoute &&
    shouldShowAds(client, isAdmin, mode) &&
    Boolean(ADSENSE_CLIENT) &&
    Boolean(resolvedSlot);

  const renderKey = `${pathname}:${resolvedSlot}`;

  useEffect(() => {
    if (!visible) return;
    if (pushedKeyRef.current === renderKey) return;
    pushedKeyRef.current = renderKey;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore AdSense push errors (e.g. ad blocker or duplicate slot initialization)
    }
  }, [visible, renderKey]);

  if (!visible) return null;

  const minHeightClass =
    format === "rectangle" ? "min-h-[250px]" : "min-h-[90px]";

  return (
    <div
      className={`print:hidden w-full my-4 flex flex-col items-center ${className}`}
      aria-label="Advertisement"
    >
      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1 select-none">
        Advertisement
      </span>
      <div
        className={`w-full max-w-5xl ${minHeightClass} flex items-center justify-center overflow-hidden rounded-xl bg-slate-100/50 border border-slate-200/60`}
      >
        <ins
          key={renderKey}
          className="adsbygoogle"
          style={{ display: "block", width: "100%" }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={resolvedSlot}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
}

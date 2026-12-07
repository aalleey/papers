"use client";

import React, { Suspense, useEffect, useRef } from "react";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function GaRouteTracker({ measurementId }: { measurementId: string }) {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const didInitRef = useRef(false);

  const search = searchParams?.toString() || "";
  const url = search ? `${pathname}?${search}` : pathname;

  useEffect(() => {
    if (!didInitRef.current) {
      didInitRef.current = true;
      return;
    }
    window.gtag?.("config", measurementId, { page_path: url });
  }, [measurementId, url]);

  return null;
}

export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  if (!measurementId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
          measurementId
        )}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', ${JSON.stringify(measurementId)});
        `}
      </Script>
      <Suspense fallback={null}>
        <GaRouteTracker measurementId={measurementId} />
      </Suspense>
    </>
  );
}

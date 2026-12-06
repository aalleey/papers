"use client";

import { useEffect, useState } from "react";
import {
  MONETIZATION_MODE,
  isPaywallEnabled,
  parseMonetizationMode,
  type MonetizationMode,
} from "@/lib/monetization";

const SESSION_KEY = "pw_monetization_mode";
const CACHE_TTL_MS = 15000;

let cachedMode: MonetizationMode | null = null;
let cacheExpiresAt = 0;
let inFlightFetch: Promise<MonetizationMode> | null = null;

function readSessionMode(): MonetizationMode | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (raw === "ads" || raw === "hybrid" || raw === "subscription") {
      return raw;
    }
  } catch {
    // ignore storage access issues
  }
  return null;
}

function writeSessionMode(mode: MonetizationMode): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, mode);
  } catch {
    // ignore storage access issues
  }
}

export async function fetchLiveMonetizationMode(
  force = false
): Promise<MonetizationMode> {
  const now = Date.now();
  if (!force && cachedMode && cacheExpiresAt > now) {
    return cachedMode;
  }
  if (!force && inFlightFetch) {
    return inFlightFetch;
  }

  inFlightFetch = (async () => {
    try {
      const res = await fetch("/api/settings/monetization", {
        cache: "no-store",
      });
      if (!res.ok) {
        return cachedMode || readSessionMode() || MONETIZATION_MODE;
      }
      const data = (await res.json()) as { mode?: string };
      const mode = parseMonetizationMode(data.mode);
      cachedMode = mode;
      cacheExpiresAt = Date.now() + CACHE_TTL_MS;
      writeSessionMode(mode);
      return mode;
    } catch {
      return cachedMode || readSessionMode() || MONETIZATION_MODE;
    } finally {
      inFlightFetch = null;
    }
  })();

  return inFlightFetch;
}

export function broadcastMonetizationMode(mode: MonetizationMode): void {
  cachedMode = mode;
  cacheExpiresAt = Date.now() + CACHE_TTL_MS;
  writeSessionMode(mode);
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("pw-monetization-changed", { detail: { mode } })
    );
  }
}

export function useMonetizationMode(): {
  mode: MonetizationMode;
  paywallEnabled: boolean;
  loaded: boolean;
} {
  const [mode, setMode] = useState<MonetizationMode>(
    () => cachedMode || readSessionMode() || MONETIZATION_MODE
  );
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    fetchLiveMonetizationMode().then((live) => {
      if (active) {
        setMode(live);
        setLoaded(true);
      }
    });

    const handleChange = (e: Event) => {
      const custom = e as CustomEvent<{ mode?: MonetizationMode }>;
      if (custom.detail?.mode) {
        setMode(custom.detail.mode);
      }
    };

    window.addEventListener("pw-monetization-changed", handleChange);
    return () => {
      active = false;
      window.removeEventListener("pw-monetization-changed", handleChange);
    };
  }, []);

  return {
    mode,
    paywallEnabled: isPaywallEnabled(mode),
    loaded,
  };
}

"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const INACTIVITY_LIMIT_MS = 10 * 60 * 1000; // 10 minutes
const HEARTBEAT_INTERVAL_MS = 20 * 1000; // Check single-device & inactivity every 20s
const ACTIVITY_TOUCH_WINDOW_MS = 60 * 1000; // Only send touch=1 if user was active in last 60s

/**
 * Enforces:
 * 1. Strict single-device login (logs out immediately if another device signs into the same account).
 * 2. Automatic logout after 10 minutes of user inactivity.
 */
export function SessionGuard() {
  const router = useRouter();
  const pathname = usePathname() || "";

  const lastActivityRef = useRef<number>(Date.now());
  const isLoggedInRef = useRef<boolean>(false);
  const handlingLogoutRef = useRef<boolean>(false);

  useEffect(() => {
    const recordActivity = () => {
      lastActivityRef.current = Date.now();
    };

    const events: (keyof WindowEventMap)[] = [
      "mousedown",
      "keydown",
      "touchstart",
      "pointerdown",
      "scroll",
    ];
    events.forEach((evt) =>
      window.addEventListener(evt, recordActivity, { passive: true })
    );

    const forceSignOut = async (reason: "inactivity" | "another_device") => {
      if (handlingLogoutRef.current) return;
      handlingLogoutRef.current = true;
      isLoggedInRef.current = false;

      try {
        await fetch("/api/auth/client/logout", { method: "POST" });
        await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
      } catch {
        // ignore network errors
      }

      window.dispatchEvent(new Event("pw-auth-changed"));

      if (pathname !== "/login") {
        router.push(`/login?reason=${reason}`);
        router.refresh();
      }
      handlingLogoutRef.current = false;
    };

    const checkSession = async () => {
      if (handlingLogoutRef.current) return;

      const idleMs = Date.now() - lastActivityRef.current;

      // Client-side 10-minute inactivity check
      if (isLoggedInRef.current && idleMs >= INACTIVITY_LIMIT_MS) {
        await forceSignOut("inactivity");
        return;
      }

      // Only touch server activity clock if user actually interacted recently
      const shouldTouch = idleMs < ACTIVITY_TOUCH_WINDOW_MS;
      try {
        const res = await fetch(
          `/api/auth/client/me${shouldTouch ? "?touch=1" : ""}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = await res.json();

        if (data.sessionExpiredReason === "another_device") {
          await forceSignOut("another_device");
          return;
        }
        if (data.sessionExpiredReason === "inactivity") {
          await forceSignOut("inactivity");
          return;
        }

        isLoggedInRef.current = Boolean(data.client);
      } catch {
        // ignore transient offline errors
      }
    };

    // Initial check
    checkSession();

    const interval = window.setInterval(checkSession, HEARTBEAT_INTERVAL_MS);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        checkSession();
      }
    };

    const handleAuthChanged = () => {
      lastActivityRef.current = Date.now();
      checkSession();
    };

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", handleVisibilityOrFocus);
    window.addEventListener("pw-auth-changed", handleAuthChanged);

    return () => {
      window.clearInterval(interval);
      events.forEach((evt) => window.removeEventListener(evt, recordActivity));
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      window.removeEventListener("pw-auth-changed", handleAuthChanged);
    };
  }, [pathname, router]);

  return null;
}

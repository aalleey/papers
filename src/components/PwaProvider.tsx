"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  Download,
  PlusSquare,
  RefreshCw,
  Share,
  Smartphone,
  WifiOff,
  X,
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface PwaWindow extends Window {
  __pwDeferredInstallPrompt?: BeforeInstallPromptEvent | null;
}

export type PwaPlatform = "android" | "desktop" | "ios" | "other";

interface PwaContextValue {
  isStandalone: boolean;
  canInstall: boolean;
  isIOS: boolean;
  isIosSafari: boolean;
  platform: PwaPlatform;
  isOffline: boolean;
  promptInstall: () => Promise<void>;
  openIosGuide: () => void;
}

const PwaContext = createContext<PwaContextValue>({
  isStandalone: false,
  canInstall: false,
  isIOS: false,
  isIosSafari: false,
  platform: "other",
  isOffline: false,
  promptInstall: async () => {},
  openIosGuide: () => {},
});

export function usePwa() {
  return useContext(PwaContext);
}

const DISMISS_STORAGE_KEY = "pw_pwa_banner_dismissed_at";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function readDismissedState(): boolean {
  try {
    const raw = window.localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!raw) return false;
    const timestamp = Number(raw);
    if (!Number.isFinite(timestamp)) return false;
    return Date.now() - timestamp < DISMISS_TTL_MS;
  } catch {
    return false;
  }
}

function writeDismissedState() {
  try {
    window.localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors (e.g. private browsing)
  }
}

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches ||
    nav.standalone === true
  );
}

function subscribeStandalone(onStoreChange: () => void) {
  const standaloneQuery = window.matchMedia("(display-mode: standalone)");
  const overlayQuery = window.matchMedia("(display-mode: window-controls-overlay)");
  if (typeof standaloneQuery.addEventListener === "function") {
    standaloneQuery.addEventListener("change", onStoreChange);
    overlayQuery.addEventListener("change", onStoreChange);
  }
  window.addEventListener("appinstalled", onStoreChange);
  return () => {
    if (typeof standaloneQuery.removeEventListener === "function") {
      standaloneQuery.removeEventListener("change", onStoreChange);
      overlayQuery.removeEventListener("change", onStoreChange);
    }
    window.removeEventListener("appinstalled", onStoreChange);
  };
}

function subscribeOnlineStatus(onStoreChange: () => void) {
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);
  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
}

function getOfflineSnapshot(): boolean {
  return typeof navigator !== "undefined" ? !navigator.onLine : false;
}

const noopSubscribe = () => () => {};

function getClientPlatformKey(): string {
  if (typeof window === "undefined") return "other|0|0";
  const ua = window.navigator.userAgent || "";
  const isIOS =
    (/iPad|iPhone|iPod/i.test(ua) &&
      !(window as unknown as { MSStream?: unknown }).MSStream) ||
    (window.navigator.platform === "MacIntel" &&
      window.navigator.maxTouchPoints > 1);

  if (isIOS) {
    const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
    const isIosSafari = /Safari/i.test(ua) && !isOtherIosBrowser;
    return `ios|1|${isIosSafari ? "1" : "0"}`;
  }

  if (/Android/i.test(ua)) {
    return "android|0|0";
  }

  return "desktop|0|0";
}

function getServerPlatformKey(): string {
  return "other|0|0";
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "";

  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const waitingWorkerRef = useRef<ServiceWorker | null>(null);
  const reloadRequestedRef = useRef(false);
  const installedToastTimerRef = useRef<number | null>(null);

  const [hasNativePrompt, setHasNativePrompt] = useState(false);
  const [installedNow, setInstalledNow] = useState(false);
  const [manuallyDismissed, setManuallyDismissed] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [installedToast, setInstalledToast] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  const isStandaloneMedia = useSyncExternalStore(
    subscribeStandalone,
    detectStandalone,
    () => false
  );
  const isStandalone = isStandaloneMedia || installedNow;

  const isOffline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOfflineSnapshot,
    () => false
  );

  const platformKey = useSyncExternalStore(
    noopSubscribe,
    getClientPlatformKey,
    getServerPlatformKey
  );

  const storedBannerDismissed = useSyncExternalStore(
    noopSubscribe,
    readDismissedState,
    () => true
  );

  const platformInfo = useMemo(() => {
    const [platform, iosFlag, safariFlag] = platformKey.split("|");
    return {
      platform: platform as PwaPlatform,
      isIOS: iosFlag === "1",
      isIosSafari: safariFlag === "1",
    };
  }, [platformKey]);

  const bannerDismissed = manuallyDismissed || storedBannerDismissed;

  // Listen for native Android/Desktop install events (including any captured pre-hydration)
  useEffect(() => {
    const pwaWindow = window as PwaWindow;

    const captureDeferredPrompt = (promptEvent: BeforeInstallPromptEvent) => {
      deferredPromptRef.current = promptEvent;
      pwaWindow.__pwDeferredInstallPrompt = null;
      setHasNativePrompt(true);
    };

    if (pwaWindow.__pwDeferredInstallPrompt) {
      queueMicrotask(() => {
        if (pwaWindow.__pwDeferredInstallPrompt) {
          captureDeferredPrompt(pwaWindow.__pwDeferredInstallPrompt);
        }
      });
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      captureDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      pwaWindow.__pwDeferredInstallPrompt = null;
      setHasNativePrompt(false);
      setInstalledNow(true);
      setIosGuideOpen(false);
      setInstalledToast(true);
      if (installedToastTimerRef.current !== null) {
        window.clearTimeout(installedToastTimerRef.current);
      }
      installedToastTimerRef.current = window.setTimeout(() => {
        setInstalledToast(false);
        installedToastTimerRef.current = null;
      }, 4500);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
      if (installedToastTimerRef.current !== null) {
        window.clearTimeout(installedToastTimerRef.current);
        installedToastTimerRef.current = null;
      }
    };
  }, []);

  // Register Service Worker
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    let refreshing = false;
    const handleControllerChange = () => {
      // Only reload when the user explicitly clicked "Reload" on the update toast.
      // Never force-reload on first-visit clients.claim() or unexpected background updates.
      if (!reloadRequestedRef.current || refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

    async function registerSw() {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });

        if (registration.waiting && navigator.serviceWorker.controller) {
          waitingWorkerRef.current = registration.waiting;
          setUpdateAvailable(true);
        }

        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          if (!newWorker) return;
          newWorker.addEventListener("statechange", () => {
            if (
              newWorker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              waitingWorkerRef.current = newWorker;
              setUpdateAvailable(true);
            }
          });
        });
      } catch (err) {
        // Non-fatal: SW registration may fail in private mode or non-HTTPS non-localhost
        console.warn("PaperWala Service Worker registration skipped:", err);
      }
    }

    registerSw();

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
    };
  }, []);

  // Close iOS modal on Escape
  useEffect(() => {
    if (!iosGuideOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIosGuideOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [iosGuideOpen]);

  const canInstall = !isStandalone && (hasNativePrompt || platformInfo.isIOS);

  const openIosGuide = useCallback(() => {
    setIosGuideOpen(true);
  }, []);

  const promptInstall = useCallback(async () => {
    if (isStandalone) return;

    const deferred = deferredPromptRef.current;
    if (deferred) {
      try {
        await deferred.prompt();
        const choice = await deferred.userChoice;
        if (choice.outcome === "accepted") {
          deferredPromptRef.current = null;
          setHasNativePrompt(false);
        }
      } catch {
        // Ignore cancelled prompt errors
      }
      return;
    }

    if (platformInfo.isIOS) {
      setIosGuideOpen(true);
    }
  }, [isStandalone, platformInfo.isIOS]);

  const handleDismissBanner = useCallback(() => {
    setManuallyDismissed(true);
    writeDismissedState();
  }, []);

  const handleApplyUpdate = useCallback(() => {
    reloadRequestedRef.current = true;
    if (waitingWorkerRef.current) {
      waitingWorkerRef.current.postMessage({ type: "SKIP_WAITING" });
    } else {
      window.location.reload();
    }
  }, []);

  const contextValue = useMemo<PwaContextValue>(
    () => ({
      isStandalone,
      canInstall,
      isIOS: platformInfo.isIOS,
      isIosSafari: platformInfo.isIosSafari,
      platform: platformInfo.platform,
      isOffline,
      promptInstall,
      openIosGuide,
    }),
    [
      isStandalone,
      canInstall,
      platformInfo.isIOS,
      platformInfo.isIosSafari,
      platformInfo.platform,
      isOffline,
      promptInstall,
      openIosGuide,
    ]
  );

  const hideBannerOnRoute =
    pathname.startsWith("/admin") ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/paper-editor" ||
    pathname === "/offline";

  const showInstallBanner = canInstall && !bannerDismissed && !hideBannerOnRoute;

  return (
    <PwaContext.Provider value={contextValue}>
      {children}

      {/* Offline Status Pill */}
      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed top-[calc(0.75rem+env(safe-area-inset-top,0px))] left-1/2 -translate-x-1/2 z-[70] flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/95 text-white text-xs font-bold shadow-lg border border-slate-700/80 backdrop-blur-md"
        >
          <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>You&apos;re offline — reconnect for live paper generation</span>
        </div>
      )}

      {/* Service Worker Update Ready Toast */}
      {updateAvailable && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed top-[calc(3.5rem+env(safe-area-inset-top,0px))] left-1/2 -translate-x-1/2 z-[70] flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-emerald-950/95 text-white text-xs font-semibold shadow-xl border border-emerald-700/70 backdrop-blur-md"
        >
          <span>New PaperWala update is ready</span>
          <button
            type="button"
            onClick={handleApplyUpdate}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reload</span>
          </button>
          <button
            type="button"
            onClick={() => setUpdateAvailable(false)}
            aria-label="Dismiss update notice"
            className="p-0.5 text-emerald-300 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Installed Confirmation Toast */}
      {installedToast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] left-1/2 -translate-x-1/2 z-[70] flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-xl"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>PaperWala app installed! Open it anytime from your home screen.</span>
        </div>
      )}

      {/* Dismissible Cross-Platform Install App Banner (Android, Desktop & iOS) */}
      {showInstallBanner && (
        <aside
          aria-label="Install PaperWala App"
          className="no-print fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] left-3 right-[4.5rem] sm:right-auto sm:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:left-4 sm:w-[340px] z-[55] rounded-2xl bg-white/95 backdrop-blur-2xl border border-emerald-200/90 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.22),0_4px_14px_-2px_rgba(16,185,129,0.18)] p-3.5"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-600 to-teal-900 border border-amber-300/80 flex items-center justify-center text-white font-black text-sm shrink-0 shadow-sm">
              PW
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-slate-900 truncate">
                  Install PaperWala App
                </p>
                <button
                  type="button"
                  onClick={handleDismissBanner}
                  aria-label="Dismiss install banner"
                  className="p-0.5 -mr-1 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                {platformInfo.isIOS
                  ? "Add to your iPhone or iPad Home Screen for full-screen exam paper creation."
                  : "Get instant 1-tap access on your home screen or desktop — fast & app-like."}
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={promptInstall}
                  id="pwa-banner-install-btn"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-b from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-bold shadow-[0_3px_0_0_#065f46] active:translate-y-0.5 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{platformInfo.isIOS ? "How to Install" : "Install App"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDismissBanner}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Not now
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* iOS Add to Home Screen Instructions Modal */}
      {iosGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-modal-title"
          className="no-print fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-sm p-3 sm:p-4"
          onClick={() => setIosGuideOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 via-emerald-600 to-teal-900 border-2 border-amber-300 flex items-center justify-center text-white font-black text-base shrink-0">
                  PW
                </div>
                <div>
                  <h2
                    id="ios-install-modal-title"
                    className="text-base font-black text-slate-900"
                  >
                    Install PaperWala on iPhone / iPad
                  </h2>
                  <p className="text-xs text-slate-500">
                    Works full-screen right from your Home Screen
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIosGuideOpen(false)}
                aria-label="Close installation guide"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!platformInfo.isIosSafari && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 leading-relaxed">
                <strong>Tip:</strong> For the cleanest Home Screen installation on iOS,
                open <strong>www.paperwala.world</strong> in <strong>Safari</strong> (or use
                your browser&apos;s Share button on iOS 16.4+).
              </div>
            )}

            <ol className="space-y-3 text-xs sm:text-sm text-slate-700">
              <li className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <div className="space-y-1">
                  <p className="font-bold text-slate-900 flex items-center gap-1.5">
                    <span>Tap the Share button</span>
                    <Share className="w-4 h-4 text-sky-600 inline shrink-0" />
                  </p>
                  <p className="text-xs text-slate-600">
                    Located in Safari&apos;s bottom toolbar (or top-right on iPad).
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div className="space-y-1">
                  <p className="font-bold text-slate-900 flex items-center gap-1.5">
                    <span>Scroll &amp; tap &ldquo;Add to Home Screen&rdquo;</span>
                    <PlusSquare className="w-4 h-4 text-emerald-600 inline shrink-0" />
                  </p>
                  <p className="text-xs text-slate-600">
                    Scroll down in the share sheet until you see Add to Home Screen.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <div className="space-y-1">
                  <p className="font-bold text-slate-900 flex items-center gap-1.5">
                    <span>Tap &ldquo;Add&rdquo; to finish</span>
                    <Smartphone className="w-4 h-4 text-emerald-600 inline shrink-0" />
                  </p>
                  <p className="text-xs text-slate-600">
                    PaperWala will appear on your Home Screen just like a native app.
                  </p>
                </div>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setIosGuideOpen(false)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-b from-emerald-500 to-teal-600 text-white font-bold text-sm shadow-[0_4px_0_0_#065f46] active:translate-y-0.5 transition-all cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </PwaContext.Provider>
  );
}

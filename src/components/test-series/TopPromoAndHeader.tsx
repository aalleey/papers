"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun, Sparkles, Crown, LogIn, UserPlus, LogOut, User } from "lucide-react";
import type { ClientUser } from "@/lib/types";
import type { ResolvedTestSeriesAccess } from "@/lib/test-series/permissions";
import type { TestSeriesTheme } from "@/lib/test-series/types";

export interface TopPromoAndHeaderProps {
  theme: TestSeriesTheme;
  onToggleTheme: () => void;
  onNavigate: (hash: string) => void;
  client: ClientUser | null;
  access: ResolvedTestSeriesAccess;
  onLogout: () => void;
}

function getRemainingParts() {
  const now = new Date();
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);
  const diffSec = Math.max(0, Math.floor((endOfDay.getTime() - now.getTime()) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  return {
    h: String(h).padStart(2, "0"),
    m: String(m).padStart(2, "0"),
    s: String(s).padStart(2, "0"),
  };
}

export function TopPromoAndHeader({
  theme,
  onToggleTheme,
  onNavigate,
  client,
  access,
  onLogout,
}: TopPromoAndHeaderProps) {
  const [countdown, setCountdown] = useState({ h: "08", m: "42", s: "15" });

  useEffect(() => {
    setCountdown(getRemainingParts());
    const id = window.setInterval(() => {
      setCountdown(getRemainingParts());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <>
      {/* Top Early Bird Promo Strip (hidden for Pro users) */}
      {!access.isPro && (
        <div className="ts-promo ts-no-print" role="region" aria-label="Early Bird Offer">
          <div className="ts-promo-inner">
            <span className="inline-flex items-center gap-1.5 font-extrabold tracking-tight">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Early Bird: Pro for Rs 1,000 instead of Rs 4,000</span>
            </span>

            <span className="inline-flex items-center gap-1 text-xs" aria-label="Offer countdown">
              <span className="ts-countdown-tile">{countdown.h}h</span>
              <span>:</span>
              <span className="ts-countdown-tile">{countdown.m}m</span>
              <span>:</span>
              <span className="ts-countdown-tile">{countdown.s}s</span>
            </span>

            <button
              type="button"
              onClick={() => onNavigate("plans")}
              className="px-3 py-1 rounded-full bg-white text-[#12224a] hover:bg-amber-100 font-extrabold text-xs transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              <Crown className="w-3 h-3 text-[#c94a0a]" />
              <span>Go Pro</span>
            </button>
          </div>
        </div>
      )}

      {/* Standalone Sticky Header */}
      <header className="ts-header ts-no-print">
        <div className="ts-header-inner">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="flex items-center gap-2.5 text-left cursor-pointer min-w-0 bg-transparent border-0 p-0"
            >
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm text-white shrink-0"
                style={{ background: "linear-gradient(135deg, #12224a 0%, #2350c8 100%)" }}
              >
                PW
              </span>
              <span className="min-w-0">
                <span
                  className="block font-black text-sm sm:text-base tracking-tight leading-none truncate"
                  style={{ color: "var(--ts-ink)" }}
                >
                  PaperWala
                </span>
                <span
                  className="block text-[10px] font-extrabold tracking-widest uppercase mt-0.5 truncate"
                  style={{ color: "var(--ts-accent)" }}
                >
                  TEST SERIES 2027
                </span>
              </span>
            </button>

            <span
              className={`ts-badge ${
                access.isPro ? "ts-badge-pro" : "ts-badge-free"
              } hidden sm:inline-flex shrink-0`}
            >
              {access.isPro ? (
                <>
                  <Crown className="w-3 h-3" />
                  <span>Pro</span>
                </>
              ) : (
                "Free demo"
              )}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? "Switch to Light mode" : "Switch to Dark Navy mode"}
              title={theme === "dark" ? "Light mode" : "Dark Navy mode"}
              className="ts-btn ts-btn-outline px-2.5 py-2"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
              <span className="hidden md:inline text-xs">
                {theme === "dark" ? "Light" : "Dark"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("plans")}
              className="ts-btn ts-btn-ghost text-xs sm:text-[13px] px-2.5 py-2"
            >
              Pricing
            </button>

            {client ? (
              <div className="flex items-center gap-2">
                <div
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold max-w-[180px]"
                  style={{
                    background: "var(--ts-accent-soft)",
                    color: "var(--ts-ink)",
                    border: "1px solid var(--ts-line)",
                  }}
                  title={client.academyName || client.fullName}
                >
                  <User className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--ts-accent)" }} />
                  <span className="truncate">{client.academyName || client.fullName}</span>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="ts-btn ts-btn-outline text-xs px-3 py-2"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate("login")}
                  className="ts-btn ts-btn-outline text-xs sm:text-[13px] px-3 py-2 hidden sm:inline-flex"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Log in</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("signup")}
                  className="ts-btn ts-btn-primary text-xs sm:text-[13px] px-3 sm:px-3.5 py-2"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Sign up</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}

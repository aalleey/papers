// src/app/login/page.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Lock,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useMonetizationMode } from "@/lib/monetization-client";
import { isSuperAdminIdentifier } from "@/lib/admin-permissions";

export default function LoginPage() {
  const router = useRouter();
  const { paywallEnabled } = useMonetizationMode();
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const reason = new URLSearchParams(window.location.search).get("reason");
    if (reason === "another_device") {
      return "Your account was signed in on another device. Only one active device is allowed at a time.";
    }
    if (reason === "inactivity") {
      return "You were automatically signed out after 10 minutes of inactivity. Please sign in again.";
    }
    return null;
  });
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [adminMeta, setAdminMeta] = useState<{
    name: string;
    isSubAdmin: boolean;
    landingPath: string;
  }>({
    name: "Ali Khaliq",
    isSubAdmin: false,
    landingPath: "/admin/users",
  });

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/client/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailOrPhone.trim(),
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Invalid login credentials. Please try again.");
        return;
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("pw-auth-changed"));
      }

      // If Super Admin or Sub-Admin, show admin console choice
      if (
        data.isAdmin ||
        isSuperAdminIdentifier(data.client?.email) ||
        isSuperAdminIdentifier(data.client?.phone) ||
        isSuperAdminIdentifier(emailOrPhone)
      ) {
        setAdminMeta({
          name: data.client?.fullName || "Ali Khaliq",
          isSubAdmin: Boolean(data.isSubAdmin),
          landingPath: data.adminLandingPath || "/admin/users",
        });
        setAdminLoggedIn(true);
        return;
      }

      // If educator profile is pending verification (and paywall is enabled & not on Free Demo Trial), route to verification hold page
      if (
        paywallEnabled &&
        data.client?.subscription?.status !== "trial" &&
        (data.client?.subscription?.status === "pending_verification" ||
          data.client?.isVerified === false ||
          data.isPendingVerification)
      ) {
        router.push("/verification-pending");
        router.refresh();
        return;
      }

      router.push("/select-questions");
      router.refresh();
    } catch {
      setError("Network or server connection issue. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#f4f6fb] dark:bg-[#0e1527] text-[#13213f] dark:text-[#e8ecf5] flex flex-col justify-center py-6 sm:py-12 px-3.5 sm:px-6 lg:px-8 selection:bg-[#2350c8] selection:text-white">
      {/* Top Segmented Tab Track */}
      <div className="relative z-10 w-full max-w-md mx-auto mb-5 sm:mb-6 flex justify-center">
        <div className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-xl w-full max-w-[320px] sm:w-auto sm:max-w-none bg-[#e3e8f0] dark:bg-[#0a101f] border border-[#dfe4ed] dark:border-[#2a3450]">
          <Link
            href="/login"
            className="px-4 py-2 sm:py-1.5 rounded-[9px] bg-white dark:bg-[#151e35] text-[#2350c8] dark:text-[#a8c0ff] font-extrabold text-xs shadow-[0_2px_6px_rgba(19,33,63,0.08)] flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Sign In</span>
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 sm:py-1.5 rounded-[9px] text-[#3a4766] dark:text-[#c3cadb] hover:text-[#13213f] dark:hover:text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2350c8] dark:text-[#a8c0ff] shrink-0" />
            <span>Register</span>
          </Link>
        </div>
      </div>

      <div className="relative z-10 w-full max-w-md mx-auto text-center space-y-1.5 sm:space-y-2">
        <div className="flex justify-center">
          <BrandLogo size="md" subtitle="Pakistan's #1 Exam Paper Generator" className="sm:hidden" />
          <BrandLogo size="lg" subtitle="Pakistan's #1 Exam Paper Generator" className="hidden sm:inline-flex" />
        </div>
      </div>

      <div className="relative z-10 mt-5 sm:mt-6 w-full max-w-md mx-auto">
        {adminLoggedIn ? (
          <div className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] shadow-[0_2px_10px_rgba(19,33,63,0.04)] overflow-hidden text-center animate-in zoom-in-95 duration-200">
            {/* Deep Navy Brand Strip */}
            <div
              className="bg-[#12224a] dark:bg-[#1b2950] px-6 py-6 text-white border-b border-white/10 space-y-2"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 88% 20%, rgba(81, 121, 234, 0.28) 0%, transparent 45%), radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)",
                backgroundSize: "100% 100%, 22px 22px",
              }}
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-white/12 border border-white/20 text-[#a8c0ff] flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Welcome, {adminMeta.name}!
              </h2>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/12 text-white border border-white/20">
                <Sparkles className="w-3.5 h-3.5 text-[#e9b453]" />
                <span>
                  {adminMeta.isSubAdmin
                    ? "Authenticated as Sub-Admin (Limited Access)"
                    : "Authenticated as Super Admin"}
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-7 space-y-5">
              <p className="text-xs text-[#3a4766] dark:text-[#c3cadb] font-medium">
                Choose an option below to proceed:
              </p>

              <div className="space-y-3">
                <Link
                  href={adminMeta.landingPath}
                  id="btn-goto-admin-panel"
                  className="w-full py-3.5 px-5 bg-[#12224a] hover:bg-[#1b2950] text-white font-bold text-sm rounded-[10px] border border-white/10 transition-colors flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <ShieldCheck className="w-5 h-5 text-[#a8c0ff]" />
                  <span>Admin Panel</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link
                  href="/select-questions"
                  id="btn-goto-generator"
                  className="w-full py-3.5 px-5 bg-[#2350c8] hover:bg-[#1a3c9c] dark:bg-[#5179ea] dark:hover:bg-[#3d66db] text-white font-bold text-sm rounded-[10px] transition-colors flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <BookOpen className="w-5 h-5 text-white/90" />
                  <span>Question Bank &amp; Exam Generator</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>

              <div className="pt-3 border-t border-[#dfe4ed] dark:border-[#2a3450] text-center">
                <Link
                  href="/"
                  className="text-xs font-bold text-[#3a4766] dark:text-[#c3cadb] hover:text-[#2350c8] dark:hover:text-[#a8c0ff] transition-colors"
                >
                  &larr; Back to Homepage
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] shadow-[0_2px_10px_rgba(19,33,63,0.04)] overflow-hidden">
            {/* Deep Navy Brand Accent Header Strip */}
            <div
              className="bg-[#12224a] dark:bg-[#1b2950] px-5 sm:px-7 py-5 text-center border-b border-white/10"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 88% 20%, rgba(81, 121, 234, 0.28) 0%, transparent 45%), radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)",
                backgroundSize: "100% 100%, 22px 22px",
              }}
            >
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Sign In to Your Account
              </h1>
              <p className="text-xs text-white/80 max-w-sm mx-auto font-medium leading-relaxed mt-1">
                Welcome back! Access your question bank, past generated papers, and custom school templates.
              </p>
            </div>

            <div className="p-5 sm:p-7 space-y-5 sm:space-y-6">
              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-[#b4321f] dark:text-[#f87171] text-xs font-semibold flex items-start gap-2">
                  <span className="font-bold shrink-0">⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block text-xs font-bold text-[#13213f] dark:text-[#e8ecf5] mb-1.5">
                    Mobile / WhatsApp or Email:
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#66708a] dark:text-[#949db3] absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                    <input
                      type="text"
                      required
                      autoComplete="username"
                      placeholder="0300-1234567 or teacher@school.com"
                      value={emailOrPhone}
                      onChange={(e) => setEmailOrPhone(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-3 sm:py-2.5 bg-[#f4f6fb] dark:bg-[#0e1527] focus:bg-white dark:focus:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] focus:border-[#2350c8] dark:focus:border-[#5179ea] rounded-[10px] outline-none focus:ring-3 focus:ring-[#2350c8]/15 dark:focus:ring-[#5179ea]/20 text-[#13213f] dark:text-[#e8ecf5] font-semibold placeholder:text-[#66708a] dark:placeholder:text-[#949db3] text-base sm:text-sm transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#13213f] dark:text-[#e8ecf5] mb-1.5">
                    Password:
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#66708a] dark:text-[#949db3] absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-11 py-3 sm:py-2.5 bg-[#f4f6fb] dark:bg-[#0e1527] focus:bg-white dark:focus:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] focus:border-[#2350c8] dark:focus:border-[#5179ea] rounded-[10px] outline-none focus:ring-3 focus:ring-[#2350c8]/15 dark:focus:ring-[#5179ea]/20 text-[#13213f] dark:text-[#e8ecf5] font-semibold placeholder:text-[#66708a] dark:placeholder:text-[#949db3] text-base sm:text-sm transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#66708a] hover:text-[#13213f] dark:text-[#949db3] dark:hover:text-[#e8ecf5] p-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 rounded-[10px] bg-[#2350c8] hover:bg-[#1a3c9c] dark:bg-[#5179ea] dark:hover:bg-[#3d66db] text-white font-extrabold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-55 cursor-pointer"
                  >
                    <span>{loading ? "Signing in..." : "Sign In to PaperWala"}</span>
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
              </form>

              <div className="pt-4 border-t border-[#dfe4ed] dark:border-[#2a3450] text-center space-y-3">
                <p className="text-xs text-[#3a4766] dark:text-[#c3cadb] font-medium">
                  Don&apos;t have an account yet?
                </p>
                <Link
                  href="/register"
                  className="w-full py-2.5 px-4 rounded-[10px] bg-[#f4f6fb] hover:bg-[#e9eefc] dark:bg-[#0e1527] dark:hover:bg-[#1a2852] border border-[#dfe4ed] dark:border-[#2a3450] hover:border-[#2350c8] dark:hover:border-[#5179ea] text-[#13213f] dark:text-[#e8ecf5] hover:text-[#2350c8] dark:hover:text-[#a8c0ff] font-extrabold text-xs transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#2350c8] dark:text-[#a8c0ff]" />
                  <span>Register New Account</span>
                </Link>
                <div className="text-[11px] text-[#66708a] dark:text-[#949db3] font-medium flex items-center justify-center gap-1 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0b7a55] dark:text-[#34b583]" />
                  <span>Safe, fast, and board-standard examination platform</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

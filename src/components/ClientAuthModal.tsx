// src/components/ClientAuthModal.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  X,
  Lock,
  Sparkles,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
  Phone,
} from "lucide-react";
import { ClientUser } from "@/lib/types";
import { useMonetizationMode } from "@/lib/monetization-client";
import { isSuperAdminIdentifier } from "@/lib/admin-permissions";

interface ClientAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (client: ClientUser) => void;
  initialMode?: "login" | "signup";
}

export function ClientAuthModal({
  isOpen,
  onClose,
  onSuccess,
}: ClientAuthModalProps) {
  const { paywallEnabled } = useMonetizationMode();
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adminClient, setAdminClient] = useState<ClientUser | null>(null);
  const [adminLandingPath, setAdminLandingPath] = useState("/admin/users");
  const [isSubAdmin, setIsSubAdmin] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const cleanIdentifier = emailOrPhone.trim();
      const res = await fetch("/api/auth/client/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanIdentifier,
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Invalid credentials. Please check your username/phone and password.");
        return;
      }

      if (data.client) {
        // If Super Admin or Sub-Admin, give options
        if (
          data.isAdmin ||
          isSuperAdminIdentifier(data.client?.email) ||
          isSuperAdminIdentifier(data.client?.phone) ||
          isSuperAdminIdentifier(cleanIdentifier)
        ) {
          setAdminLandingPath(data.adminLandingPath || "/admin/users");
          setIsSubAdmin(Boolean(data.isSubAdmin));
          setAdminClient(data.client);
          return;
        }

        if (
          paywallEnabled &&
          data.client?.subscription?.status !== "trial" &&
          (data.client?.subscription?.status === "pending_verification" ||
            data.client?.isVerified === false ||
            data.isPendingVerification)
        ) {
          window.location.href = "/verification-pending";
          return;
        }
        onSuccess(data.client);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("pw-auth-changed"));
        }
        onClose();
      }
    } catch {
      setError("Network or server connection issue. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e1527]/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative max-w-md w-full">
        <div className="relative rounded-2xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] shadow-[0_20px_50px_rgba(19,33,63,0.28)] animate-in zoom-in-95 duration-200 text-[#13213f] dark:text-[#e8ecf5] overflow-hidden">
          {/* Deep Navy Brand Accent Header Strip */}
          <div
            className="relative bg-[#12224a] dark:bg-[#1b2950] px-6 pt-6 pb-5 text-center border-b border-white/10"
            style={{
              backgroundImage:
                "radial-gradient(circle at 88% 20%, rgba(81, 121, 234, 0.28) 0%, transparent 45%), radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)",
              backgroundSize: "100% 100%, 22px 22px",
            }}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute right-3.5 top-3.5 p-2 rounded-[10px] bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 hover:text-white transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 text-white text-[11px] font-bold border border-white/20 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#e9b453]" />
              <span>PaperWala &bull; پیپر والا</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Sign In to Your Account
            </h2>
            <p className="text-xs text-white/75 max-w-xs mx-auto font-medium mt-1">
              Sign in to access your question bank, past generated papers, and custom school branding.
            </p>
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            {/* Error Notification */}
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-[#b4321f] dark:text-[#f87171] text-xs font-semibold flex items-start gap-2 animate-in fade-in">
                <span className="font-bold shrink-0">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {adminClient ? (
              <div className="space-y-5 text-center animate-in zoom-in-95 duration-200">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#12224a] dark:bg-[#1b2950] border border-[#2350c8]/30 text-white flex items-center justify-center shadow-[0_8px_20px_rgba(35,80,200,0.22)]">
                  <ShieldCheck className="w-7 h-7 text-[#a8c0ff]" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-black text-[#13213f] dark:text-[#e8ecf5]">
                    Welcome, {adminClient.fullName || "Ali Khaliq"}!
                  </h3>
                  <p className="text-xs text-[#3a4766] dark:text-[#c3cadb]">
                    {isSubAdmin
                      ? "Logged in as Sub-Admin with assigned panel permissions."
                      : "Logged in with Super Administrator privileges. Where would you like to go?"}
                  </p>
                </div>

                <div className="space-y-2.5 pt-1">
                  <Link
                    href={adminLandingPath}
                    onClick={onClose}
                    className="w-full py-3 px-4 bg-[#12224a] hover:bg-[#1b2950] text-white font-bold text-xs rounded-[10px] border border-white/10 flex items-center justify-center gap-2 group transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#a8c0ff]" />
                    <span>Admin Panel</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      onSuccess(adminClient);
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(new Event("pw-auth-changed"));
                      }
                      onClose();
                    }}
                    className="w-full py-3 px-4 bg-[#2350c8] hover:bg-[#1a3c9c] dark:bg-[#5179ea] dark:hover:bg-[#3d66db] text-white font-bold text-xs rounded-[10px] flex items-center justify-center gap-2 group transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-white/90" />
                    <span>Continue to Paper Generator</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Sign In Form */}
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-[#13213f] dark:text-[#e8ecf5] mb-1.5">
                      Mobile / WhatsApp or Email <span className="text-[#b4321f] dark:text-[#f87171]">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#66708a] dark:text-[#949db3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        placeholder="0300-1234567 or teacher@school.com"
                        value={emailOrPhone}
                        onChange={(e) => setEmailOrPhone(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-[#f4f6fb] dark:bg-[#0e1527] focus:bg-white dark:focus:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] rounded-[10px] outline-none focus:border-[#2350c8] dark:focus:border-[#5179ea] focus:ring-3 focus:ring-[#2350c8]/15 dark:focus:ring-[#5179ea]/20 text-[#13213f] dark:text-[#e8ecf5] font-semibold placeholder:text-[#66708a] dark:placeholder:text-[#949db3] text-xs transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-[#13213f] dark:text-[#e8ecf5] mb-1.5">
                      Password <span className="text-[#b4321f] dark:text-[#f87171]">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#66708a] dark:text-[#949db3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-10 py-2.5 bg-[#f4f6fb] dark:bg-[#0e1527] focus:bg-white dark:focus:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] rounded-[10px] outline-none focus:border-[#2350c8] dark:focus:border-[#5179ea] focus:ring-3 focus:ring-[#2350c8]/15 dark:focus:ring-[#5179ea]/20 text-[#13213f] dark:text-[#e8ecf5] font-semibold placeholder:text-[#66708a] dark:placeholder:text-[#949db3] text-xs transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#66708a] hover:text-[#13213f] dark:text-[#949db3] dark:hover:text-[#e8ecf5] p-1 cursor-pointer"
                        tabIndex={-1}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Primary Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 bg-[#2350c8] hover:bg-[#1a3c9c] dark:bg-[#5179ea] dark:hover:bg-[#3d66db] text-white font-extrabold text-sm rounded-[10px] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 mt-2 cursor-pointer"
                  >
                    <span>{loading ? "Signing in..." : "Sign In to PaperWala"}</span>
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </form>

                {/* Trust Badges */}
                <div className="pt-3 border-t border-[#dfe4ed] dark:border-[#2a3450] flex items-center justify-around text-[11px] text-[#3a4766] dark:text-[#c3cadb] font-semibold">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0b7a55] dark:text-[#34b583]" />
                    <span>Official BISE System</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2350c8] dark:text-[#a8c0ff]" />
                    <span>Secure Educator Portal</span>
                  </div>
                </div>

                {/* Link to Registration page */}
                <div className="text-center text-xs pt-1">
                  <Link
                    href="/register"
                    onClick={onClose}
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-[10px] bg-[#f4f6fb] hover:bg-[#e9eefc] dark:bg-[#0e1527] dark:hover:bg-[#1a2852] border border-[#dfe4ed] dark:border-[#2a3450] hover:border-[#2350c8] dark:hover:border-[#5179ea] font-bold text-[#2350c8] dark:text-[#a8c0ff] transition-colors"
                  >
                    <span>Don&apos;t have an account? Register Account</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

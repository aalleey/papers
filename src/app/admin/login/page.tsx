"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { isSuperAdminIdentifier } from "@/lib/admin-permissions";

export default function AdminLoginPage() {
  const router = useRouter();
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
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
        setError(data.error || "Invalid admin credentials. Please try again.");
        return;
      }

      const isAdmin =
        Boolean(data.isAdmin) ||
        isSuperAdminIdentifier(data.client?.email) ||
        isSuperAdminIdentifier(data.client?.phone) ||
        isSuperAdminIdentifier(emailOrPhone);

      if (!isAdmin) {
        setError("This account does not have Admin Control Center access.");
        return;
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("pw-auth-changed"));
      }

      router.push(data.adminLandingPath || "/admin/users");
      router.refresh();
    } catch {
      setError("Network or server error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col items-center justify-center py-8 px-4 overflow-x-clip">
      {/* Ambient refraction backdrop */}
      <div
        className="pointer-events-none fixed -top-24 left-1/2 -translate-x-1/2 w-[360px] sm:w-[540px] h-[260px] rounded-full bg-gradient-to-tr from-emerald-500/20 via-teal-400/15 to-indigo-500/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md space-y-5">
        <div className="flex items-center justify-between gap-3">
          <BrandLogo size="sm" subtitle="Admin Console" />
          <ThemeToggle variant="pill" />
        </div>

        <GlassCard className="w-full rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-white/15">
          <div className="space-y-2 mb-6">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-600/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
              Admin Control Center
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Admin Sign In</span>
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Sign in with your Super Admin or Sub-Admin credentials to manage PaperWala.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Email or Mobile
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder="admin@paperwala.world"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0d0d0d] text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0d0d0d] text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <GlassButton
              type="submit"
              disabled={loading}
              material="tinted"
              size="lg"
              icon={<ArrowRight className="w-4 h-4" />}
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md"
            >
              {loading ? "Signing in..." : "Sign In to Admin Console"}
            </GlassButton>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <Link href="/login" className="hover:text-emerald-600 dark:hover:text-emerald-400 font-semibold">
              Educator Sign In
            </Link>
            <Link href="/" className="hover:text-slate-800 dark:hover:text-white font-semibold">
              Back to Home
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

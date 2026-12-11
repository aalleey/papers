"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Building,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import type { ClientUser } from "@/lib/types";
import { invalidateClientMeCache } from "@/lib/client-auth-cache";

export interface TestSeriesAuthViewProps {
  mode: "login" | "signup";
  onSwitchMode: (mode: "login" | "signup") => void;
  onAuthSuccess: (client: ClientUser | null) => void;
  onNavigate: (hash: string) => void;
}

export function TestSeriesAuthView({
  mode,
  onSwitchMode,
  onAuthSuccess,
  onNavigate,
}: TestSeriesAuthViewProps) {
  const [fullName, setFullName] = useState("");
  const [academyName, setAcademyName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "signup") {
      if (!fullName.trim()) {
        setError("Full name is required.");
        return;
      }
      if (!email.trim()) {
        setError("Email or phone is required.");
        return;
      }
      if (!password || password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
    } else {
      if (!email.trim() || !password) {
        setError("Please enter your email/phone and password.");
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/client/login" : "/api/auth/client/signup";
      const payload =
        mode === "login"
          ? {
              email: email.trim(),
              password,
            }
          : {
              fullName: fullName.trim(),
              academyName: academyName.trim() || "My School / Academy",
              phone: phone.trim() || undefined,
              email: email.trim(),
              password,
              mode: "trial",
              planId: "free",
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        setError(
          data.error ||
            (mode === "login"
              ? "Invalid login credentials. Please try again."
              : "Failed to create account. Please try again.")
        );
        return;
      }

      invalidateClientMeCache();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("pw-auth-changed"));
      }
      onAuthSuccess(data.client ?? null);
      onNavigate("dashboard");
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-4 space-y-5">
      <div className="ts-hero text-center py-6 px-5">
        <div className="relative z-10 space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/15 text-white border border-white/20">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
            <span>Unified PaperWala Account</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-white m-0">
            {mode === "login"
              ? "Sign in to PaperWala Test Series"
              : "Create Your Educator Account"}
          </h1>
          <p className="text-xs text-white/80 m-0">
            {mode === "login"
              ? "Access your unlocked classes, academy branding, and Word (.docx) exports."
              : "One PaperWala account works across both Paper Studio and Test Series 2027."}
          </p>
        </div>
      </div>

      <div className="ts-card space-y-5">
        {/* Mode Switcher */}
        <div className="ts-tabs w-full flex" role="tablist" aria-label="Authentication Mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => {
              setError(null);
              onSwitchMode("login");
            }}
            className={`ts-tab flex-1 inline-flex items-center justify-center gap-1.5 ${
              mode === "login" ? "active" : ""
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Log in</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            onClick={() => {
              setError(null);
              onSwitchMode("signup");
            }}
            className={`ts-tab flex-1 inline-flex items-center justify-center gap-1.5 ${
              mode === "signup" ? "active" : ""
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Sign up free</span>
          </button>
        </div>

        {error && (
          <div
            className="p-3 rounded-xl text-xs font-bold"
            style={{
              background: "rgba(180, 50, 31, 0.12)",
              color: "var(--ts-danger)",
              border: "1px solid var(--ts-danger)",
            }}
            role="alert"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {mode === "signup" && (
            <>
              <div className="space-y-1">
                <label className="block font-extrabold" style={{ color: "var(--ts-ink)" }}>
                  Full Name *
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: "var(--ts-muted)" }}
                  />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Muhammad Ali"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl text-xs font-semibold outline-none"
                    style={{
                      background: "var(--ts-bg)",
                      color: "var(--ts-ink)",
                      border: "1px solid var(--ts-line)",
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-extrabold" style={{ color: "var(--ts-ink)" }}>
                  School / Academy Name
                </label>
                <div className="relative">
                  <Building
                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: "var(--ts-muted)" }}
                  />
                  <input
                    type="text"
                    value={academyName}
                    onChange={(e) => setAcademyName(e.target.value)}
                    placeholder="e.g. Al-Noor Science Academy"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl text-xs font-semibold outline-none"
                    style={{
                      background: "var(--ts-bg)",
                      color: "var(--ts-ink)",
                      border: "1px solid var(--ts-line)",
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-extrabold" style={{ color: "var(--ts-ink)" }}>
                  WhatsApp / Phone
                </label>
                <div className="relative">
                  <Phone
                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: "var(--ts-muted)" }}
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0300-1234567"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl text-xs font-semibold outline-none"
                    style={{
                      background: "var(--ts-bg)",
                      color: "var(--ts-ink)",
                      border: "1px solid var(--ts-line)",
                    }}
                  />
                </div>
              </div>
            </>
          )}

          <div className="space-y-1">
            <label className="block font-extrabold" style={{ color: "var(--ts-ink)" }}>
              {mode === "login" ? "Email or Mobile Number *" : "Email Address (or Mobile) *"}
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--ts-muted)" }}
              />
              <input
                type="text"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  mode === "login"
                    ? "0300-1234567 or teacher@school.com"
                    : "teacher@school.com"
                }
                className="w-full pl-9 pr-3 py-2.5 rounded-xl text-xs font-semibold outline-none"
                style={{
                  background: "var(--ts-bg)",
                  color: "var(--ts-ink)",
                  border: "1px solid var(--ts-line)",
                }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block font-extrabold" style={{ color: "var(--ts-ink)" }}>
              Password *
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--ts-muted)" }}
              />
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "signup" ? "At least 6 characters" : "Enter your password"}
                className="w-full pl-9 pr-10 py-2.5 rounded-xl text-xs font-semibold outline-none"
                style={{
                  background: "var(--ts-bg)",
                  color: "var(--ts-ink)",
                  border: "1px solid var(--ts-line)",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-transparent border-0 p-1 cursor-pointer"
                style={{ color: "var(--ts-muted)" }}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="ts-btn ts-btn-primary w-full py-2.5 mt-2"
          >
            <span>
              {loading
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating account..."
                : mode === "login"
                ? "Sign In to Test Series"
                : "Create Free Account"}
            </span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}

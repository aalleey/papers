"use client";

import React, { useState, useEffect } from "react";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AuthUser } from "@/lib/auth";
import {
  HelpCircle,
  Upload,
  Globe2,
  GraduationCap,
  Book,
  Bookmark,
  Layers,
  LogOut,
  Menu,
  X,
  Users,
  Sparkles,
  ExternalLink,
  FileText,
  WalletCards,
  Flag,
  MessageCircle,
  SlidersHorizontal,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

interface AdminNavProps {
  user: AuthUser | null;
}

const primaryNavItems = [
  { href: "/admin/users", label: "Educators", badge: "CRM", icon: Users },
  { href: "/admin/settings", label: "Ad / Paid Model", badge: "Live", icon: SlidersHorizontal },
  { href: "/admin/support", label: "Support Chat", badge: "Live", icon: MessageCircle },
  { href: "/admin/finance", label: "Finance & Invoices", badge: "Ledger", icon: WalletCards },
  { href: "/admin/reports", label: "Flagged Questions", badge: "Queue", icon: Flag },
  { href: "/admin/questions", label: "Questions Bank", badge: "KaTeX", icon: HelpCircle },
  { href: "/admin/import", label: "HTML & CSV Import", badge: "Bulk", icon: Upload },
];

const curriculumNavItems = [
  { href: "/admin/boards", label: "Education Boards", icon: Globe2 },
  { href: "/admin/courses", label: "Class Courses", icon: GraduationCap },
  { href: "/admin/subjects", label: "Subjects", icon: Book },
  { href: "/admin/chapters", label: "Chapters & Units", icon: Layers },
  { href: "/admin/topics", label: "Syllabus Topics", icon: Bookmark },
];

export function AdminNav({ user }: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpenPathname, setMobileOpenPathname] = useState<string | null>(null);
  const mobileOpen = mobileOpenPathname === pathname;
  const setMobileOpen = (open: boolean) => setMobileOpenPathname(open ? pathname : null);

  useEffect(() => {
    if (!user || user.role !== "admin") {
      router.push("/login");
    }
  }, [user, router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await fetch("/api/auth/client/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      {/* Mobile & Tablet Top Command Bar (< lg) */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between gap-2 min-w-0 bg-slate-950 text-white px-3 sm:px-5 h-14 border-b border-slate-800 shadow-sm">
        <div className="min-w-0 truncate">
          <BrandLogo size="sm" theme="dark" subtitle="Admin Console" />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <ThemeToggle variant="icon" />
          <NextLink
            href="/select-questions"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generator</span>
          </NextLink>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden animate-in fade-in duration-150"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Dark SaaS Sidebar (Desktop permanent lg+, Mobile/Tablet slide-over drawer) */}
      <aside
        className={`fixed lg:sticky top-0 bottom-0 left-0 z-50 lg:z-20 w-72 lg:w-64 xl:w-72 bg-slate-950 border-r border-slate-800/90 text-slate-300 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 h-screen shrink-0 shadow-2xl lg:shadow-none ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="px-4 h-16 border-b border-slate-800/80 flex items-center justify-between shrink-0">
          <BrandLogo size="sm" theme="dark" subtitle="Admin Console" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Workspace Switcher */}
        <div className="p-3 border-b border-slate-800/80 space-y-1.5 shrink-0">
          <NextLink
            href="/select-questions"
            onClick={() => setMobileOpen(false)}
            className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Exam Generator</span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </NextLink>

          <NextLink
            href="/quick-paper"
            onClick={() => setMobileOpen(false)}
            className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-white font-semibold text-xs transition-colors flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span>Quick Paper Studio</span>
            </span>
            <ExternalLink className="w-3 h-3 text-slate-500" />
          </NextLink>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {/* Section 1: Core Operations */}
          <div className="space-y-1">
            <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Operations &amp; CRM
            </div>
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
              return (
                <NextLink
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold"
                      : "text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-emerald-400" : "text-slate-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                        isActive
                          ? "bg-emerald-500 text-slate-950"
                          : "bg-slate-900 text-slate-400 border border-slate-800"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </NextLink>
              );
            })}
          </div>

          {/* Section 2: Curriculum Hierarchy */}
          <div className="space-y-1">
            <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Curriculum Taxonomy
            </div>
            {curriculumNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <NextLink
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold"
                      : "text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-emerald-400" : "text-slate-400"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </NextLink>
              );
            })}
          </div>
        </nav>

        {/* User Profile & Logout Footer */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950 shrink-0 space-y-2">
          <ThemeToggle variant="full" className="w-full" />
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                {(user?.email || "A").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">
                  {user?.email || "Admin User"}
                </div>
                <div className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Super Admin</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

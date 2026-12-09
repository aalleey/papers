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
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { GlassButton } from "@/components/liquid-glass";
import {
  type AdminPermissionKey,
  getFirstAllowedAdminRoute,
  getRequiredPermissionForAdminPath,
  hasAdminPermission,
  isSuperAdminIdentifier,
} from "@/lib/admin-permissions";

interface AdminNavProps {
  user: AuthUser | null;
}

const primaryNavItems: Array<{
  href: string;
  label: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: AdminPermissionKey | "super_admin";
}> = [
  { href: "/admin/users", label: "Educators", badge: "CRM", icon: Users, permission: "users" },
  { href: "/admin/subadmins", label: "Sub-Admins", badge: "RBAC", icon: ShieldCheck, permission: "super_admin" },
  { href: "/admin/settings", label: "Ad / Paid Model", badge: "Live", icon: SlidersHorizontal, permission: "settings" },
  { href: "/admin/support", label: "Support Chat", badge: "Live", icon: MessageCircle, permission: "support" },
  { href: "/admin/finance", label: "Finance & Invoices", badge: "Ledger", icon: WalletCards, permission: "finance" },
  { href: "/admin/reports", label: "Flagged Questions", badge: "Queue", icon: Flag, permission: "reports" },
  { href: "/admin/questions", label: "Questions Bank", badge: "KaTeX", icon: HelpCircle, permission: "questions" },
  { href: "/admin/import", label: "HTML & CSV Import", badge: "Bulk", icon: Upload, permission: "import" },
];

const curriculumNavItems: Array<{
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: AdminPermissionKey;
}> = [
  { href: "/admin/boards", label: "Education Boards", icon: Globe2, permission: "curriculum" },
  { href: "/admin/courses", label: "Class Courses", icon: GraduationCap, permission: "curriculum" },
  { href: "/admin/subjects", label: "Subjects", icon: Book, permission: "curriculum" },
  { href: "/admin/chapters", label: "Chapters & Units", icon: Layers, permission: "curriculum" },
  { href: "/admin/topics", label: "Syllabus Topics", icon: Bookmark, permission: "curriculum" },
];

export function AdminNav({ user }: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpenPathname, setMobileOpenPathname] = useState<string | null>(null);
  const mobileOpen = mobileOpenPathname === pathname;
  const setMobileOpen = (open: boolean) => setMobileOpenPathname(open ? pathname : null);

  const isSuperAdmin =
    Boolean(user?.isSuperAdmin) ||
    isSuperAdminIdentifier(user?.email) ||
    isSuperAdminIdentifier(user?.phone);

  const visiblePrimaryItems = primaryNavItems.filter((item) =>
    hasAdminPermission(user, item.permission)
  );
  const visibleCurriculumItems = curriculumNavItems.filter((item) =>
    hasAdminPermission(user, item.permission)
  );

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) return;
    if (!user || user.role !== "admin") {
      router.push("/login");
      return;
    }

    const reqPerm = getRequiredPermissionForAdminPath(pathname);
    if (reqPerm && !hasAdminPermission(user, reqPerm)) {
      const fallback = getFirstAllowedAdminRoute(user);
      if (fallback && fallback !== pathname) {
        router.replace(fallback);
      }
    }
  }, [user, pathname, router, isLoginPage]);

  if (isLoginPage) {
    return null;
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await fetch("/api/auth/client/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      {/* Mobile & Tablet Top Command Bar (< lg) */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between gap-2 min-w-0 bg-slate-950 dark:bg-black text-white px-3 sm:px-5 h-14 border-b border-slate-800 dark:border-white/10 shadow-sm">
        <div className="min-w-0 truncate">
          <BrandLogo size="sm" theme="dark" subtitle="Admin Console" />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <ThemeToggle variant="icon" />
          <GlassButton
            asChild
            material="tinted"
            size="sm"
            pull={false}
            className="hidden sm:inline-flex rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3"
          >
            <NextLink href="/select-questions">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generator</span>
            </NextLink>
          </GlassButton>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            className="p-2 rounded-lg bg-slate-900 dark:bg-[#0a0a0a] border border-slate-800 dark:border-white/12 text-slate-200 hover:text-white hover:bg-slate-800 dark:hover:bg-[#141414] transition-colors cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 dark:bg-black/80 backdrop-blur-xs z-40 lg:hidden animate-in fade-in duration-150"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Dark SaaS Sidebar (Desktop permanent lg+, Mobile/Tablet slide-over drawer) */}
      <aside
        className={`fixed lg:sticky top-0 bottom-0 left-0 z-50 lg:z-20 w-72 lg:w-64 xl:w-72 bg-slate-950 dark:bg-black border-r border-slate-800/90 dark:border-white/10 text-slate-300 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 h-screen shrink-0 shadow-2xl lg:shadow-none ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="px-4 h-16 border-b border-slate-800/80 dark:border-white/10 flex items-center justify-between shrink-0">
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
        <div className="p-3 border-b border-slate-800/80 dark:border-white/10 space-y-1.5 shrink-0">
          <GlassButton
            asChild
            material="tinted"
            size="sm"
            pull={false}
            className="w-full h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs justify-between"
          >
            <NextLink href="/select-questions" onClick={() => setMobileOpen(false)}>
              <span className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Exam Generator</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </NextLink>
          </GlassButton>

          <GlassButton
            asChild
            material="clear"
            size="sm"
            pull={false}
            className="w-full h-9 px-3 rounded-lg bg-slate-900 dark:bg-[#0a0a0a] hover:bg-slate-800 dark:hover:bg-[#141414] border border-slate-800 dark:border-white/12 text-slate-200 hover:text-white font-semibold text-xs justify-between"
          >
            <NextLink href="/quick-paper" onClick={() => setMobileOpen(false)}>
              <span className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-emerald-400" />
                <span>Quick Paper Studio</span>
              </span>
              <ExternalLink className="w-3 h-3 text-slate-500" />
            </NextLink>
          </GlassButton>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {/* Section 1: Core Operations */}
          <div className="space-y-1">
            <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Operations &amp; CRM
            </div>
            {visiblePrimaryItems.map((item) => {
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
                      : "text-slate-300 hover:text-white hover:bg-slate-900 dark:hover:bg-[#111111] border border-transparent"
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
                          ? "bg-emerald-500 text-slate-950 dark:bg-emerald-500/25 dark:text-emerald-300 dark:border dark:border-emerald-500/40"
                          : "bg-slate-900 dark:bg-[#111111] text-slate-400 border border-slate-800 dark:border-white/10"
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
          {visibleCurriculumItems.length > 0 && (
            <div className="space-y-1">
              <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Curriculum Taxonomy
              </div>
              {visibleCurriculumItems.map((item) => {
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
                        : "text-slate-300 hover:text-white hover:bg-slate-900 dark:hover:bg-[#111111] border border-transparent"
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
          )}
        </nav>

        {/* User Profile & Logout Footer */}
        <div className="p-3 border-t border-slate-800/80 dark:border-white/10 bg-slate-950 dark:bg-black shrink-0 space-y-2">
          <ThemeToggle variant="full" className="w-full" />
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900 dark:bg-[#0a0a0a] border border-slate-800 dark:border-white/12">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                {(user?.email || "A").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">
                  {user?.fullName || user?.email || "Admin User"}
                </div>
                <div
                  className={`text-[10px] font-medium flex items-center gap-1 ${
                    isSuperAdmin ? "text-emerald-400" : "text-indigo-400"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSuperAdmin ? "bg-emerald-400" : "bg-indigo-400"
                    }`}
                  />
                  <span>{isSuperAdmin ? "Super Admin" : "Sub-Admin"}</span>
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

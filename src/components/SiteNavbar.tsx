"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  Compass,
  Crown,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Flame,
  HelpCircle,
  Layers,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  User,
  X,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { usePwa } from "@/components/PwaProvider";
import { ClientUser, isPaidSubscriber } from "@/lib/types";
import { fetchClientMe, invalidateClientMeCache } from "@/lib/client-auth-cache";

function MobileNavLink({
  href,
  onClick,
  active = false,
  icon,
  accent,
  badge,
  children,
  className = "",
}: {
  href: string;
  onClick: () => void;
  active?: boolean;
  icon: React.ReactNode;
  accent: string;
  badge?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group flex min-h-[44px] items-center gap-2.5 rounded-xl border px-3 py-2 text-[13px] font-semibold transition-all ${
        active
          ? "border-violet-300 bg-violet-50/90 text-violet-900 shadow-xs dark:border-violet-500/40 dark:bg-violet-500/15 dark:text-violet-100"
          : "border-slate-200/80 bg-white/80 text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800/80 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-slate-700 dark:hover:bg-slate-800/80"
      } ${className}`}
    >
      <span
        className={`inline-flex size-7 shrink-0 items-center justify-center rounded-lg ${accent}`}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {badge && (
        <span className="shrink-0 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white">
          {badge}
        </span>
      )}
    </Link>
  );
}

const ClientAuthModal = dynamic(
  () => import("@/components/ClientAuthModal").then((mod) => mod.ClientAuthModal),
  { ssr: false }
);

interface SiteNavbarProps {
  clientUser?: ClientUser | null;
  onAuthSuccess?: (user: ClientUser) => void;
  onLogout?: () => void;
  onOpenAuth?: () => void;
}

export function SiteNavbar({
  clientUser: controlledUser,
  onAuthSuccess,
  onLogout,
  onOpenAuth,
}: SiteNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { canInstall, isStandalone, promptInstall } = usePwa();

  const isControlled = controlledUser !== undefined;
  const [internalUser, setInternalUser] = useState<ClientUser | null>(null);
  const [mobileMenuPathname, setMobileMenuPathname] = useState<string | null>(null);
  const [moreMenuPathname, setMoreMenuPathname] = useState<string | null>(null);
  const [internalAuthOpen, setInternalAuthOpen] = useState(false);

  const moreMenuRef = useRef<HTMLDivElement>(null);

  const mobileMenuOpen = mobileMenuPathname === pathname;
  const setMobileMenuOpen = (open: boolean) => setMobileMenuPathname(open ? pathname : null);

  const moreMenuOpen = moreMenuPathname === pathname;
  const setMoreMenuOpen = (open: boolean) => setMoreMenuPathname(open ? pathname : null);

  const clientUser = isControlled ? controlledUser : internalUser;

  useEffect(() => {
    if (isControlled) return;
    let cancelled = false;

    async function loadMe() {
      const data = await fetchClientMe();
      if (!cancelled) {
        setInternalUser(data.client);
      }
    }

    loadMe();
    const onAuthChanged = () => {
      loadMe();
    };
    window.addEventListener("pw-auth-changed", onAuthChanged);
    return () => {
      cancelled = true;
      window.removeEventListener("pw-auth-changed", onAuthChanged);
    };
  }, [isControlled]);

  useEffect(() => {
    if (!moreMenuOpen) return;

    function handleMouseDown(e: MouseEvent) {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuPathname(null);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMoreMenuPathname(null);
      }
    }

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [moreMenuOpen]);

  const handleOpenAuth = () => {
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    if (onOpenAuth) {
      onOpenAuth();
    } else {
      setInternalAuthOpen(true);
    }
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    if (onLogout) {
      onLogout();
      return;
    }
    try {
      await fetch("/api/auth/client/logout", { method: "POST" });
      invalidateClientMeCache();
      setInternalUser(null);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("pw-auth-changed"));
      }
      router.refresh();
    } catch (err) {
      console.error("Failed to log out:", err);
    }
  };

  const isHome = pathname === "/";
  const isTestSeries = pathname === "/test-series" || pathname.startsWith("/test-series/");
  const isNotes = pathname === "/notes" || pathname.startsWith("/notes/");
  const isSmartSyllabus =
    pathname === "/smart-syllabus" || pathname.startsWith("/smart-syllabus/");
  const isESheet = pathname === "/e-sheet" || pathname.startsWith("/e-sheet/");
  const isPricing = pathname === "/pricing";
  const isGuessPapers =
    pathname === "/guess-papers-2027" || pathname.startsWith("/guess-papers-2027/");
  const isModelPapers =
    pathname === "/model-papers-2027" || pathname.startsWith("/model-papers-2027/");
  const isMoreActive = isGuessPapers || isModelPapers;

  const howItWorksHref = isHome ? "#how-it-works" : "/#how-it-works";
  const questionBankHref = isHome ? "#active-chapters" : "/#active-chapters";
  const samplePaperHref = isHome ? "#sample-paper" : "/#sample-paper";
  const faqHref = isHome ? "#faq" : "/#faq";

  const navLinkBase =
    "inline-flex items-center gap-1.5 rounded-xl px-2.5 xl:px-3 py-1.5 text-[12.5px] xl:text-[13px] font-semibold transition-all whitespace-nowrap shrink-0";
  const iconBtn =
    "inline-flex size-10 sm:size-9 items-center justify-center rounded-xl text-slate-700 hover:bg-blue-50 hover:text-blue-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-blue-300 transition-colors cursor-pointer shrink-0";
  const closeMobile = () => setMobileMenuOpen(false);

  return (
    <>
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-50 w-full">
        {/* Top colorful gradient accent hairline */}
        <div
          className="h-[3px] w-full bg-gradient-to-r from-emerald-500 via-blue-600 via-violet-600 to-amber-500"
          aria-hidden="true"
        />

        <div className="w-full border-b border-slate-200/80 bg-white/92 backdrop-blur-xl shadow-[0_4px_24px_-8px_rgba(15,23,42,0.08)] dark:border-slate-800/80 dark:bg-slate-950/92 dark:shadow-[0_4px_24px_-8px_rgba(0,0,0,0.45)]">
          <div className="mx-auto flex min-h-14 max-w-[92rem] items-center justify-between gap-2 px-2.5 sm:h-[4.25rem] sm:gap-3 sm:px-4 lg:px-6">
            {/* Zone 1: Brand Logo */}
            <div className="shrink-0">
              <div className="2xl:hidden">
                <BrandLogo id="nav-brand-logo-mobile" size="sm" variant="compact" showUrdu={false} />
              </div>
              <div className="hidden 2xl:block">
                <BrandLogo id="nav-brand-logo" size="sm" variant="full" />
              </div>
            </div>

            {/* Zone 2: Desktop Navigation Track (lg+ 1024px+ with zero overflow) */}
            <nav
              className="hidden lg:flex shrink-0 items-center gap-0.5 xl:gap-1 rounded-2xl border border-slate-200/90 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/80"
              aria-label="Main Navigation"
            >
              <Link
                href="/test-series"
                id="nav-test-series-link"
                className={`${navLinkBase} ${
                  isTestSeries
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm shadow-violet-600/25"
                    : "text-violet-700 hover:bg-violet-50 hover:text-violet-800 dark:text-violet-300 dark:hover:bg-violet-500/15 dark:hover:text-violet-200"
                }`}
              >
                <ClipboardCheck className="hidden xl:inline-block size-3.5 shrink-0" />
                <span>Test Series</span>
                <span
                  className={`hidden xl:inline-flex rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${
                    isTestSeries
                      ? "bg-white/20 text-white"
                      : "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white"
                  }`}
                >
                  NEW
                </span>
              </Link>

              <Link
                href={questionBankHref}
                className={`${navLinkBase} text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 dark:text-slate-200 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300`}
              >
                <Layers className="hidden xl:inline-block size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Question Bank</span>
              </Link>

              <Link
                href="/notes"
                className={`${navLinkBase} ${
                  isNotes
                    ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-sm shadow-blue-600/20"
                    : "text-slate-700 hover:bg-blue-50 hover:text-blue-800 dark:text-slate-200 dark:hover:bg-blue-500/15 dark:hover:text-blue-300"
                }`}
              >
                <BookOpen
                  className={`hidden xl:inline-block size-3.5 shrink-0 ${
                    isNotes ? "text-white" : "text-blue-600 dark:text-blue-400"
                  }`}
                />
                <span>Study Notes</span>
              </Link>

              <Link
                href="/smart-syllabus"
                className={`${navLinkBase} ${
                  isSmartSyllabus
                    ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-sm shadow-amber-600/20"
                    : "text-slate-700 hover:bg-amber-50 hover:text-amber-800 dark:text-slate-200 dark:hover:bg-amber-500/15 dark:hover:text-amber-300"
                }`}
              >
                <Sparkles
                  className={`hidden xl:inline-block size-3.5 shrink-0 ${
                    isSmartSyllabus ? "text-white" : "text-amber-600 dark:text-amber-400"
                  }`}
                />
                <span>Smart Syllabus</span>
              </Link>

              <Link
                href="/e-sheet"
                className={`${navLinkBase} ${
                  isESheet
                    ? "bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-sm shadow-rose-600/20"
                    : "text-slate-700 hover:bg-rose-50 hover:text-rose-800 dark:text-slate-200 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                }`}
              >
                <FileSpreadsheet
                  className={`hidden xl:inline-block size-3.5 shrink-0 ${
                    isESheet ? "text-white" : "text-rose-600 dark:text-rose-400"
                  }`}
                />
                <span className="xl:hidden">E-Sheet</span>
                <span className="hidden xl:inline">E-Sheet 2027</span>
              </Link>

              <Link
                href="/pricing"
                className={`${navLinkBase} ${
                  isPricing
                    ? "bg-gradient-to-r from-emerald-700 to-teal-600 text-white shadow-sm shadow-emerald-700/20"
                    : "text-slate-700 hover:bg-teal-50 hover:text-teal-800 dark:text-slate-200 dark:hover:bg-teal-500/15 dark:hover:text-teal-300"
                }`}
              >
                <Crown
                  className={`hidden xl:inline-block size-3.5 shrink-0 ${
                    isPricing ? "text-white" : "text-teal-600 dark:text-teal-400"
                  }`}
                />
                <span>Pricing</span>
              </Link>

              {/* More Resources Dropdown */}
              <div className="relative" ref={moreMenuRef}>
                <button
                  type="button"
                  onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                  aria-expanded={moreMenuOpen}
                  aria-haspopup="menu"
                  className={`${navLinkBase} cursor-pointer ${
                    isMoreActive || moreMenuOpen
                      ? "bg-white text-indigo-700 shadow-xs dark:bg-slate-800 dark:text-indigo-300"
                      : "text-slate-700 hover:bg-white hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
                  }`}
                >
                  <span>More</span>
                  <ChevronDown
                    className={`size-3.5 transition-transform duration-150 ${
                      moreMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {moreMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.14 }}
                      role="menu"
                      className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-slate-200/90 bg-white/98 p-2 shadow-xl backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/98"
                    >
                      <Link
                        href="/guess-papers-2027"
                        role="menuitem"
                        onClick={() => setMoreMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-2.5 py-2 text-[13px] font-semibold text-slate-800 hover:bg-orange-50 hover:text-orange-900 dark:text-slate-100 dark:hover:bg-orange-500/15 dark:hover:text-orange-200 transition-colors"
                      >
                        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300">
                          <Flame className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate">Guess Papers 2027</div>
                          <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                            High-probability board questions
                          </div>
                        </div>
                      </Link>

                      <Link
                        href="/model-papers-2027"
                        role="menuitem"
                        onClick={() => setMoreMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-2.5 py-2 text-[13px] font-semibold text-slate-800 hover:bg-indigo-50 hover:text-indigo-900 dark:text-slate-100 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-200 transition-colors"
                      >
                        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                          <Award className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate">Model Papers 2027</div>
                          <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                            All Punjab BISE board patterns
                          </div>
                        </div>
                      </Link>

                      <div className="my-1.5 border-t border-slate-100 dark:border-slate-800" />

                      <Link
                        href={howItWorksHref}
                        role="menuitem"
                        onClick={() => setMoreMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-2.5 py-2 text-[13px] font-semibold text-slate-800 hover:bg-sky-50 hover:text-sky-900 dark:text-slate-100 dark:hover:bg-sky-500/15 dark:hover:text-sky-200 transition-colors"
                      >
                        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                          <Compass className="size-3.5" />
                        </span>
                        <span>How It Works</span>
                      </Link>

                      <Link
                        href={samplePaperHref}
                        role="menuitem"
                        onClick={() => setMoreMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-2.5 py-2 text-[13px] font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-900 dark:text-slate-100 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-200 transition-colors"
                      >
                        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                          <FileCheck2 className="size-3.5" />
                        </span>
                        <span>Sample Paper</span>
                      </Link>

                      <Link
                        href={faqHref}
                        role="menuitem"
                        onClick={() => setMoreMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-2.5 py-2 text-[13px] font-semibold text-slate-800 hover:bg-violet-50 hover:text-violet-900 dark:text-slate-100 dark:hover:bg-violet-500/15 dark:hover:text-violet-200 transition-colors"
                      >
                        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                          <HelpCircle className="size-3.5" />
                        </span>
                        <span>FAQs</span>
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </nav>

            {/* Zone 3: Account Controls & Primary Action */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
              <ThemeToggle variant="icon" className="hidden sm:inline-flex" />
              {canInstall && !isStandalone && (
                <button
                  type="button"
                  onClick={promptInstall}
                  id="nav-install-app-btn"
                  title="Install PaperWala App"
                  className="hidden md:inline-flex items-center gap-1.5 h-9 rounded-xl bg-sky-100 px-3 text-[13px] font-bold text-sky-800 hover:bg-sky-200 dark:bg-sky-500/20 dark:text-sky-200 dark:hover:bg-sky-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden 2xl:inline">Install App</span>
                </button>
              )}

              <button
                type="button"
                id="nav-support-chat-btn"
                onClick={() => window.dispatchEvent(new CustomEvent("paperwala:toggle-support-chat"))}
                title="Chat Support"
                aria-label="Open Chat Support"
                className={`hidden sm:inline-flex ${iconBtn} hover:!bg-violet-50 hover:!text-violet-700 dark:hover:!bg-violet-500/15 dark:hover:!text-violet-300`}
              >
                <MessageCircle className="w-4 h-4" />
              </button>

              {clientUser ? (
                <>
                  <Link
                    href="/quick-paper"
                    id="nav-quick-paper-btn"
                    className="hidden 2xl:inline-flex items-center gap-1.5 h-9 rounded-xl bg-emerald-50 px-3 text-[13px] font-semibold text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-200 dark:hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0"
                    title="Create or Paste Instant Paper"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300" />
                    <span>Quick Paper</span>
                  </Link>

                  {clientUser.email.toLowerCase() === "ali.khaliq50@gmail.com" && (
                    <Link
                      href="/admin/users"
                      id="nav-admin-panel-btn"
                      className="hidden md:inline-flex items-center gap-1.5 h-9 rounded-full bg-indigo-500/12 px-3 text-[13px] font-semibold text-indigo-800 hover:bg-indigo-500/20 dark:bg-indigo-500/20 dark:text-indigo-200 transition-colors whitespace-nowrap shrink-0"
                      title="Open Admin Panel"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span className="hidden 2xl:inline">Admin</span>
                    </Link>
                  )}

                  <Link
                    href="/profile"
                    id="nav-my-profile-mobile-link"
                    title="My Profile & Paper History"
                    aria-label="My Profile"
                    className={`md:hidden ${iconBtn} !text-blue-700 dark:!text-blue-300`}
                  >
                    <User className="w-4 h-4" />
                  </Link>

                  <div className="hidden md:inline-flex items-center gap-1 h-9 rounded-full border border-slate-200 bg-white pl-1 pr-1 shadow-xs dark:border-slate-700 dark:bg-slate-900 whitespace-nowrap shrink-0">
                    <Link
                      href="/profile"
                      id="nav-my-profile-link"
                      title="My Profile & Paper History"
                      className="inline-flex items-center gap-2 rounded-full py-1 pl-0.5 pr-2 text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-300 transition-colors"
                    >
                      <span className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 via-teal-600 to-blue-600 text-[11px] font-bold text-white">
                        {clientUser.fullName.trim().charAt(0).toUpperCase()}
                      </span>
                      <span className="text-[13px] font-semibold max-w-[90px] xl:max-w-[130px] truncate">
                        {clientUser.fullName.split(" ")[0]}
                      </span>
                      <span className="hidden 2xl:inline rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                        {clientUser.subscription.planName}
                      </span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="inline-flex size-7 items-center justify-center rounded-full text-slate-500 hover:bg-rose-500/12 hover:text-rose-700 dark:text-slate-400 dark:hover:text-rose-300 transition-colors cursor-pointer"
                      title="Log Out"
                      aria-label="Log Out"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleOpenAuth}
                    id="nav-client-login-mobile-btn"
                    title="Sign In"
                    aria-label="Sign In"
                    className="sm:hidden inline-flex items-center justify-center gap-1 h-10 rounded-xl px-2.5 text-[13px] font-semibold text-slate-800 hover:bg-blue-50 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                    <span>Sign In</span>
                  </button>
                  <div className="hidden sm:flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleOpenAuth}
                      id="nav-client-login-btn"
                      className="inline-flex items-center gap-1.5 h-9 rounded-xl px-3 text-[13px] font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-800 dark:text-slate-100 dark:hover:bg-slate-800 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                      <span>Sign In</span>
                    </button>
                    <Link
                      href="/register"
                      id="nav-client-signup-btn"
                      className="hidden xl:inline-flex items-center gap-1.5 h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-semibold text-slate-900 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0"
                    >
                      <User className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                      <span>Register</span>
                    </Link>
                  </div>
                </>
              )}

              {clientUser ? (
                isPaidSubscriber(clientUser) ? (
                  <Link
                    href="/select-questions"
                    id="nav-generate-paper-btn"
                    className="inline-flex items-center gap-1.5 h-10 sm:h-9 rounded-xl bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 px-3.5 sm:px-4 text-[13px] font-bold text-white shadow-sm shadow-emerald-700/20 hover:from-emerald-800 hover:to-cyan-800 transition-all whitespace-nowrap shrink-0"
                  >
                    <span className="sm:hidden">Generate</span>
                    <span className="hidden sm:inline">Generate Paper</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <Link
                    href="/pricing"
                    id="nav-generate-paper-btn"
                    className="inline-flex items-center gap-1.5 h-10 sm:h-9 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-3.5 sm:px-4 text-[13px] font-bold text-slate-950 shadow-sm hover:from-amber-500 hover:to-orange-500 transition-all whitespace-nowrap shrink-0"
                  >
                    <span className="sm:hidden">Upgrade</span>
                    <span className="hidden sm:inline">Upgrade Plan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )
              ) : (
                <Link
                  href="/pricing"
                  id="nav-generate-paper-btn"
                  className="inline-flex items-center gap-1.5 h-10 sm:h-9 rounded-xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 px-3.5 sm:px-4 text-[13px] font-bold text-white shadow-sm shadow-indigo-700/20 hover:from-blue-800 hover:to-violet-800 transition-all whitespace-nowrap shrink-0"
                >
                  <span className="2xl:hidden">Pricing</span>
                  <span className="hidden 2xl:inline">Plans &amp; Pricing</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-expanded={mobileMenuOpen}
                className={`lg:hidden ${iconBtn}`}
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="lg:hidden overflow-hidden border-t border-slate-200/80 bg-white/98 dark:border-slate-800 dark:bg-slate-950/98"
              >
                <div className="max-h-[calc(100dvh-5.5rem)] space-y-3.5 overflow-y-auto overscroll-contain px-3.5 py-4 sm:px-4">
                  {clientUser && isPaidSubscriber(clientUser) && (
                    <Link
                      href="/select-questions"
                      onClick={closeMobile}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 px-4 py-2.5 text-[13px] font-bold text-white shadow-sm hover:from-emerald-800 hover:to-cyan-800"
                    >
                      <Zap className="w-4 h-4 fill-white shrink-0" />
                      <span>Generate Exam Paper</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  )}

                  {/* Featured Test Series Banner */}
                  <Link
                    href="/test-series"
                    onClick={closeMobile}
                    className="flex min-h-[52px] items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-3.5 py-2.5 text-white shadow-md shadow-indigo-600/20"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
                        <ClipboardCheck className="size-4.5 text-white" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-[13.5px] font-bold">
                          <span>Test Series</span>
                          <span className="rounded-full bg-white/25 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">
                            NEW
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-indigo-100">
                          Chapter-wise &amp; Full-book Tests
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-white/90" />
                  </Link>

                  <nav className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:grid-cols-3">
                    <MobileNavLink
                      href={questionBankHref}
                      onClick={closeMobile}
                      icon={<Layers className="size-3.5" />}
                      accent="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                    >
                      Question Bank
                    </MobileNavLink>
                    <MobileNavLink
                      href="/notes"
                      onClick={closeMobile}
                      active={isNotes}
                      icon={<BookOpen className="size-3.5" />}
                      accent="bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                    >
                      Study Notes
                    </MobileNavLink>
                    <MobileNavLink
                      href="/smart-syllabus"
                      onClick={closeMobile}
                      active={isSmartSyllabus}
                      icon={<Sparkles className="size-3.5" />}
                      accent="bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                    >
                      Smart Syllabus 2026–27
                    </MobileNavLink>
                    <MobileNavLink
                      href="/e-sheet"
                      onClick={closeMobile}
                      active={isESheet}
                      icon={<FileSpreadsheet className="size-3.5" />}
                      accent="bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                    >
                      E-Sheet 2027
                    </MobileNavLink>
                    <MobileNavLink
                      href="/guess-papers-2027"
                      onClick={closeMobile}
                      active={isGuessPapers}
                      icon={<Flame className="size-3.5" />}
                      accent="bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300"
                    >
                      Guess Papers 2027
                    </MobileNavLink>
                    <MobileNavLink
                      href="/model-papers-2027"
                      onClick={closeMobile}
                      active={isModelPapers}
                      icon={<Award className="size-3.5" />}
                      accent="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                    >
                      Model Papers 2027
                    </MobileNavLink>
                    <MobileNavLink
                      href={samplePaperHref}
                      onClick={closeMobile}
                      icon={<FileCheck2 className="size-3.5" />}
                      accent="bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300"
                    >
                      Sample Paper
                    </MobileNavLink>
                    <MobileNavLink
                      href="/pricing"
                      onClick={closeMobile}
                      active={isPricing}
                      icon={<Crown className="size-3.5" />}
                      accent="bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300"
                    >
                      Pricing (Monthly)
                    </MobileNavLink>
                    <MobileNavLink
                      href={howItWorksHref}
                      onClick={closeMobile}
                      icon={<Compass className="size-3.5" />}
                      accent="bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300"
                    >
                      How It Works
                    </MobileNavLink>
                    <MobileNavLink
                      href={faqHref}
                      onClick={closeMobile}
                      icon={<HelpCircle className="size-3.5" />}
                      accent="bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300"
                    >
                      FAQs
                    </MobileNavLink>
                    <MobileNavLink
                      href="/quick-paper"
                      onClick={closeMobile}
                      icon={<FileText className="size-3.5" />}
                      accent="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                    >
                      Quick Paper
                    </MobileNavLink>

                    <button
                      type="button"
                      onClick={() => {
                        closeMobile();
                        window.dispatchEvent(new CustomEvent("paperwala:toggle-support-chat"));
                      }}
                      className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2 text-left text-[13px] font-semibold text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800/80 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                    >
                      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                        <MessageCircle className="size-3.5" />
                      </span>
                      <span className="truncate">Chat Support</span>
                    </button>

                    {clientUser && clientUser.email.toLowerCase() === "ali.khaliq50@gmail.com" && (
                      <MobileNavLink
                        href="/admin/users"
                        onClick={closeMobile}
                        icon={<ShieldCheck className="size-3.5" />}
                        accent="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                        className="!text-indigo-800 dark:!text-indigo-200"
                      >
                        Admin Panel
                      </MobileNavLink>
                    )}

                    {canInstall && !isStandalone && (
                      <button
                        type="button"
                        onClick={() => {
                          closeMobile();
                          promptInstall();
                        }}
                        className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-left text-[13px] font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-200 transition-colors cursor-pointer"
                      >
                        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-sky-200/80 text-sky-800 dark:bg-sky-500/30 dark:text-sky-200">
                          <Download className="size-3.5" />
                        </span>
                        <span className="truncate">Install App</span>
                      </button>
                    )}
                  </nav>

                  <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-400">
                        Appearance
                      </span>
                      <ThemeToggle variant="full" className="w-44" />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      {clientUser ? (
                        <>
                          <Link
                            href="/profile"
                            onClick={closeMobile}
                            className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-slate-900 dark:text-slate-100"
                          >
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 via-teal-600 to-blue-600 text-[11px] font-bold text-white">
                              {clientUser.fullName.trim().charAt(0).toUpperCase()}
                            </span>
                            <span className="truncate">{clientUser.fullName}</span>
                            <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                              {clientUser.subscription.planName}
                            </span>
                          </Link>
                          <button
                            onClick={handleLogout}
                            className="min-h-[40px] shrink-0 rounded-xl bg-rose-500/12 px-3.5 py-1.5 text-[13px] font-semibold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300 cursor-pointer"
                          >
                            Sign Out
                          </button>
                        </>
                      ) : (
                        <div className="grid w-full grid-cols-2 gap-2">
                          <button
                            onClick={handleOpenAuth}
                            className="min-h-[44px] rounded-xl border border-slate-200 bg-white py-2.5 text-[13px] font-semibold text-slate-900 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            Sign In
                          </button>
                          <Link
                            href="/register"
                            onClick={closeMobile}
                            className="flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-blue-700 to-indigo-700 py-2.5 text-center text-[13px] font-bold text-white hover:from-blue-800 hover:to-indigo-800"
                          >
                            Register Account
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {!onOpenAuth && internalAuthOpen && (
        <ClientAuthModal
          isOpen={internalAuthOpen}
          onClose={() => setInternalAuthOpen(false)}
          onSuccess={(user) => {
            invalidateClientMeCache();
            setInternalUser(user);
            setInternalAuthOpen(false);
            if (onAuthSuccess) onAuthSuccess(user);
            router.refresh();
          }}
        />
      )}
    </>
  );
}

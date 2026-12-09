"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  HelpCircle,
  Flag,
  WalletCards,
  MessageCircle,
  SlidersHorizontal,
  Upload,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { GlassButton, GlassCard } from "@/components/liquid-glass";

interface DashboardSummary {
  totalUsers: number;
  pendingUsers: number;
  openReports: number;
  openSupport: number;
}

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary>({
    totalUsers: 0,
    pendingUsers: 0,
    openReports: 0,
    openSupport: 0,
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [usersRes, reportsRes, supportRes] = await Promise.allSettled([
          fetch("/api/admin/clients"),
          fetch("/api/admin/reports?status=open"),
          fetch("/api/admin/support"),
        ]);

        if (!active) return;
        const next: DashboardSummary = {
          totalUsers: 0,
          pendingUsers: 0,
          openReports: 0,
          openSupport: 0,
        };

        if (usersRes.status === "fulfilled" && usersRes.value.ok) {
          const data = await usersRes.value.json();
          const clients = Array.isArray(data?.clients) ? data.clients : [];
          next.totalUsers = clients.length;
          next.pendingUsers = clients.filter(
            (c: { subscription?: { status?: string }; isVerified?: boolean }) =>
              c.subscription?.status === "pending_verification" || c.isVerified === false
          ).length;
        }
        if (reportsRes.status === "fulfilled" && reportsRes.value.ok) {
          const data = await reportsRes.value.json();
          next.openReports = data?.stats?.open ?? (Array.isArray(data?.reports) ? data.reports.length : 0);
        }
        if (supportRes.status === "fulfilled" && supportRes.value.ok) {
          const data = await supportRes.value.json();
          const convs = Array.isArray(data?.conversations) ? data.conversations : [];
          next.openSupport = convs.filter((c: { status?: string }) => c.status === "open").length;
        }

        setSummary(next);
      } catch {
        // ignore non-critical summary fetch errors
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const kpiCards = [
    {
      title: "Educators CRM",
      value: summary.totalUsers,
      subtitle: `${summary.pendingUsers} pending verification`,
      href: "/admin/users",
      icon: Users,
      accent: "text-blue-600 dark:text-blue-400",
    },
    {
      title: "Flagged Questions",
      value: summary.openReports,
      subtitle: "Open review tickets",
      href: "/admin/reports",
      icon: Flag,
      accent: "text-amber-600 dark:text-amber-400",
    },
    {
      title: "Support Inbox",
      value: summary.openSupport,
      subtitle: "Active educator threads",
      href: "/admin/support",
      icon: MessageCircle,
      accent: "text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Questions & Finance",
      value: "Live",
      subtitle: "Bank, Imports & Ledger",
      href: "/admin/questions",
      icon: HelpCircle,
      accent: "text-indigo-600 dark:text-indigo-400",
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-600/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
            Control Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Admin Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Monitor educators, question bank health, support chats, and monetization settings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GlassButton
            asChild
            material="tinted"
            size="md"
            className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
          >
            <Link href="/admin/users">
              <Users className="w-4 h-4" />
              <span>Manage Educators</span>
            </Link>
          </GlassButton>
          <GlassButton
            asChild
            material="clear"
            size="md"
            className="rounded-xl border border-slate-200 dark:border-white/15"
          >
            <Link href="/admin/questions">
              <HelpCircle className="w-4 h-4" />
              <span>Questions Bank</span>
            </Link>
          </GlassButton>
        </div>
      </div>

      {/* KPI Summary GlassCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <GlassCard
              key={card.title}
              className="rounded-2xl p-5 border border-slate-200/80 dark:border-white/12 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.title}
                </span>
                <Icon className={`w-5 h-5 ${card.accent}`} />
              </div>
              <div>
                <div className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">
                  {card.value}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {card.subtitle}
                </p>
              </div>
              <GlassButton
                asChild
                material="clear"
                size="sm"
                className="w-full justify-between rounded-xl border border-slate-200/80 dark:border-white/12"
              >
                <Link href={card.href}>
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </GlassButton>
            </GlassCard>
          );
        })}
      </div>

      {/* Quick Actions */}
      <GlassCard className="rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-white/12 space-y-4">
        <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
          <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Quick Admin Workflows</span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <GlassButton asChild material="clear" size="sm" className="rounded-xl border border-slate-200 dark:border-white/12">
            <Link href="/admin/import">
              <Upload className="w-3.5 h-3.5" />
              <span>HTML &amp; CSV Import</span>
            </Link>
          </GlassButton>
          <GlassButton asChild material="clear" size="sm" className="rounded-xl border border-slate-200 dark:border-white/12">
            <Link href="/admin/finance">
              <WalletCards className="w-3.5 h-3.5" />
              <span>Finance &amp; Invoices</span>
            </Link>
          </GlassButton>
          <GlassButton asChild material="clear" size="sm" className="rounded-xl border border-slate-200 dark:border-white/12">
            <Link href="/admin/settings">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Ad / Paid Model</span>
            </Link>
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  );
}

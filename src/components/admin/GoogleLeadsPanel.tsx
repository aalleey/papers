"use client";

import React, { useMemo, useState } from "react";
import {
  Flame,
  Globe,
  MessageCircle,
  Copy,
  Check,
  Sparkles,
  TrendingUp,
  Users,
  Clock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sliders,
} from "lucide-react";
import { ClientUser, LeadStage, isPaidSubscriber, isTrialSubscriber } from "@/lib/types";
import { formatAcquisitionSourceLabel, isGoogleAcquisition } from "@/lib/attribution";
import {
  buildLeadWhatsAppMessage,
  buildLeadWhatsAppUrl,
  getLeadStatusSummary,
} from "@/lib/whatsapp-templates";

interface GoogleLeadsPanelProps {
  clients: ClientUser[];
  onClientUpdated: (updated: ClientUser) => void;
  onInspectClient?: (clientId: string) => void;
  onEditPermissions?: (client: ClientUser) => void;
}

type LeadFilter = "all_unpaid" | "google" | "hot" | "needs_followup";

const STAGE_LABELS: Record<LeadStage, string> = {
  new: "New Lead",
  contacted: "Contacted",
  interested: "Interested",
  converted: "Converted",
  not_interested: "Not Interested",
};

export function GoogleLeadsPanel({
  clients,
  onClientUpdated,
  onInspectClient,
  onEditPermissions,
}: GoogleLeadsPanelProps) {
  const [expanded, setExpanded] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [leadFilter, setLeadFilter] = useState<LeadFilter>("all_unpaid");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const googleAll = clients.filter((c) => isGoogleAcquisition(c.acquisition));
    const googleConverted = googleAll.filter((c) => isPaidSubscriber(c));
    const activeTrials = clients.filter((c) => isTrialSubscriber(c));
    const hotLeads = clients.filter((c) => {
      const s = getLeadStatusSummary(c);
      return s.temperature === "hot" || s.temperature === "warm";
    });
    return {
      googleTotal: googleAll.length,
      googleConverted: googleConverted.length,
      activeTrials: activeTrials.length,
      hotLeads: hotLeads.length,
    };
  }, [clients]);

  const filteredLeads = useMemo(() => {
    const unpaidOrGoogle = clients.filter((c) => {
      if (leadFilter === "google") {
        return isGoogleAcquisition(c.acquisition);
      }
      if (leadFilter === "hot") {
        const s = getLeadStatusSummary(c);
        return s.temperature === "hot" || s.temperature === "warm";
      }
      if (leadFilter === "needs_followup") {
        const stage = c.leadFollowUp?.stage || "new";
        return !isPaidSubscriber(c) && (stage === "new" || stage === "interested");
      }
      // all_unpaid: show trials, pending_verification, and expired trials (non-paid leads)
      return !isPaidSubscriber(c);
    });

    // Sort hottest leads first, then newest
    const priority: Record<string, number> = {
      hot: 0,
      warm: 1,
      pending_payment: 2,
      new: 3,
      expired: 4,
      converted: 5,
    };

    return [...unpaidOrGoogle].sort((a, b) => {
      const pa = priority[getLeadStatusSummary(a).temperature] ?? 9;
      const pb = priority[getLeadStatusSummary(b).temperature] ?? 9;
      if (pa !== pb) return pa - pb;
      return Date.parse(b.createdAt || "") - Date.parse(a.createdAt || "");
    });
  }, [clients, leadFilter]);

  async function updateLeadFollowUp(
    client: ClientUser,
    payload: { stage?: LeadStage; recordOutreach?: boolean; channel?: "whatsapp" | "email" | "call" }
  ) {
    setUpdatingId(client.id);
    try {
      const res = await fetch(`/api/admin/clients/${client.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.client) {
          onClientUpdated(data.client);
        }
      }
    } catch (err) {
      console.error("Failed to update lead CRM status", err);
    } finally {
      setUpdatingId(null);
    }
  }

  function handleWhatsAppClick(client: ClientUser) {
    const waUrl = buildLeadWhatsAppUrl(client);
    const currentStage = client.leadFollowUp?.stage || "new";
    const nextStage: LeadStage = currentStage === "new" ? "contacted" : currentStage;

    // Persist outreach log asynchronously
    updateLeadFollowUp(client, {
      stage: nextStage,
      recordOutreach: true,
      channel: "whatsapp",
    });

    if (waUrl) {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } else {
      const msg = buildLeadWhatsAppMessage(client);
      navigator.clipboard?.writeText(msg).catch(() => null);
      setCopiedId(client.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  }

  const visibleLeads = showAll ? filteredLeads.slice(0, 30) : filteredLeads.slice(0, 5);

  return (
    <section className="rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0a0a0a] border border-slate-200/90 dark:border-white/12 shadow-sm overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 dark:border-b dark:border-white/10 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
            <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-300" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-black tracking-tight leading-snug">
                Google Leads &amp; Trial Conversion Queue
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 whitespace-nowrap">
                1-Click WhatsApp CRM
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
              Track Google Search / Ads signups, spot hot demo users, and close them via WhatsApp.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="self-start sm:self-center shrink-0 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
        >
          <span>{expanded ? "Hide Queue" : `Show Queue (${filteredLeads.length})`}</span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Funnel KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 p-3 sm:p-4 bg-slate-50/80 dark:bg-black/60 border-b border-slate-200/80 dark:border-white/10">
        <div className="p-3 rounded-2xl bg-white dark:bg-[#111111] border border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block truncate">
              Google Signups
            </span>
            <p className="text-lg sm:text-xl font-black text-slate-900 mt-0.5 tabular-nums">
              {metrics.googleTotal}
            </p>
          </div>
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Globe className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-white dark:bg-[#111111] border border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block truncate">
              Active Free Trials
            </span>
            <p className="text-lg sm:text-xl font-black text-emerald-700 mt-0.5 tabular-nums">
              {metrics.activeTrials}
            </p>
          </div>
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-white dark:bg-[#111111] border border-rose-200/80 dark:border-rose-500/30 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 block truncate">
              Hot Leads (Demo)
            </span>
            <p className="text-lg sm:text-xl font-black text-rose-700 dark:text-rose-300 mt-0.5 tabular-nums">
              {metrics.hotLeads}
            </p>
          </div>
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-white dark:bg-[#111111] border border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block truncate">
              Google &rarr; Paid
            </span>
            <p className="text-lg sm:text-xl font-black text-indigo-700 mt-0.5 tabular-nums">
              {metrics.googleConverted}
              <span className="text-xs font-bold text-slate-400 ml-1">
                ({metrics.googleTotal > 0 ? Math.round((metrics.googleConverted / metrics.googleTotal) * 100) : 0}%)
              </span>
            </p>
          </div>
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
      </div>

      {expanded && (
        <div className="p-3 sm:p-4 space-y-3">
          {/* Quick Filter Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(
                [
                  { id: "all_unpaid", label: "All Active Leads" },
                  { id: "google", label: "Google Only" },
                  { id: "hot", label: "Hot / Warm Demo" },
                  { id: "needs_followup", label: "Needs Follow-Up" },
                ] as { id: LeadFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setLeadFilter(tab.id);
                    setShowAll(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    leadFilter === tab.id
                      ? "bg-slate-900 dark:bg-emerald-600 text-white border-slate-900 dark:border-emerald-500 shadow-xs"
                      : "bg-white dark:bg-[#111111] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/12 hover:bg-slate-50 dark:hover:bg-[#1a1a1a]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-[11px] font-semibold text-slate-500 inline-flex items-center gap-1 shrink-0">
              <Users className="w-3.5 h-3.5" />
              <span>
                Showing {visibleLeads.length} of {filteredLeads.length} lead(s)
              </span>
            </span>
          </div>

          {filteredLeads.length === 0 ? (
            <div className="py-8 px-4 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
              <CheckCircle2 className="w-7 h-7 text-emerald-500 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">No leads match this filter yet.</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                New Google Search/Ads visitors who register for the Free Demo Trial will appear here automatically.
              </p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-slate-100 dark:divide-white/10 border border-slate-200/80 dark:border-white/12 rounded-2xl overflow-hidden max-h-[420px] overflow-y-auto">
                {visibleLeads.map((lead) => {
                  const summary = getLeadStatusSummary(lead);
                  const sourceLabel = formatAcquisitionSourceLabel(lead.acquisition?.source);
                  const isGoogle = isGoogleAcquisition(lead.acquisition);
                  const waUrl = buildLeadWhatsAppUrl(lead);
                  const stage: LeadStage = lead.leadFollowUp?.stage || "new";
                  const contactCount = lead.leadFollowUp?.contactCount || 0;

                  return (
                    <div
                      key={lead.id}
                      className="p-3 sm:p-3.5 bg-white dark:bg-[#0a0a0a] hover:bg-slate-50/80 dark:hover:bg-[#121212] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                    >
                      {/* Lead Info + Source + Intent */}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => onInspectClient?.(lead.id)}
                            className="text-sm font-black text-slate-900 hover:text-emerald-700 transition-colors cursor-pointer truncate max-w-full"
                          >
                            {lead.fullName}
                          </button>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black border whitespace-nowrap ${summary.badgeClass}`}
                          >
                            {summary.label}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border whitespace-nowrap ${
                              isGoogle
                                ? "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30"
                                : "bg-slate-100 dark:bg-[#161616] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/12"
                            }`}
                          >
                            {sourceLabel}
                          </span>
                          {lead.acquisition?.inferredSubject && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 whitespace-nowrap">
                              {lead.acquisition.inferredClass
                                ? `${lead.acquisition.inferredClass} • `
                                : ""}
                              {lead.acquisition.inferredSubject}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500 font-medium">
                          <span className="truncate max-w-[200px] sm:max-w-[260px]">
                            {lead.academyName || "No academy set"}
                          </span>
                          <span className="text-slate-300">&bull;</span>
                          <span className="font-mono text-slate-700">
                            {lead.phone || lead.email}
                          </span>
                          {lead.acquisition?.landingPath && (
                            <>
                              <span className="text-slate-300 hidden sm:inline">&bull;</span>
                              <span
                                className="hidden sm:inline truncate max-w-[200px]"
                                title={lead.acquisition.landingPath}
                              >
                                Landing: {lead.acquisition.landingPath}
                              </span>
                            </>
                          )}
                          {lead.leadFollowUp?.lastContactedAt && (
                            <>
                              <span className="text-slate-300">&bull;</span>
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold whitespace-nowrap">
                                <Clock className="w-3 h-3" />
                                Contacted {contactCount}x
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* CRM Stage + Edit Permissions + 1-Click WhatsApp Action */}
                      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto">
                        <select
                          value={stage}
                          disabled={updatingId === lead.id}
                          onChange={(e) =>
                            updateLeadFollowUp(lead, { stage: e.target.value as LeadStage })
                          }
                          className="px-2.5 py-2 sm:py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-800 outline-none focus:border-emerald-500 cursor-pointer"
                          aria-label={`CRM stage for ${lead.fullName}`}
                        >
                          {(Object.keys(STAGE_LABELS) as LeadStage[]).map((st) => (
                            <option key={st} value={st}>
                              {STAGE_LABELS[st]}
                            </option>
                          ))}
                        </select>

                        {onEditPermissions && (
                          <button
                            type="button"
                            onClick={() => onEditPermissions(lead)}
                            className="px-2.5 py-2 sm:py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 font-bold text-[11px] inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                            title="Modify trial paper credits, allowed classes/subjects & permissions"
                          >
                            <Sliders className="w-3.5 h-3.5 shrink-0" />
                            <span>Permissions</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleWhatsAppClick(lead)}
                          disabled={updatingId === lead.id}
                          className={`col-span-2 sm:col-span-1 px-3 py-2 sm:py-1.5 rounded-xl font-black text-[11px] inline-flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer whitespace-nowrap ${
                            waUrl
                              ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                              : "bg-slate-800 dark:bg-white/15 hover:bg-slate-700 dark:hover:bg-white/25 text-white"
                          }`}
                        >
                          {waUrl ? (
                            <>
                              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>WhatsApp Follow-Up</span>
                            </>
                          ) : copiedId === lead.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>Script Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 shrink-0" />
                              <span>Copy Pitch Script</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredLeads.length > 5 && (
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="px-4 py-1.5 rounded-xl bg-slate-100 dark:bg-[#141414] hover:bg-slate-200/80 dark:hover:bg-[#1f1f1f] border border-transparent dark:border-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {showAll
                      ? "Show fewer leads"
                      : `Show all ${filteredLeads.length} leads`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}

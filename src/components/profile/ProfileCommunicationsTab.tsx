"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink, Flag, Mail, MessageCircle, Send } from "lucide-react";
import type { ClientUser, EmailRecord, QuestionReportRecord } from "@/lib/types";
import type { SupportConversation } from "@/lib/support-chat";

interface ProfileCommunicationsTabProps {
  client: ClientUser;
  supportChats: SupportConversation[];
  emails: EmailRecord[];
  reports: QuestionReportRecord[];
  isAdminView: boolean;
  actionLoading: string | null;
  onResendWelcomeEmail: () => void;
  fmtDate: (iso?: string | null) => string;
  fmtTime: (iso?: string | null) => string;
}

export function ProfileCommunicationsTab({
  client,
  supportChats,
  emails,
  reports,
  isAdminView,
  actionLoading,
  onResendWelcomeEmail,
  fmtDate,
  fmtTime,
}: ProfileCommunicationsTabProps) {
  return (
    <div className="space-y-5">
      {/* Linked Account Support Chat Tickets */}
      <div className="rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/95 p-6 shadow-[0_18px_45px_-12px_rgba(15,23,42,0.08),0_4px_0_0_rgba(203,213,225,0.6),inset_0_2px_1px_#ffffff] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>Linked Support Chat Tickets ({supportChats.length})</span>
            </h2>
            <p className="text-xs text-slate-500">
              Live support conversations tied directly to {client.fullName}&apos;s login account
            </p>
          </div>
          {isAdminView ? (
            <Link
              href="/admin/support"
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Open Support Inbox</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                const toggle = document.getElementById("btn-support-chat-toggle");
                if (toggle) toggle.click();
              }}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Open Live Chat</span>
            </button>
          )}
        </div>

        {supportChats.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200/70 text-center text-xs text-slate-400">
            No support chat tickets created from this account yet.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {supportChats.map((sc) => (
              <div
                key={sc.id}
                className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-slate-900 truncate">{sc.subject}</span>
                    {!isAdminView && sc.unreadByUser > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">
                        {sc.unreadByUser} new
                      </span>
                    )}
                    {isAdminView && sc.unreadByAdmin > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">
                        {sc.unreadByAdmin} unread
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 line-clamp-1">
                    {sc.lastMessagePreview || "No messages yet"}
                  </p>
                  <div className="text-[10px] text-slate-400">
                    Last activity: {fmtDate(sc.lastMessageAt)} {fmtTime(sc.lastMessageAt)}
                  </div>
                </div>
                <span
                  className={`self-start sm:self-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase shrink-0 ${
                    sc.status === "resolved"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {sc.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Transactional Emails Sent */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/95 p-6 shadow-[0_18px_45px_-12px_rgba(15,23,42,0.08),0_4px_0_0_rgba(203,213,225,0.6),inset_0_2px_1px_#ffffff] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-600" />
                <span>Dispatched Emails ({emails.length})</span>
              </h2>
              <p className="text-xs text-slate-500">
                Welcome &amp; transactional notifications sent to {client.email}
              </p>
            </div>
            {isAdminView && (
              <button
                type="button"
                onClick={onResendWelcomeEmail}
                disabled={actionLoading === "email"}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Resend Welcome Email</span>
              </button>
            )}
          </div>

          {emails.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200/70 text-center text-xs text-slate-400">
              No emails logged for this recipient yet.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {emails.map((em) => (
                <div
                  key={em.id}
                  className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-bold text-slate-900 truncate">{em.subject}</div>
                    <div className="text-[11px] text-slate-500">
                      Template: <strong className="uppercase">{em.template}</strong> &bull;{" "}
                      {fmtDate(em.sentAt)} {fmtTime(em.sentAt)}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase shrink-0 ${
                      em.status === "sent" || em.status === "delivered"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {em.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Question Reports Submitted by Educator */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/95 p-6 shadow-[0_18px_45px_-12px_rgba(15,23,42,0.08),0_4px_0_0_rgba(203,213,225,0.6),inset_0_2px_1px_#ffffff] space-y-4">
          <div>
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Flag className="w-4 h-4 text-rose-600" />
              <span>Submitted Question Feedback ({reports.length})</span>
            </h2>
            <p className="text-xs text-slate-500">
              Typos or answer key flags reported by this educator
            </p>
          </div>

          {reports.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200/70 text-center text-xs text-slate-400">
              No question error reports submitted by this educator.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-slate-900 uppercase text-[10px] px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                      {rep.category.replace("_", " ")}
                    </span>
                    <span className="text-[11px] text-slate-400">{fmtDate(rep.createdAt)}</span>
                  </div>
                  <p className="font-semibold text-slate-800">{rep.description}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    Question: {rep.questionSnapshot.textEn}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

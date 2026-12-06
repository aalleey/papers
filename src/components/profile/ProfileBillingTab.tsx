"use client";

import React from "react";
import { CreditCard, Receipt } from "lucide-react";
import type { ClientUser, InvoiceRecord } from "@/lib/types";

interface ProfileBillingTabProps {
  client: ClientUser;
  invoices: InvoiceRecord[];
  fmtDate: (iso?: string | null) => string;
  fmtTime: (iso?: string | null) => string;
}

export function ProfileBillingTab({
  client,
  invoices,
  fmtDate,
  fmtTime,
}: ProfileBillingTabProps) {
  return (
    <div className="space-y-5">
      {/* Raast Payment Submission Card */}
      <div className="rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/95 p-6 shadow-[0_18px_45px_-12px_rgba(15,23,42,0.08),0_4px_0_0_rgba(203,213,225,0.6),inset_0_2px_1px_#ffffff] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <span>Raast Payment Verification Details</span>
            </h2>
            <p className="text-xs text-slate-500">
              Official PaperWala Payment WhatsApp:{" "}
              <strong className="font-mono text-slate-800">03473576122</strong> (all payment
              details are provided via WhatsApp)
            </p>
          </div>
        </div>

        {client.paymentSubmission ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80">
              <span className="text-[10px] font-bold uppercase text-amber-700 block">
                Transaction ID (TID)
              </span>
              <span className="text-base font-black font-mono text-amber-950 mt-0.5 block">
                {client.paymentSubmission.transactionRef}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
              <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                Amount Transferred
              </span>
              <span className="text-base font-black text-emerald-950 mt-0.5 block">
                Rs. {client.paymentSubmission.amount || "1,000"}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80">
              <span className="text-[10px] font-bold uppercase text-blue-700 block">
                Sender Name &amp; Phone
              </span>
              <span className="text-sm font-black text-blue-950 mt-0.5 block">
                {client.paymentSubmission.senderName || client.fullName} (
                {client.paymentSubmission.senderPhone || client.phone || "N/A"})
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200/80">
              <span className="text-[10px] font-bold uppercase text-purple-700 block">
                Submitted Timestamp
              </span>
              <span className="text-sm font-black text-purple-950 mt-0.5 block">
                {fmtDate(client.paymentSubmission.submittedAt)}{" "}
                {fmtTime(client.paymentSubmission.submittedAt)}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/70 text-center text-xs text-slate-500">
            No manual Raast TID submission on file for this account.
          </div>
        )}
      </div>

      {/* Invoices Table */}
      <div className="rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/95 shadow-[0_18px_45px_-12px_rgba(15,23,42,0.08),0_4px_0_0_rgba(203,213,225,0.6),inset_0_2px_1px_#ffffff] overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200/70">
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-indigo-600" />
            <span>Billing &amp; Invoices Ledger ({invoices.length})</span>
          </h2>
        </div>
        {invoices.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No formal invoices generated for this educator yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-900 text-slate-300 uppercase text-[11px] font-extrabold">
                <tr>
                  <th className="py-3.5 px-4">Invoice #</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Issued Date</th>
                  <th className="py-3.5 px-4">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4 font-mono font-black text-slate-900">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {inv.description}
                    </td>
                    <td className="py-3.5 px-4 font-black text-emerald-700">
                      Rs. {inv.amount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          inv.status === "paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : inv.status === "sent"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">{fmtDate(inv.issuedAt)}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {inv.transactionRef || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

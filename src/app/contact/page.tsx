import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteNavbar } from "@/components/SiteNavbar";
import { OFFICIAL_WHATSAPP, OFFICIAL_WHATSAPP_INTL } from "@/components/PaymentQr";
import {
  MessageCircle,
  Mail,
  Clock,
  ShieldCheck,
  MapPin,
  Sparkles,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact PaperWala support for educator account activation, school/academy plans, question bank corrections, and general inquiries.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <SiteNavbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-slate-100 pb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Support &amp; Inquiries</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Contact PaperWala
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
              Have a question about setting up your school or academy, activating a subscription,
              reporting a syllabus update, or partnering with us? Reach our team directly below.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-black text-slate-900 text-sm">Official WhatsApp Support</h2>
                  <p className="text-xs text-emerald-800 font-mono font-bold">{OFFICIAL_WHATSAPP}</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Fastest response for instant account activation, school plans, and technical help.
              </p>
              <a
                href={`https://wa.me/${OFFICIAL_WHATSAPP_INTL}?text=${encodeURIComponent(
                  "Assalam-o-Alaikum, I have an inquiry regarding PaperWala."
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-black text-slate-900 text-sm">Email Support</h2>
                  <p className="text-xs text-slate-700 font-semibold">support@paperwala.world</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                For institutional billing, content feedback, privacy requests, or advertising inquiries.
              </p>
              <a
                href="mailto:support@paperwala.world"
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 font-extrabold text-xs transition-colors"
              >
                <Mail className="w-4 h-4 text-emerald-600" />
                <span>Send Email</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span>Support Hours</span>
              </div>
              <p className="text-slate-600 font-medium">
                Monday – Saturday
                <br />
                9:00 AM – 10:00 PM PKT
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>Region Served</span>
              </div>
              <p className="text-slate-600 font-medium">
                Punjab &amp; Federal Boards
                <br />
                Pakistan-wide Schools
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Legal &amp; Policies</span>
              </div>
              <div className="flex flex-col gap-1 font-semibold text-emerald-700">
                <Link href="/privacy-policy" className="hover:underline">
                  Privacy Policy
                </Link>
                <Link href="/terms" className="hover:underline">
                  Terms of Service
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

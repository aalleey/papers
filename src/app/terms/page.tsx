import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteNavbar } from "@/components/SiteNavbar";
import { FileText, Scale } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service for PaperWala (paperwala.world), covering educator accounts, Free Demo Trial, subscriptions, and curriculum disclaimers.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <SiteNavbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-slate-100 pb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Scale className="w-3.5 h-3.5" />
              <span>Terms &amp; Conditions</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Terms of Service
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Effective Date: December 6, 2026 &bull;{" "}
              <strong className="text-slate-700">PaperWala (paperwala.world)</strong>
            </p>
          </div>

          <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">1. Acceptance of Terms</h2>
              <p>
                By accessing or using <strong>https://www.paperwala.world</strong>, you agree to be
                bound by these Terms of Service and our{" "}
                <Link href="/privacy-policy" className="text-emerald-700 font-bold underline">
                  Privacy Policy
                </Link>
                . If you do not agree, please discontinue use of the platform.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">2. Permitted Educational Use</h2>
              <p>
                PaperWala is built for teachers, schools, colleges, coaching academies, and students in
                Pakistan to prepare practice tests, chapter assessments, and board-pattern exams. You
                may print and distribute generated papers for your students and classrooms.
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Automated scraping, bulk redistribution of our question database, or reselling raw
                  account access is strictly prohibited.
                </li>
                <li>
                  Each educator account is licensed for <strong>single-device active login</strong> to
                  prevent unauthorized credential sharing.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">
                3. Free Demo Trial &amp; Paid Subscriptions
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Free Demo Trial:</strong> New registrants receive 1 free watermarked sample
                  paper across all classes and subjects for 24 hours to evaluate the platform before
                  purchasing.
                </li>
                <li>
                  <strong>Paid Plans:</strong> Subscriptions (Per Subject Unlimited at Rs. 500/subject
                  for 30 days, or All Papers Monthly at Rs. 1,000/month for 30 days) unlock
                  watermark-free printing, editable Word (<code>.docx</code>) export, Answer Keys, and
                  OMR bubble sheets.
                </li>
                <li>
                  <strong>Activation &amp; Refunds:</strong> Paid accounts are activated upon payment
                  verification via our official WhatsApp desk (<strong>0347-3576122</strong>). Because
                  digital access is granted immediately upon activation, subscription fees are
                  non-refundable once activated unless a verified technical fault prevents service
                  delivery.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>4. Curriculum &amp; Board Affiliation Disclaimer</span>
              </h2>
              <p>
                PaperWala is an independent educational software platform. While our Smart Syllabus
                guides, pairing schemes, and question banks are aligned with Punjab Boards (BISE
                Lahore, Gujranwala, Rawalpindi, Faisalabad, Multan, Sargodha, Bahawalpur, DG Khan,
                Sahiwal) and FBISE Islamabad patterns, we are <strong>not officially affiliated with
                or endorsed by any government education board</strong>. Teachers should review final
                printed papers prior to classroom administration.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">5. Changes &amp; Contact</h2>
              <p>
                We may update these Terms periodically to reflect new features or legal requirements.
                For questions, contact us at{" "}
                <a
                  href="mailto:support@paperwala.world"
                  className="text-emerald-700 font-bold underline"
                >
                  support@paperwala.world
                </a>{" "}
                or via our{" "}
                <Link href="/contact" className="text-emerald-700 font-bold underline">
                  Contact Page
                </Link>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

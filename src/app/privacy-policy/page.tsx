import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteNavbar } from "@/components/SiteNavbar";
import { ShieldCheck, Cookie, Lock, Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for PaperWala (paperwala.world). Learn how we collect, use, and protect educator data, cookies, and Google AdSense advertising.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <SiteNavbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-slate-100 pb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Legal &amp; Privacy</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Last Updated: December 6, 2026 &bull; Applies to{" "}
              <strong className="text-slate-700">https://www.paperwala.world</strong>
            </p>
          </div>

          <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">1. Overview</h2>
              <p>
                PaperWala (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) operates{" "}
                <strong>paperwala.world</strong>, an online examination paper generator, smart syllabus
                guide, and study notes platform for Pakistani schools, academies, teachers, and students.
                We respect your privacy and are committed to protecting the personal information you
                share with us.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">2. Information We Collect</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Account &amp; Registration Information:</strong> When you register for a Free
                  Demo Trial or Paid Subscription, we collect your name, email address or mobile/WhatsApp
                  number, school or academy name, and encrypted/stored account preferences.
                </li>
                <li>
                  <strong>Paper &amp; Template Preferences:</strong> Custom headers, school logos, and
                  generated paper history saved inside your educator profile so you can re-print or edit
                  your exams.
                </li>
                <li>
                  <strong>Usage &amp; Technical Data:</strong> Standard browser information, device type,
                  referring URLs (such as Google Search), and pages visited to improve performance and
                  diagnose errors.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Cookie className="w-4 h-4 text-emerald-600" />
                <span>3. Cookies, Google AdSense &amp; Third-Party Advertising</span>
              </h2>
              <p>
                We use essential cookies and browser local storage to keep you signed in, enforce
                single-device account security, and remember your paper formatting preferences.
              </p>
              <p>
                Across our free public educational pages and ad-supported paper maker workspace
                (such as the Question Bank, Paper Studio, Study Notes, Smart Syllabus guides,
                Pairing Schemes, and Updates), we may display advertisements served by{" "}
                <strong>Google AdSense</strong> and other Google-certified ad networks (optional
                Ad-Free subscribers do not see ads):
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Third-party vendors, including <strong>Google</strong>, use cookies (such as the
                  DoubleClick / advertising cookie) to serve ads based on a user&apos;s prior visits to
                  this website or other websites on the internet.
                </li>
                <li>
                  Google&apos;s use of advertising cookies enables it and its partners to serve ads to
                  users based on their visit to <strong>paperwala.world</strong> and/or other sites.
                </li>
                <li>
                  Users may opt out of personalized advertising by visiting{" "}
                  <a
                    href="https://adssettings.google.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-700 font-bold underline hover:text-emerald-800"
                  >
                    Google Ads Settings
                  </a>
                  , or learn more at{" "}
                  <a
                    href="https://policies.google.com/technologies/ads"
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-700 font-bold underline hover:text-emerald-800"
                  >
                    Google Advertising &amp; Privacy Policies
                  </a>
                  .
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">4. How We Use Your Information</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>To provide access to the question bank, AI Quick Paper Maker, and Paper Studio.</li>
                <li>To verify manual/WhatsApp subscription payments and activate educator accounts.</li>
                <li>To send transactional welcome, verification, and support messages.</li>
                <li>To prevent unauthorized account sharing and maintain platform security.</li>
              </ul>
              <p>
                We <strong>never sell or rent</strong> educator or student personal information to third
                parties.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-600" />
                <span>5. Data Security &amp; Retention</span>
              </h2>
              <p>
                Your profile and paper records are stored on secured cloud infrastructure with
                role-based access controls and HTTPS encryption in transit. You may request account
                updates or deletion at any time by contacting our support team.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">6. Children&apos;s Privacy</h2>
              <p>
                PaperWala&apos;s account registration and subscription tools are intended for teachers,
                school administrators, and academy educators. Public study notes and syllabus pages do
                not require registration or collection of personal data from students.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-600" />
                <span>7. Contact Us</span>
              </h2>
              <p>
                If you have questions about this Privacy Policy or wish to request data deletion,
                please reach out via our{" "}
                <Link href="/contact" className="text-emerald-700 font-bold underline">
                  Contact Page
                </Link>
                , email{" "}
                <a
                  href="mailto:support@paperwala.world"
                  className="text-emerald-700 font-bold underline"
                >
                  support@paperwala.world
                </a>
                , or message our official WhatsApp at{" "}
                <strong className="font-mono text-slate-900">0347-3576122</strong>.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

import React from "react";
import Link from "next/link";
import { SiteNavbar } from "@/components/SiteNavbar";
import { ShareAndChannelBar } from "@/components/seo/ShareAndChannelBar";
import { BreadcrumbListJsonLd } from "@/components/seo/JsonLd";
import { SITE_URL } from "@/lib/site-url";

interface LandingShellProps {
  breadcrumbs: Array<{ name: string; url: string }>;
  shareTitle: string;
  pagePath: string;
  hashtags?: string;
  children: React.ReactNode;
}

export function LandingShell({
  breadcrumbs,
  shareTitle,
  pagePath,
  hashtags,
  children,
}: LandingShellProps) {
  const fullUrl = `${SITE_URL}${pagePath}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <BreadcrumbListJsonLd items={breadcrumbs} />
      <SiteNavbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <nav
          aria-label="Breadcrumb"
          className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-1.5"
        >
          {breadcrumbs.map((bc, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={bc.url}>
                {idx > 0 && <span aria-hidden="true">/</span>}
                {isLast ? (
                  <span className="text-slate-800 font-semibold">{bc.name}</span>
                ) : (
                  <Link href={bc.url} className="hover:text-emerald-700 hover:underline">
                    {bc.name}
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {children}

        <ShareAndChannelBar title={shareTitle} url={fullUrl} hashtags={hashtags} />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            &copy; {new Date().getFullYear()} PaperWala (paperwala.world) &bull; Punjab Board Exam Studio.
          </div>
          <div className="flex flex-wrap items-center gap-4 font-semibold text-slate-600">
            <Link href="/punjab-smart-syllabus-2027" className="hover:text-emerald-700">
              Smart Syllabus 2027
            </Link>
            <Link href="/paper-generator" className="hover:text-emerald-700">
              Paper Generator
            </Link>
            <Link href="/updates" className="hover:text-emerald-700">
              Updates
            </Link>
            <Link href="/pricing" className="hover:text-emerald-700">
              Pricing
            </Link>
            <Link href="/about" className="hover:text-emerald-700">
              About
            </Link>
            <Link href="/contact" className="hover:text-emerald-700">
              Contact
            </Link>
            <Link href="/privacy-policy" className="hover:text-emerald-700">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-emerald-700">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

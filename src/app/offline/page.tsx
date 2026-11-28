import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff, Home } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { OfflineRetryButton } from "@/components/OfflineRetryButton";

export const metadata: Metadata = {
  title: "Offline",
  description: "You are currently offline. Reconnect to continue using PaperWala.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OfflinePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-gradient-to-b from-emerald-50/70 via-slate-50 to-white text-slate-900">
      <div className="w-full max-w-md rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)] p-7 sm:p-9 text-center space-y-6">
        <div className="flex justify-center">
          <BrandLogo size="md" variant="full" />
        </div>

        <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-700 shadow-inner">
          <WifiOff className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            You&apos;re Offline
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            No internet connection detected. Reconnect to Wi-Fi or mobile data to
            generate board papers, sync your question bank, or export PDF &amp; Word files.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <OfflineRetryButton />
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-emerald-700 hover:border-emerald-300 font-bold text-sm transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

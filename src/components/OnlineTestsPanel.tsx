"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Loader2,
  Lock,
  MessageCircle,
  Trash2,
  Unlock,
  Users,
} from "lucide-react";
import type { OnlineTestAttemptRecord, OnlineTestRecord } from "@/lib/online-tests";

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function fmtDateTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function OnlineTestsPanel() {
  const [tests, setTests] = useState<OnlineTestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [attemptsMap, setAttemptsMap] = useState<Record<string, OnlineTestAttemptRecord[]>>({});
  const [loadingAttemptsCode, setLoadingAttemptsCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [busyCode, setBusyCode] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/online-tests")
      .then((r) => (r.ok ? r.json() : { tests: [] }))
      .then((data) => {
        if (!cancelled && Array.isArray(data.tests)) {
          setTests(data.tests);
        }
      })
      .catch(() => {
        // ignore
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const totalAttempts = tests.reduce((s, t) => s + (t.attemptCount || 0), 0);
  const avgScoreOverall =
    tests.filter((t) => (t.attemptCount || 0) > 0).length > 0
      ? Math.round(
          (tests
            .filter((t) => (t.attemptCount || 0) > 0)
            .reduce((s, t) => s + (t.avgPercentage || 0), 0) /
            tests.filter((t) => (t.attemptCount || 0) > 0).length) *
            10
        ) / 10
      : 0;

  const getShareUrl = (shareCode: string) =>
    typeof window !== "undefined" ? `${window.location.origin}/test/${shareCode}` : `/test/${shareCode}`;

  const handleCopy = (shareCode: string) => {
    navigator.clipboard.writeText(getShareUrl(shareCode));
    setCopiedCode(shareCode);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleToggleStatus = async (test: OnlineTestRecord) => {
    const nextStatus = test.status === "active" ? "closed" : "active";
    setBusyCode(test.shareCode);
    try {
      const res = await fetch(`/api/online-tests/${encodeURIComponent(test.shareCode)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setTests((prev) =>
          prev.map((t) => (t.shareCode === test.shareCode ? { ...t, status: nextStatus } : t))
        );
      }
    } finally {
      setBusyCode(null);
    }
  };

  const handleDelete = async (shareCode: string) => {
    if (!confirm("Delete this online test and all student attempts?")) return;
    setBusyCode(shareCode);
    try {
      const res = await fetch(`/api/online-tests/${encodeURIComponent(shareCode)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setTests((prev) => prev.filter((t) => t.shareCode !== shareCode));
        if (expandedCode === shareCode) setExpandedCode(null);
      }
    } finally {
      setBusyCode(null);
    }
  };

  const handleToggleResults = async (shareCode: string) => {
    if (expandedCode === shareCode) {
      setExpandedCode(null);
      return;
    }
    setExpandedCode(shareCode);
    if (!attemptsMap[shareCode]) {
      setLoadingAttemptsCode(shareCode);
      try {
        const res = await fetch(`/api/online-tests/${encodeURIComponent(shareCode)}/attempts`);
        if (res.ok) {
          const data = await res.json();
          setAttemptsMap((prev) => ({
            ...prev,
            [shareCode]: Array.isArray(data.attempts) ? data.attempts : [],
          }));
        }
      } finally {
        setLoadingAttemptsCode(null);
      }
    }
  };

  const handleDownloadCsv = (test: OnlineTestRecord, attempts: OnlineTestAttemptRecord[]) => {
    const headers = [
      "Rank",
      "Student Name",
      "Roll No",
      "Section",
      "Score",
      "Total Marks",
      "Percentage",
      "Status",
      "Correct",
      "Wrong",
      "Unanswered",
      "Time Taken",
      "Submitted At",
    ];
    const escapeCsv = (val: string | number) => {
      const s = String(val ?? "");
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = attempts.map((a, idx) =>
      [
        idx + 1,
        a.studentName,
        a.rollNo,
        a.section,
        a.score,
        a.totalMarks,
        `${a.percentage}%`,
        a.passed ? "PASS" : "FAIL",
        a.correctCount,
        a.wrongCount,
        a.unansweredCount,
        formatClock(a.timeTakenSeconds),
        fmtDateTime(a.submittedAt),
      ]
        .map(escapeCsv)
        .join(",")
    );
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${test.shareCode}_${test.title.replace(/[^a-z0-9]+/gi, "_")}_results.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center justify-center gap-2 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
        <p className="text-xs font-semibold">Loading your online MCQ tests...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-slate-900">{tests.length}</div>
            <div className="text-[11px] font-semibold text-slate-500">Published Online Tests</div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-slate-900">{totalAttempts}</div>
            <div className="text-[11px] font-semibold text-slate-500">Total Student Attempts</div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-slate-900">{avgScoreOverall}%</div>
            <div className="text-[11px] font-semibold text-slate-500">Average Class Score</div>
          </div>
        </div>
      </div>

      {/* Tests List */}
      {tests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <Globe className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-black text-slate-800">No Online MCQ Tests Published Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Open any paper with MCQs in the Paper Editor and click <strong>Online Test</strong> in the top toolbar to generate a shareable Student Mode link.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tests.map((test) => {
            const isExpanded = expandedCode === test.shareCode;
            const attempts = attemptsMap[test.shareCode] || [];
            const shareUrl = getShareUrl(test.shareCode);
            const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
              `Attempt *${test.title}* (${test.subject}):\n${shareUrl}`
            )}`;

            return (
              <div
                key={test.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs"
              >
                <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-black px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                        {test.shareCode}
                      </span>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          test.status === "active"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {test.status}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {test.subject}
                        {test.className ? ` • ${test.className}` : ""}
                      </span>
                    </div>
                    <h4 className="text-sm sm:text-base font-black text-slate-900 truncate">
                      {test.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 font-medium">
                      <span>{test.questions.length} MCQs ({test.totalMarks} Marks)</span>
                      <span>• {test.timeLimitMinutes > 0 ? `${test.timeLimitMinutes} mins` : "Untimed"}</span>
                      <span>• {test.attemptCount || 0} Attempts</span>
                      {(test.attemptCount || 0) > 0 && (
                        <span>
                          • Avg: <strong>{test.avgPercentage}%</strong> ({test.passRate}% Pass)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(test.shareCode)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedCode === test.shareCode ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedCode === test.shareCode ? "Copied" : "Copy Link"}</span>
                    </button>

                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={`/test/${test.shareCode}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleToggleStatus(test)}
                      disabled={busyCode === test.shareCode}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      {test.status === "active" ? (
                        <>
                          <Lock className="w-3.5 h-3.5 text-amber-600" />
                          <span>Close</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Reopen</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(test.shareCode)}
                      disabled={busyCode === test.shareCode}
                      className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer disabled:opacity-50"
                      title="Delete Test"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleResults(test.shareCode)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Results</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Results Table */}
                {isExpanded && (
                  <div className="border-t border-slate-200 bg-slate-50/70 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h5 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                        Class Result Sheet ({attempts.length} Submissions)
                      </h5>
                      {attempts.length > 0 && (
                        <button
                          type="button"
                          onClick={() => handleDownloadCsv(test, attempts)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download CSV Result Sheet</span>
                        </button>
                      )}
                    </div>

                    {loadingAttemptsCode === test.shareCode ? (
                      <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-500">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Loading student attempts...</span>
                      </div>
                    ) : attempts.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-500">
                        No students have submitted this test yet.
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-100 text-[11px] font-black text-slate-600 uppercase">
                            <tr>
                              <th className="px-3 py-2">#</th>
                              <th className="px-3 py-2">Student Name</th>
                              <th className="px-3 py-2">Roll No</th>
                              <th className="px-3 py-2">Score</th>
                              <th className="px-3 py-2">%</th>
                              <th className="px-3 py-2">Status</th>
                              <th className="px-3 py-2">Time</th>
                              <th className="px-3 py-2">Submitted</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {attempts.map((a, idx) => (
                              <tr key={a.id} className="hover:bg-slate-50/70">
                                <td className="px-3 py-2 font-bold text-slate-500">{idx + 1}</td>
                                <td className="px-3 py-2 font-bold text-slate-900">
                                  {a.studentName}
                                  {a.section && (
                                    <span className="ml-1.5 text-[10px] font-semibold text-slate-500">
                                      ({a.section})
                                    </span>
                                  )}
                                </td>
                                <td className="px-3 py-2 font-mono text-slate-700">{a.rollNo || "—"}</td>
                                <td className="px-3 py-2 font-bold text-slate-900">
                                  {a.score}/{a.totalMarks}
                                </td>
                                <td className="px-3 py-2 font-bold text-slate-800">{a.percentage}%</td>
                                <td className="px-3 py-2">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                      a.passed
                                        ? "bg-emerald-100 text-emerald-800"
                                        : "bg-rose-100 text-rose-800"
                                    }`}
                                  >
                                    {a.passed ? "PASS" : "FAIL"}
                                  </span>
                                </td>
                                <td className="px-3 py-2 font-mono text-slate-600">
                                  {formatClock(a.timeTakenSeconds)}
                                </td>
                                <td className="px-3 py-2 text-slate-500">{fmtDateTime(a.submittedAt)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

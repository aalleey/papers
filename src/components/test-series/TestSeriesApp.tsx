"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronRight, Home } from "lucide-react";
import {
  TEST_SERIES_CLASSES,
  TEST_SERIES_SUBJECTS,
  getClassById,
  getSubjectByKey,
  getSubjectsByClass,
} from "@/lib/test-series/catalog-data";
import type {
  CatalogApiResponse,
  TestSeriesClassId,
  TestSeriesClassInfo,
  TestSeriesPaperData,
  TestSeriesRecentItem,
  TestSeriesRoute,
  TestSeriesSubject,
  TestSeriesTheme,
} from "@/lib/test-series/types";
import type { ClientUser } from "@/lib/types";
import { fetchClientMe, invalidateClientMeCache } from "@/lib/client-auth-cache";
import { resolveTestSeriesAccess } from "@/lib/test-series/permissions";
import { TopPromoAndHeader } from "@/components/test-series/TopPromoAndHeader";
import { TestSeriesAuthView } from "@/components/test-series/TestSeriesAuthView";
import { DashboardView } from "@/components/test-series/DashboardView";
import { ClassHubView } from "@/components/test-series/ClassHubView";
import { SubjectHubView } from "@/components/test-series/SubjectHubView";
import { PlansView } from "@/components/test-series/PlansView";
import { TestSeriesFooterAndChat } from "@/components/test-series/TestSeriesFooterAndChat";
import { ScheduleBuilderView } from "@/components/test-series/ScheduleBuilderView";
import { CustomTestBuilderView } from "@/components/test-series/CustomTestBuilderView";
import { McqBankView } from "@/components/test-series/McqBankView";
import { PaperViewerView } from "@/components/test-series/PaperViewerView";

const THEME_STORAGE_KEY = "ts-theme";
const RECENT_STORAGE_KEY = "ts-recent-tests";

const CLASS_IDS: TestSeriesClassId[] = ["class-9", "class-10", "1st-year", "2nd-year"];

type AppRoute = Omit<TestSeriesRoute, "view"> & {
  view: TestSeriesRoute["view"] | "login" | "signup";
};

function parseHashToRoute(rawHash: string, subjects: TestSeriesSubject[]): AppRoute {
  const clean = rawHash.replace(/^#/, "").trim().toLowerCase();
  if (!clean || clean === "dashboard") {
    return { view: "dashboard" };
  }
  if (clean === "login") {
    return { view: "login" };
  }
  if (clean === "signup" || clean === "register") {
    return { view: "signup" };
  }
  if (clean === "plans" || clean === "pricing") {
    return { view: "plans" };
  }
  if (clean === "paper") {
    return { view: "paper" };
  }

  for (const cid of CLASS_IDS) {
    if (clean === cid || clean === `${cid}-tests`) {
      return { view: "class-hub", classId: cid };
    }
    if (clean === `${cid}-schedule`) {
      return { view: "class-schedule", classId: cid };
    }
  }

  if (clean.endsWith("-make")) {
    const subKey = clean.slice(0, -5);
    const sub = subjects.find((s) => s.key === subKey);
    if (sub) return { view: "custom-make", classId: sub.classId, subjectKey: sub.key };
  }
  if (clean.endsWith("-mcq")) {
    const subKey = clean.slice(0, -4);
    const sub = subjects.find((s) => s.key === subKey);
    if (sub) return { view: "mcq-bank", classId: sub.classId, subjectKey: sub.key };
  }
  if (clean.endsWith("-ch")) {
    const subKey = clean.slice(0, -3);
    const sub = subjects.find((s) => s.key === subKey);
    if (sub) return { view: "subject-hub", classId: sub.classId, subjectKey: sub.key, initialTab: "tests" };
  }
  if (clean.endsWith("-syllabus")) {
    const subKey = clean.slice(0, -9);
    const sub = subjects.find((s) => s.key === subKey);
    if (sub) return { view: "subject-hub", classId: sub.classId, subjectKey: sub.key, initialTab: "syllabus" };
  }

  const directSub = subjects.find((s) => s.key === clean);
  if (directSub) {
    return {
      view: "subject-hub",
      classId: directSub.classId,
      subjectKey: directSub.key,
      initialTab: "tests",
    };
  }

  return { view: "dashboard" };
}

export function TestSeriesApp() {
  const [theme, setTheme] = useState<TestSeriesTheme>("light");
  const [classes, setClasses] = useState<TestSeriesClassInfo[]>(TEST_SERIES_CLASSES);
  const [subjects, setSubjects] = useState<TestSeriesSubject[]>(TEST_SERIES_SUBJECTS);
  const [hash, setHash] = useState<string>("dashboard");
  const [recentTests, setRecentTests] = useState<TestSeriesRecentItem[]>([]);
  const [activePaper, setActivePaper] = useState<TestSeriesPaperData | null>(null);
  const [previousHash, setPreviousHash] = useState<string>("dashboard");
  const [client, setClient] = useState<ClientUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Load PaperWala client session & listen for auth changes
  useEffect(() => {
    let cancelled = false;
    const loadSession = async () => {
      try {
        const data = await fetchClientMe();
        if (!cancelled) {
          setClient(data.client ?? null);
          setIsAdmin(Boolean((data as { isAdmin?: boolean }).isAdmin));
        }
      } catch {
        if (!cancelled) {
          setClient(null);
          setIsAdmin(false);
        }
      }
    };
    loadSession();
    const onAuthChanged = () => {
      invalidateClientMeCache();
      loadSession();
    };
    window.addEventListener("pw-auth-changed", onAuthChanged);
    return () => {
      cancelled = true;
      window.removeEventListener("pw-auth-changed", onAuthChanged);
    };
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await fetch("/api/auth/client/logout", { method: "POST" });
    } catch {
      // ignore
    }
    invalidateClientMeCache();
    setClient(null);
    setIsAdmin(false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("pw-auth-changed"));
    }
  }, []);

  const access = useMemo(
    () => resolveTestSeriesAccess(client, isAdmin),
    [client, isAdmin]
  );

  // Load persisted theme + recent tests + initial hash
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
      }
      const savedRecent = localStorage.getItem(RECENT_STORAGE_KEY);
      if (savedRecent) {
        const parsed = JSON.parse(savedRecent);
        if (Array.isArray(parsed)) {
          setRecentTests(parsed.slice(0, 8));
        }
      }
    } catch {
      // ignore storage errors
    }

    const syncFromHash = () => {
      const current = window.location.hash.replace(/^#/, "") || "dashboard";
      setHash(current);
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  // Fetch live catalog from Supabase-backed API (with demo fallback)
  useEffect(() => {
    let cancelled = false;
    fetch("/api/test-series/catalog")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CatalogApiResponse | null) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.classes) && data.classes.length > 0) {
          setClasses(data.classes);
        }
        if (Array.isArray(data.subjects) && data.subjects.length > 0) {
          setSubjects(data.subjects);
        }
      })
      .catch(() => {
        // fallback already loaded
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: TestSeriesTheme = prev === "light" ? "dark" : "light";
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const navigate = useCallback(
    (nextHash: string) => {
      const clean = nextHash.replace(/^#/, "") || "dashboard";
      if (clean !== hash && hash !== "paper") {
        setPreviousHash(hash);
      }
      setHash(clean);
      if (typeof window !== "undefined") {
        if (window.location.hash !== `#${clean}`) {
          window.location.hash = clean;
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [hash]
  );

  const handleOpenPaper = useCallback(
    (paper: TestSeriesPaperData) => {
      setActivePaper(paper);
      const entry: TestSeriesRecentItem = {
        id: paper.id,
        title: paper.title,
        classLabel: paper.classLabel,
        subjectName: paper.subjectName,
        subjectKey: paper.subjectKey,
        modeLabel: paper.modeLabel,
        totalMarks: paper.totalMarks,
        createdAt: paper.createdAt,
        paperData: paper,
      };
      setRecentTests((prev) => {
        const next = [entry, ...prev.filter((r) => r.id !== entry.id)].slice(0, 6);
        try {
          localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      navigate("paper");
    },
    [navigate]
  );

  const route = useMemo(() => parseHashToRoute(hash, subjects), [hash, subjects]);

  const activeClassInfo = useMemo(() => {
    const cid = route.classId || activePaper?.classId;
    if (!cid) return classes[0];
    return classes.find((c) => c.id === cid) || getClassById(cid) || classes[0];
  }, [route.classId, activePaper?.classId, classes]);

  const activeClassSubjects = useMemo(() => {
    const list = subjects.filter((s) => s.classId === activeClassInfo.id);
    return list.length > 0 ? list : getSubjectsByClass(activeClassInfo.id);
  }, [subjects, activeClassInfo.id]);

  const activeSubject = useMemo(() => {
    const skey = route.subjectKey || activePaper?.subjectKey;
    if (!skey) return activeClassSubjects[0];
    return (
      subjects.find((s) => s.key === skey) ||
      getSubjectByKey(skey) ||
      activeClassSubjects[0]
    );
  }, [route.subjectKey, activePaper?.subjectKey, subjects, activeClassSubjects]);

  // Breadcrumb trail + back target
  const breadcrumb = useMemo(() => {
    const items: Array<{ label: string; hash?: string }> = [
      { label: "Home", hash: "dashboard" },
    ];
    let backLabel = "Back to Dashboard";
    let backHash = "dashboard";

    if (route.view === "plans") {
      items.push({ label: "Plans & Pricing" });
    } else if (route.view === "login") {
      items.push({ label: "Log in" });
    } else if (route.view === "signup") {
      items.push({ label: "Sign up" });
    } else if (route.view === "class-hub") {
      items.push({ label: activeClassInfo.label });
    } else if (route.view === "class-schedule") {
      items.push({ label: activeClassInfo.label, hash: activeClassInfo.id });
      items.push({ label: "Test Schedule" });
      backLabel = `Back to ${activeClassInfo.label}`;
      backHash = activeClassInfo.id;
    } else if (route.view === "subject-hub") {
      items.push({ label: activeClassInfo.label, hash: activeClassInfo.id });
      items.push({ label: activeSubject.name });
      backLabel = `Back to ${activeClassInfo.label}`;
      backHash = activeClassInfo.id;
    } else if (route.view === "custom-make") {
      items.push({ label: activeClassInfo.label, hash: activeClassInfo.id });
      items.push({ label: activeSubject.name, hash: activeSubject.key });
      items.push({ label: "Create Test" });
      backLabel = `Back to ${activeSubject.name}`;
      backHash = activeSubject.key;
    } else if (route.view === "mcq-bank") {
      items.push({ label: activeClassInfo.label, hash: activeClassInfo.id });
      items.push({ label: activeSubject.name, hash: activeSubject.key });
      items.push({ label: "MCQ Bank" });
      backLabel = `Back to ${activeSubject.name}`;
      backHash = activeSubject.key;
    } else if (route.view === "paper") {
      if (activePaper) {
        items.push({ label: activePaper.classLabel, hash: activePaper.classId });
        items.push({ label: activePaper.subjectName, hash: activePaper.subjectKey });
      }
      items.push({ label: "Paper Preview" });
      backLabel = "Back";
      backHash = previousHash && previousHash !== "paper" ? previousHash : activeSubject?.key || "dashboard";
    }

    return { items, backLabel, backHash };
  }, [route.view, activeClassInfo, activeSubject, activePaper, previousHash]);

  return (
    <div className="ts-root" data-ts-theme={theme}>
      <TopPromoAndHeader
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={navigate}
        client={client}
        access={access}
        onLogout={handleLogout}
      />

      <main className="ts-container">
        {route.view !== "dashboard" && (
          <div className="ts-no-print flex flex-wrap items-center justify-between gap-2 mb-5">
            <button
              type="button"
              onClick={() => navigate(breadcrumb.backHash)}
              className="ts-btn ts-btn-outline text-xs px-3 py-1.5 rounded-full"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{breadcrumb.backLabel}</span>
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-semibold"
              style={{ color: "var(--ts-muted)" }}
            >
              {breadcrumb.items.map((item, idx) => {
                const isLast = idx === breadcrumb.items.length - 1;
                return (
                  <React.Fragment key={`${item.label}-${idx}`}>
                    {idx > 0 && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
                    {item.hash && !isLast ? (
                      <button
                        type="button"
                        onClick={() => navigate(item.hash!)}
                        className="bg-transparent border-0 p-0 cursor-pointer hover:underline inline-flex items-center gap-1 font-semibold"
                        style={{ color: "var(--ts-accent)", font: "inherit" }}
                      >
                        {idx === 0 && <Home className="w-3 h-3" />}
                        <span>{item.label}</span>
                      </button>
                    ) : (
                      <span style={{ color: isLast ? "var(--ts-ink)" : "inherit" }}>
                        {item.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>
        )}

        {route.view === "dashboard" && (
          <DashboardView
            classes={classes}
            recentTests={recentTests}
            client={client}
            access={access}
            onNavigate={navigate}
            onOpenRecentPaper={handleOpenPaper}
          />
        )}

        {(route.view === "login" || route.view === "signup") && (
          <TestSeriesAuthView
            mode={route.view}
            onSwitchMode={(nextMode) => navigate(nextMode)}
            onAuthSuccess={(nextClient) => setClient(nextClient)}
            onNavigate={navigate}
          />
        )}

        {route.view === "class-hub" && (
          <ClassHubView
            classInfo={activeClassInfo}
            subjects={activeClassSubjects}
            access={access}
            onNavigate={navigate}
            onOpenPlans={() => navigate("plans")}
          />
        )}

        {route.view === "class-schedule" && (
          <ScheduleBuilderView
            classInfo={activeClassInfo}
            subjects={activeClassSubjects}
            access={access}
            onOpenPlans={() => navigate("plans")}
            onBack={() => navigate(activeClassInfo.id)}
          />
        )}

        {route.view === "subject-hub" && (
          <SubjectHubView
            key={`${activeSubject.key}-${route.initialTab || "tests"}`}
            classInfo={activeClassInfo}
            subject={activeSubject}
            initialTab={route.initialTab}
            access={access}
            onNavigate={navigate}
            onOpenPaper={handleOpenPaper}
            onOpenPlans={() => navigate("plans")}
          />
        )}

        {route.view === "custom-make" && (
          <CustomTestBuilderView
            classInfo={activeClassInfo}
            subject={activeSubject}
            access={access}
            onOpenPaper={handleOpenPaper}
            onOpenPlans={() => navigate("plans")}
            onBack={() => navigate(activeSubject.key)}
          />
        )}

        {route.view === "mcq-bank" && (
          <McqBankView
            classInfo={activeClassInfo}
            subject={activeSubject}
            access={access}
            onOpenPaper={handleOpenPaper}
            onOpenPlans={() => navigate("plans")}
            onBack={() => navigate(activeSubject.key)}
          />
        )}

        {route.view === "paper" && (
          <PaperViewerView
            paper={activePaper}
            client={client}
            access={access}
            onOpenPlans={() => navigate("plans")}
            onBack={() => navigate(breadcrumb.backHash)}
          />
        )}

        {route.view === "plans" && <PlansView onNavigate={navigate} />}
      </main>

      <TestSeriesFooterAndChat onNavigate={navigate} />
    </div>
  );
}

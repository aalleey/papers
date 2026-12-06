import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Question } from "@/lib/types";
import type { PaperBlueprintSnapshot } from "@/lib/board-blueprints";

export interface SharedPaperRecord {
  id: string;
  shareCode: string;
  clientId: string;
  sharedByName: string;
  title: string;
  institution: string;
  subject: string;
  className: string;
  syllabus: string;
  languageMode: "Bilingual" | "English" | "Urdu";
  headerStyle: "style1" | "style2";
  timeDuration: string;
  totalMarks: number;
  paperVersion: "A" | "B" | "C" | "D";
  questions: Question[];
  boardBlueprint: PaperBlueprintSnapshot | null;
  allowClone: boolean;
  viewsCount: number;
  createdAt: string;
}

interface LocalSharedPapersStore {
  papers: SharedPaperRecord[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "shared-papers.json");
const TMP_FILE = path.join(os.tmpdir(), "paperwala-shared-papers.json");

const globalForSharedPapers = globalThis as unknown as {
  __pmSharedPapersStore?: LocalSharedPapersStore;
};

function readDiskStore(): LocalSharedPapersStore {
  if (globalForSharedPapers.__pmSharedPapersStore) {
    return globalForSharedPapers.__pmSharedPapersStore;
  }
  for (const filePath of [DATA_FILE, TMP_FILE]) {
    try {
      if (fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
        const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8");
        const parsed = JSON.parse(raw) as Partial<LocalSharedPapersStore>;
        if (parsed && Array.isArray(parsed.papers)) {
          const store: LocalSharedPapersStore = { papers: parsed.papers };
          globalForSharedPapers.__pmSharedPapersStore = store;
          return store;
        }
      }
    } catch {
      // try next path
    }
  }
  const empty: LocalSharedPapersStore = { papers: [] };
  globalForSharedPapers.__pmSharedPapersStore = empty;
  return empty;
}

function writeDiskStore(store: LocalSharedPapersStore): void {
  globalForSharedPapers.__pmSharedPapersStore = store;
  const serialized = JSON.stringify(store, null, 2);
  for (const [dir, filePath] of [
    [DATA_DIR, DATA_FILE],
    [os.tmpdir(), TMP_FILE],
  ] as const) {
    try {
      if (!fs.existsSync(/*turbopackIgnore: true*/ dir)) {
        fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
      }
      fs.writeFileSync(/*turbopackIgnore: true*/ filePath, serialized, "utf8");
      return;
    } catch {
      // try next path
    }
  }
}

function generateShareCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "PWS-";
  for (let i = 0; i < 6; i++) {
    code += chars[crypto.randomInt(0, chars.length)];
  }
  return code;
}

interface RawSharedPaperRow {
  id: string;
  share_code: string;
  client_id: string;
  shared_by_name: string;
  title: string;
  institution: string;
  subject: string;
  class_name: string;
  syllabus: string;
  language_mode: "Bilingual" | "English" | "Urdu";
  header_style: "style1" | "style2";
  time_duration: string;
  total_marks: number;
  paper_version: "A" | "B" | "C" | "D";
  questions: Question[];
  board_blueprint: PaperBlueprintSnapshot | null;
  allow_clone: boolean;
  views_count: number;
  created_at: string;
}

function mapRow(row: RawSharedPaperRow): SharedPaperRecord {
  return {
    id: row.id,
    shareCode: row.share_code,
    clientId: row.client_id,
    sharedByName: row.shared_by_name || "Educator",
    title: row.title,
    institution: row.institution || "",
    subject: row.subject || "General",
    className: row.class_name || "",
    syllabus: row.syllabus || "",
    languageMode: row.language_mode || "Bilingual",
    headerStyle: row.header_style === "style2" ? "style2" : "style1",
    timeDuration: row.time_duration || "2:00 hrs",
    totalMarks: Number(row.total_marks) || 0,
    paperVersion: (["A", "B", "C", "D"].includes(row.paper_version)
      ? row.paper_version
      : "A") as "A" | "B" | "C" | "D",
    questions: Array.isArray(row.questions) ? row.questions : [],
    boardBlueprint: row.board_blueprint || null,
    allowClone: row.allow_clone !== false,
    viewsCount: Number(row.views_count) || 0,
    createdAt: row.created_at,
  };
}

export const sharedPapersDb = {
  async createSharedPaper(input: {
    clientId: string;
    sharedByName: string;
    title: string;
    institution: string;
    subject: string;
    className: string;
    syllabus: string;
    languageMode: "Bilingual" | "English" | "Urdu";
    headerStyle: "style1" | "style2";
    timeDuration: string;
    totalMarks: number;
    paperVersion: "A" | "B" | "C" | "D";
    questions: Question[];
    boardBlueprint: PaperBlueprintSnapshot | null;
    allowClone: boolean;
  }): Promise<SharedPaperRecord> {
    const id = crypto.randomUUID();
    const shareCode = generateShareCode();
    const createdAt = new Date().toISOString();

    const admin = createAdminSupabaseClient();
    if (admin) {
      const { data, error } = await admin
        .from("shared_papers")
        .insert({
          id,
          share_code: shareCode,
          client_id: input.clientId,
          shared_by_name: input.sharedByName,
          title: input.title,
          institution: input.institution,
          subject: input.subject,
          class_name: input.className,
          syllabus: input.syllabus,
          language_mode: input.languageMode,
          header_style: input.headerStyle,
          time_duration: input.timeDuration,
          total_marks: input.totalMarks,
          paper_version: input.paperVersion,
          questions: input.questions,
          board_blueprint: input.boardBlueprint,
          allow_clone: input.allowClone,
          views_count: 0,
          created_at: createdAt,
        })
        .select("*")
        .single();

      if (!error && data) {
        return mapRow(data as RawSharedPaperRow);
      }
    }

    const store = readDiskStore();
    const record: SharedPaperRecord = {
      id,
      shareCode,
      ...input,
      viewsCount: 0,
      createdAt,
    };
    store.papers.unshift(record);
    writeDiskStore(store);
    return record;
  },

  async getSharedPaperByCode(shareCode: string): Promise<SharedPaperRecord | null> {
    const normalized = shareCode.trim().toUpperCase();
    const admin = createAdminSupabaseClient();
    if (admin) {
      const { data, error } = await admin
        .from("shared_papers")
        .select("*")
        .eq("share_code", normalized)
        .maybeSingle();

      if (!error && data) {
        const mapped = mapRow(data as RawSharedPaperRow);
        const nextViews = mapped.viewsCount + 1;
        await admin
          .from("shared_papers")
          .update({ views_count: nextViews })
          .eq("id", mapped.id);
        return { ...mapped, viewsCount: nextViews };
      }
    }

    const store = readDiskStore();
    const idx = store.papers.findIndex((p) => p.shareCode.toUpperCase() === normalized);
    if (idx === -1) return null;
    store.papers[idx] = {
      ...store.papers[idx],
      viewsCount: (store.papers[idx].viewsCount || 0) + 1,
    };
    writeDiskStore(store);
    return store.papers[idx];
  },

  async listSharedPapersByClient(clientId: string): Promise<SharedPaperRecord[]> {
    const admin = createAdminSupabaseClient();
    if (admin) {
      const { data, error } = await admin
        .from("shared_papers")
        .select("*")
        .eq("client_id", clientId)
        .order("created_at", { ascending: false });

      if (!error && data) {
        return (data as RawSharedPaperRow[]).map(mapRow);
      }
    }

    const store = readDiskStore();
    return store.papers.filter((p) => p.clientId === clientId);
  },

  async deleteSharedPaper(
    shareCode: string,
    clientId: string,
    isAdmin = false
  ): Promise<boolean> {
    const normalized = shareCode.trim().toUpperCase();
    const admin = createAdminSupabaseClient();
    if (admin) {
      let query = admin.from("shared_papers").delete().eq("share_code", normalized);
      if (!isAdmin) {
        query = query.eq("client_id", clientId);
      }
      const { error, count } = await query;
      if (!error && (count === null || count > 0)) {
        return true;
      }
    }

    const store = readDiskStore();
    const exists = store.papers.some(
      (p) => p.shareCode.toUpperCase() === normalized && (isAdmin || p.clientId === clientId)
    );
    if (!exists) return false;
    store.papers = store.papers.filter(
      (p) => !(p.shareCode.toUpperCase() === normalized && (isAdmin || p.clientId === clientId))
    );
    writeDiskStore(store);
    return true;
  },
};

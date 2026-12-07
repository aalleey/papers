import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  type AdminPermissionKey,
  isSuperAdminIdentifier,
  normalizePakPhone,
  sanitizeAdminPermissions,
} from "@/lib/admin-permissions";

export interface SubAdminRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  password: string;
  permissions: AdminPermissionKey[];
  isActive: boolean;
  notes?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  createdBy?: string | null;
  lastLoginAt?: string | null;
}

const SUBADMIN_STORE_ID = "__system_subadmins_store__";
const SUBADMIN_STORE_ENV = "subadmins_store";
const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "subadmins.json");
const TMP_FILE = path.join(os.tmpdir(), "paperwala-subadmins.json");

const globalForSubAdmins = globalThis as unknown as {
  __pwSubAdminsCache?: SubAdminRecord[];
};

function readDiskSubAdmins(): SubAdminRecord[] | null {
  for (const filePath of [DATA_FILE, TMP_FILE]) {
    try {
      if (fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
        const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed as SubAdminRecord[];
        }
      }
    } catch {
      // try next fallback path
    }
  }
  return null;
}

function writeDiskSubAdmins(records: SubAdminRecord[]): void {
  const serialized = JSON.stringify(records, null, 2);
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
      // try next writable location
    }
  }
}

async function readStore(): Promise<SubAdminRecord[]> {
  try {
    const supabase = createAdminSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("clients")
        .select("subscription")
        .eq("id", SUBADMIN_STORE_ID)
        .maybeSingle();

      if (!error && data?.subscription && typeof data.subscription === "object") {
        const sub = data.subscription as Record<string, unknown>;
        if (Array.isArray(sub.subadmins)) {
          const list = sub.subadmins as SubAdminRecord[];
          globalForSubAdmins.__pwSubAdminsCache = list;
          writeDiskSubAdmins(list);
          return list;
        }
      }
    }
  } catch {
    // Fall back to cache/disk
  }

  if (globalForSubAdmins.__pwSubAdminsCache) {
    return globalForSubAdmins.__pwSubAdminsCache;
  }

  const disk = readDiskSubAdmins();
  if (disk) {
    globalForSubAdmins.__pwSubAdminsCache = disk;
    return disk;
  }

  return [];
}

async function writeStore(records: SubAdminRecord[]): Promise<void> {
  globalForSubAdmins.__pwSubAdminsCache = records;
  writeDiskSubAdmins(records);

  try {
    const supabase = createAdminSupabaseClient();
    if (supabase) {
      await supabase.from("clients").upsert(
        {
          id: SUBADMIN_STORE_ID,
          email: "subadmins-store@paperwala.internal",
          full_name: "Sub-Admins Store",
          role: "system",
          environment: SUBADMIN_STORE_ENV,
          subscription: { subadmins: records },
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
    }
  } catch (err) {
    console.warn("Failed to persist subadmins store to Supabase:", err);
  }
}

export async function listSubAdmins(): Promise<SubAdminRecord[]> {
  const list = await readStore();
  return [...list].sort(
    (a, b) => Date.parse(b.createdAt || "") - Date.parse(a.createdAt || "")
  );
}

export async function getSubAdminById(id: string): Promise<SubAdminRecord | null> {
  const list = await readStore();
  return list.find((s) => s.id === id) || null;
}

export async function findSubAdminByIdentifier(
  identifier: string
): Promise<SubAdminRecord | null> {
  const clean = (identifier || "").trim().toLowerCase();
  if (!clean) return null;

  const list = await readStore();
  const phoneDigits = !clean.includes("@") ? normalizePakPhone(clean) : "";

  return (
    list.find((s) => {
      if (s.email.toLowerCase() === clean) return true;
      if (phoneDigits && s.phone && normalizePakPhone(s.phone) === phoneDigits) {
        return true;
      }
      return false;
    }) || null
  );
}

export async function verifySubAdminCredentials(
  identifier: string,
  password: string
): Promise<SubAdminRecord | null> {
  const match = await findSubAdminByIdentifier(identifier);
  if (!match || !match.isActive) return null;
  if (match.password !== password) return null;

  // Record lastLoginAt
  const list = await readStore();
  const idx = list.findIndex((s) => s.id === match.id);
  const nowIso = new Date().toISOString();
  if (idx >= 0) {
    list[idx] = { ...list[idx], lastLoginAt: nowIso };
    await writeStore(list);
    return list[idx];
  }
  return { ...match, lastLoginAt: nowIso };
}

export async function createSubAdmin(input: {
  fullName: string;
  email: string;
  phone?: string | null;
  password: string;
  permissions: AdminPermissionKey[];
  notes?: string | null;
  createdBy?: string | null;
}): Promise<SubAdminRecord> {
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanPhone = input.phone ? normalizePakPhone(input.phone) : null;

  if (isSuperAdminIdentifier(cleanEmail) || (cleanPhone && isSuperAdminIdentifier(cleanPhone))) {
    throw new Error("This email or phone belongs to the Super Admin.");
  }

  const list = await readStore();
  const duplicate = list.find(
    (s) =>
      s.email.toLowerCase() === cleanEmail ||
      (cleanPhone && s.phone && normalizePakPhone(s.phone) === cleanPhone)
  );
  if (duplicate) {
    throw new Error("A sub-admin with this email or mobile number already exists.");
  }

  const perms = sanitizeAdminPermissions(input.permissions);
  if (perms.length === 0) {
    throw new Error("Please assign at least 1 admin permission to the sub-admin.");
  }

  const nowIso = new Date().toISOString();
  const record: SubAdminRecord = {
    id: `subadmin-${crypto.randomUUID().slice(0, 8)}`,
    fullName: input.fullName.trim(),
    email: cleanEmail,
    phone: cleanPhone || null,
    password: input.password,
    permissions: perms,
    isActive: true,
    notes: input.notes?.trim() || null,
    createdAt: nowIso,
    updatedAt: nowIso,
    createdBy: input.createdBy || null,
    lastLoginAt: null,
  };

  list.unshift(record);
  await writeStore(list);
  return record;
}

export async function updateSubAdmin(
  id: string,
  updates: Partial<{
    fullName: string;
    email: string;
    phone: string | null;
    password: string;
    permissions: AdminPermissionKey[];
    isActive: boolean;
    notes: string | null;
  }>
): Promise<SubAdminRecord | null> {
  const list = await readStore();
  const idx = list.findIndex((s) => s.id === id);
  if (idx === -1) return null;

  const current = list[idx];
  const nextEmail = updates.email !== undefined ? updates.email.trim().toLowerCase() : current.email;
  const nextPhone =
    updates.phone !== undefined
      ? updates.phone
        ? normalizePakPhone(updates.phone)
        : null
      : current.phone;

  if (isSuperAdminIdentifier(nextEmail) || (nextPhone && isSuperAdminIdentifier(nextPhone))) {
    throw new Error("Cannot assign Super Admin email or phone to a sub-admin.");
  }

  const conflict = list.find(
    (s) =>
      s.id !== id &&
      (s.email.toLowerCase() === nextEmail ||
        (nextPhone && s.phone && normalizePakPhone(s.phone) === nextPhone))
  );
  if (conflict) {
    throw new Error("Another sub-admin already uses this email or mobile number.");
  }

  const nextPerms =
    updates.permissions !== undefined
      ? sanitizeAdminPermissions(updates.permissions)
      : current.permissions;
  if (nextPerms.length === 0) {
    throw new Error("Sub-admin must retain at least 1 admin permission.");
  }

  const updated: SubAdminRecord = {
    ...current,
    fullName: updates.fullName !== undefined ? updates.fullName.trim() : current.fullName,
    email: nextEmail,
    phone: nextPhone,
    password:
      updates.password !== undefined && updates.password.trim()
        ? updates.password
        : current.password,
    permissions: nextPerms,
    isActive: updates.isActive !== undefined ? Boolean(updates.isActive) : current.isActive,
    notes: updates.notes !== undefined ? updates.notes?.trim() || null : current.notes,
    updatedAt: new Date().toISOString(),
  };

  list[idx] = updated;
  await writeStore(list);
  return updated;
}

export async function deleteSubAdmin(id: string): Promise<boolean> {
  const list = await readStore();
  const next = list.filter((s) => s.id !== id);
  if (next.length === list.length) return false;
  await writeStore(next);
  return true;
}

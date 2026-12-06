import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  MONETIZATION_MODE,
  isPaywallEnabled,
  parseMonetizationMode,
  type MonetizationMode,
} from "@/lib/monetization";

export interface MonetizationSettings {
  mode: MonetizationMode;
  updatedAt: string | null;
  updatedBy: string | null;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "site-settings.json");
const TMP_FILE = path.join(os.tmpdir(), "paperwala-site-settings.json");
const CACHE_TTL_MS = 5000;

const globalForSiteSettings = globalThis as unknown as {
  __pwMonetizationCache?: {
    settings: MonetizationSettings;
    expiresAt: number;
  };
};

function readDiskSettings(): MonetizationSettings | null {
  for (const filePath of [DATA_FILE, TMP_FILE]) {
    try {
      if (fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
        const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8");
        const parsed = JSON.parse(raw) as Partial<MonetizationSettings>;
        if (parsed && typeof parsed.mode === "string") {
          return {
            mode: parseMonetizationMode(parsed.mode),
            updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
            updatedBy: typeof parsed.updatedBy === "string" ? parsed.updatedBy : null,
          };
        }
      }
    } catch {
      // try next fallback path
    }
  }
  return null;
}

function writeDiskSettings(settings: MonetizationSettings): void {
  const serialized = JSON.stringify(settings, null, 2);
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

const SETTINGS_CLIENT_ID = "__system_site_settings__";
const SETTINGS_CLIENT_ENV = "system_settings";

export async function getMonetizationSettings(): Promise<MonetizationSettings> {
  const now = Date.now();
  const cached = globalForSiteSettings.__pwMonetizationCache;
  if (cached && cached.expiresAt > now) {
    return cached.settings;
  }

  try {
    const supabase = createAdminSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("site_settings")
        .select("value, updated_at, updated_by")
        .eq("key", "monetization")
        .maybeSingle();

      if (!error && data?.value && typeof data.value === "object") {
        const val = data.value as Record<string, unknown>;
        if (typeof val.mode === "string") {
          const settings: MonetizationSettings = {
            mode: parseMonetizationMode(val.mode),
            updatedAt: typeof data.updated_at === "string" ? data.updated_at : null,
            updatedBy: typeof data.updated_by === "string" ? data.updated_by : null,
          };
          globalForSiteSettings.__pwMonetizationCache = {
            settings,
            expiresAt: now + CACHE_TTL_MS,
          };
          return settings;
        }
      }

      // Fallback: check reserved system row in public.clients if site_settings table is not migrated yet
      const { data: clientRow, error: clientErr } = await supabase
        .from("clients")
        .select("subscription, updated_at")
        .eq("id", SETTINGS_CLIENT_ID)
        .maybeSingle();

      if (!clientErr && clientRow?.subscription && typeof clientRow.subscription === "object") {
        const sub = clientRow.subscription as Record<string, unknown>;
        const mon = sub.monetization as Record<string, unknown> | undefined;
        if (mon && typeof mon.mode === "string") {
          const settings: MonetizationSettings = {
            mode: parseMonetizationMode(mon.mode),
            updatedAt: typeof mon.updatedAt === "string" ? mon.updatedAt : (typeof clientRow.updated_at === "string" ? clientRow.updated_at : null),
            updatedBy: typeof mon.updatedBy === "string" ? mon.updatedBy : null,
          };
          globalForSiteSettings.__pwMonetizationCache = {
            settings,
            expiresAt: now + CACHE_TTL_MS,
          };
          return settings;
        }
      }
    }
  } catch {
    // Fall back to local disk or env default
  }

  const diskSettings = readDiskSettings();
  const resolved: MonetizationSettings = diskSettings || {
    mode: MONETIZATION_MODE,
    updatedAt: null,
    updatedBy: null,
  };

  globalForSiteSettings.__pwMonetizationCache = {
    settings: resolved,
    expiresAt: now + CACHE_TTL_MS,
  };
  return resolved;
}

export async function setMonetizationSettings(
  mode: MonetizationMode,
  updatedBy?: string | null
): Promise<MonetizationSettings> {
  const nowIso = new Date().toISOString();
  const settings: MonetizationSettings = {
    mode,
    updatedAt: nowIso,
    updatedBy: updatedBy || null,
  };

  try {
    const supabase = createAdminSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from("site_settings").upsert(
        {
          key: "monetization",
          value: { mode },
          updated_at: nowIso,
          updated_by: updatedBy || null,
        },
        { onConflict: "key" }
      );
      if (error) {
        console.warn("Supabase site_settings upsert fallback to clients store:", error.message);
        await supabase.from("clients").upsert(
          {
            id: SETTINGS_CLIENT_ID,
            email: "system-settings@paperwala.internal",
            full_name: "System Settings",
            role: "system",
            environment: SETTINGS_CLIENT_ENV,
            subscription: { monetization: settings },
            updated_at: nowIso,
          },
          { onConflict: "id" }
        );
      }
    }
  } catch (err) {
    console.warn("Failed to persist site_settings to Supabase, using local store:", err);
  }

  writeDiskSettings(settings);
  globalForSiteSettings.__pwMonetizationCache = {
    settings,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };

  return settings;
}

export async function isServerPaywallEnabled(): Promise<boolean> {
  const settings = await getMonetizationSettings();
  return isPaywallEnabled(settings.mode);
}

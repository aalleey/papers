import crypto from "crypto";
import { cookies } from "next/headers";
import { createServerSupabaseClient } from "./supabase/server";
import { ClientUser, SubscriptionPlanId, getPlanPermissions } from "./types";
import { db } from "./db";

export interface AuthUser {
  id: string;
  email: string;
  role: "admin" | "teacher";
  fullName?: string;
}

const ADMIN_COOKIE = "pm_admin_session";
const CLIENT_COOKIE = "pm_client_session";
const CLIENT_LAST_ACTIVE_COOKIE = "pm_client_last_active";

/** Auto-logout after 10 minutes of inactivity. */
export const SESSION_INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000;

export type SessionExpiredReason = "another_device" | "inactivity" | null;

export interface ClientSessionStatus {
  client: ClientUser | null;
  reason: SessionExpiredReason;
}

interface SerializedClientCookie extends ClientUser {
  sessionToken?: string;
  lastActiveAt?: number;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  // 1. Try Supabase session if Supabase is active
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session?.user) {
      // Check profile role from profiles table
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", session.user.id)
        .single();

      return {
        id: session.user.id,
        email: session.user.email || "",
        role: (profile?.role as "admin" | "teacher") || "teacher",
        fullName: profile?.full_name || "User",
      };
    }
  }

  // 2. Check local/dev admin cookie
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(ADMIN_COOKIE)?.value;
  if (sessionCookie) {
    try {
      const parsed = JSON.parse(sessionCookie);
      if (parsed && parsed.role === "admin") {
        return parsed as AuthUser;
      }
    } catch {
      // invalid cookie
    }
  }

  // 3. Check client cookie for default admin user
  const clientCookie = cookieStore.get(CLIENT_COOKIE)?.value;
  if (clientCookie) {
    try {
      const parsed = JSON.parse(clientCookie);
      if (parsed && parsed.email && parsed.email.toLowerCase() === "ali.khaliq50@gmail.com") {
        return {
          id: parsed.id || "admin-client-ali",
          email: parsed.email,
          role: "admin",
          fullName: parsed.fullName || "Ali Khaliq",
        };
      }
    } catch {
      // invalid cookie
    }
  }

  return null;
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user !== null && user.role === "admin";
}

export async function createAdminSession(email: string): Promise<AuthUser> {
  const isAli = email.toLowerCase() === "ali.khaliq50@gmail.com";
  const user: AuthUser = {
    id: isAli ? "admin-client-ali" : "admin-dev-user-0001",
    email,
    role: "admin",
    fullName: isAli ? "Ali Khaliq" : "System Administrator",
  };

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, JSON.stringify(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return user;
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
}

// =========================================================================
// CLIENT AUTHENTICATION & SUBSCRIPTION SESSION (SINGLE-DEVICE + 10-MIN IDLE)
// =========================================================================

// The paper template can embed a base64 logo, which would blow the 4KB cookie limit.
// Live data is always re-read from the DB in getCurrentClient, so strip it from the cookie.
function serializeClientCookie(user: ClientUser, sessionToken?: string, lastActiveAt?: number): string {
  const { paperTemplate: _omit, ...subscription } = user.subscription || ({} as ClientUser["subscription"]);
  return JSON.stringify({
    ...user,
    subscription,
    sessionToken: sessionToken || subscription.activeSessionToken || undefined,
    lastActiveAt: lastActiveAt || Date.now(),
  });
}

export async function getClientSessionStatus(options?: {
  touch?: boolean;
}): Promise<ClientSessionStatus> {
  const cookieStore = await cookies();
  const clientCookie = cookieStore.get(CLIENT_COOKIE)?.value;
  if (!clientCookie) {
    return { client: null, reason: null };
  }

  try {
    const parsed = JSON.parse(clientCookie) as SerializedClientCookie;
    if (!parsed || parsed.role !== "client") {
      return { client: null, reason: null };
    }

    // Query live database store to reflect any admin updates & active single-device token
    const live = (await db.getClientById(parsed.id)) || (await db.getClientByEmail(parsed.email));
    const effectiveClient = live || parsed;

    // 1. Strict single-device enforcement
    const dbSessionToken = live?.subscription?.activeSessionToken;
    if (dbSessionToken && parsed.sessionToken !== dbSessionToken) {
      return { client: null, reason: "another_device" };
    }

    // 2. Strict 10-minute inactivity timeout enforcement
    const lastActiveCookieRaw = cookieStore.get(CLIENT_LAST_ACTIVE_COOKIE)?.value;
    const cookieLastActiveMs = lastActiveCookieRaw ? Number(lastActiveCookieRaw) : NaN;
    const dbLastActiveMs = live?.subscription?.sessionLastActiveAt
      ? Date.parse(live.subscription.sessionLastActiveAt)
      : NaN;
    const parsedLastActiveMs = typeof parsed.lastActiveAt === "number" ? parsed.lastActiveAt : NaN;

    const validTimestamps = [cookieLastActiveMs, dbLastActiveMs, parsedLastActiveMs].filter(
      (t) => Number.isFinite(t) && t > 0
    );
    const lastActiveMs = validTimestamps.length > 0 ? Math.max(...validTimestamps) : NaN;

    if (Number.isFinite(lastActiveMs) && Date.now() - lastActiveMs > SESSION_INACTIVITY_TIMEOUT_MS) {
      return { client: null, reason: "inactivity" };
    }

    // 3. Optionally refresh activity timestamp when caller explicitly signals user interaction
    if (options?.touch) {
      const nowMs = Date.now();
      try {
        cookieStore.set(CLIENT_LAST_ACTIVE_COOKIE, String(nowMs), {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 30,
        });
      } catch {
        // Ignore if called in a read-only Server Component render context
      }

      // Throttle DB writes to once per 60 seconds
      if (live && (!Number.isFinite(dbLastActiveMs) || nowMs - dbLastActiveMs > 60_000)) {
        try {
          await db.updateClient(live.id, {
            subscription: {
              ...live.subscription,
              sessionLastActiveAt: new Date(nowMs).toISOString(),
            },
          });
        } catch {
          // Non-fatal
        }
      }
    }

    return { client: effectiveClient, reason: null };
  } catch {
    return { client: null, reason: null };
  }
}

export async function getCurrentClient(): Promise<ClientUser | null> {
  const { client } = await getClientSessionStatus();
  return client;
}

export async function createClientSession(clientData: {
  id?: string;
  email: string;
  fullName: string;
  academyName?: string | null;
  phone?: string | null;
  password?: string | null;
  planId?: SubscriptionPlanId;
  subscription?: Partial<ClientUser["subscription"]>;
  paymentSubmission?: ClientUser["paymentSubmission"];
  acquisition?: ClientUser["acquisition"];
  leadFollowUp?: ClientUser["leadFollowUp"];
  isVerified?: boolean;
}): Promise<ClientUser> {
  // Generate a brand-new single-device session token, immediately invalidating any prior device
  const sessionToken = crypto.randomUUID();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  // planId left undefined for existing clients so their stored plan is preserved
  const plan = clientData.planId;

  // Persist into central DB store with the new activeSessionToken & sessionLastActiveAt
  const user = await db.saveClient({
    id: clientData.id,
    email: clientData.email,
    fullName: clientData.fullName,
    academyName: clientData.academyName || "My Academy",
    phone: clientData.phone || null,
    password: clientData.password || null,
    planId: plan,
    subscription: {
      ...(clientData.subscription || {}),
      activeSessionToken: sessionToken,
      sessionLastActiveAt: nowIso,
    },
    paymentSubmission: clientData.paymentSubmission,
    acquisition: clientData.acquisition,
    leadFollowUp: clientData.leadFollowUp,
    isVerified: clientData.isVerified,
  });

  // Ensure DB record definitely has the new activeSessionToken (for existing clients where saveClient merges)
  const finalUser =
    user.subscription?.activeSessionToken === sessionToken
      ? user
      : (await db.updateClient(user.id, {
          subscription: {
            ...user.subscription,
            activeSessionToken: sessionToken,
            sessionLastActiveAt: nowIso,
          },
        })) || user;

  const cookieStore = await cookies();
  cookieStore.set(CLIENT_COOKIE, serializeClientCookie(finalUser, sessionToken, nowMs), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days (enforced by 10-min inactivity & single-device token)
  });

  cookieStore.set(CLIENT_LAST_ACTIVE_COOKIE, String(nowMs), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return finalUser;
}

export async function updateClientSubscription(planId: SubscriptionPlanId): Promise<ClientUser | null> {
  const current = await getCurrentClient();
  if (!current) return null;

  const newSub = {
    ...getPlanPermissions(planId),
    activeSessionToken: current.subscription?.activeSessionToken || null,
    sessionLastActiveAt: new Date().toISOString(),
  };
  const updated = await db.updateClient(current.id, {
    subscription: newSub,
  });

  const finalUser = updated || { ...current, subscription: newSub };

  const cookieStore = await cookies();
  cookieStore.set(
    CLIENT_COOKIE,
    serializeClientCookie(finalUser, finalUser.subscription?.activeSessionToken || undefined, Date.now()),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    }
  );

  return finalUser;
}

export async function clearClientSession(): Promise<void> {
  const cookieStore = await cookies();
  const clientCookie = cookieStore.get(CLIENT_COOKIE)?.value;

  // Revoke server-side activeSessionToken if it matches this device's cookie
  if (clientCookie) {
    try {
      const parsed = JSON.parse(clientCookie) as SerializedClientCookie;
      if (parsed?.id && parsed?.sessionToken) {
        const live = await db.getClientById(parsed.id);
        if (live && live.subscription?.activeSessionToken === parsed.sessionToken) {
          await db.updateClient(live.id, {
            subscription: {
              ...live.subscription,
              activeSessionToken: null,
            },
          });
        }
      }
    } catch {
      // ignore cookie parse or DB errors during logout
    }
  }

  cookieStore.delete(CLIENT_COOKIE);
  cookieStore.delete(CLIENT_LAST_ACTIVE_COOKIE);
}

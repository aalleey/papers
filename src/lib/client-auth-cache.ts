"use client";

import type { ClientUser } from "@/lib/types";

interface ClientMeResponse {
  client: ClientUser | null;
}

const CACHE_TTL_MS = 15_000;

let cachedData: ClientMeResponse | null = null;
let cachedAt = 0;
let inflightPromise: Promise<ClientMeResponse> | null = null;
let generation = 0;
let listenerAttached = false;

function ensureAuthListener() {
  if (listenerAttached || typeof window === "undefined") return;
  listenerAttached = true;
  window.addEventListener("pw-auth-changed", () => {
    invalidateClientMeCache();
  });
}

// Register eagerly on the client so cache invalidation always runs before
// component-level pw-auth-changed listeners call fetchClientMe().
ensureAuthListener();

export function invalidateClientMeCache(): void {
  generation += 1;
  cachedData = null;
  cachedAt = 0;
  inflightPromise = null;
}

export async function fetchClientMe(options?: {
  force?: boolean;
}): Promise<ClientMeResponse> {
  ensureAuthListener();

  const force = options?.force === true;
  const now = Date.now();

  if (!force && cachedData !== null && now - cachedAt < CACHE_TTL_MS) {
    return cachedData;
  }

  if (!force && inflightPromise) {
    return inflightPromise;
  }

  const reqGen = generation;
  const promise = fetch("/api/auth/client/me", { cache: "no-store" })
    .then(async (res): Promise<{ data: ClientMeResponse; cacheable: boolean }> => {
      if (res.status === 401 || res.status === 403) {
        return { data: { client: null }, cacheable: true };
      }
      if (!res.ok) {
        return { data: { client: null }, cacheable: false };
      }
      const json = await res.json();
      return { data: { client: json?.client ?? null }, cacheable: true };
    })
    .catch((): { data: ClientMeResponse; cacheable: false } => ({
      data: { client: null },
      cacheable: false,
    }))
    .then(({ data, cacheable }) => {
      if (cacheable && reqGen === generation) {
        cachedData = data;
        cachedAt = Date.now();
      }
      return data;
    })
    .finally(() => {
      if (inflightPromise === promise) {
        inflightPromise = null;
      }
    });

  inflightPromise = promise;
  return promise;
}

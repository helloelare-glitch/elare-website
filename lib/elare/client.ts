"use client";

import { supabase } from "@/lib/supabase";

export async function authHeaders(): Promise<Record<string, string>> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token
    ? { Authorization: `Bearer ${session.access_token}` }
    : {};
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  const headers = {
    "Content-Type": "application/json",
    ...(await authHeaders()),
    ...(init.headers || {}),
  };
  const res = await fetch(path, { ...init, headers });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  return { ok: res.ok, status: res.status, data };
}

export const TIER_HINT_KEY = "elare-tier-hint";

export function rememberTierHint(tier: string) {
  try {
    if (tier === "elite" || tier === "premier") {
      localStorage.setItem(TIER_HINT_KEY, tier);
    } else {
      localStorage.removeItem(TIER_HINT_KEY);
    }
  } catch {
    /* storage unavailable */
  }
}

export function readTierHint(): string | null {
  try {
    return localStorage.getItem(TIER_HINT_KEY);
  } catch {
    return null;
  }
}

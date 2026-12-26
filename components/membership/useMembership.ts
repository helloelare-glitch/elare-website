"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, readTierHint, rememberTierHint } from "@/lib/elare/client";
import type { MembershipTier } from "@/lib/elare/domain";

export type Membership = {
  tier: MembershipTier;
  label: string;
  registeredCount: number;
  toNextTier: number | null;
  customerId: string | null;
  fullName: string | null;
  role: string;
  history: { from_tier: string | null; to_tier: string; registered_count: number; created_at: string }[];
};

/**
 * Loads the signed-in customer's membership from the server.
 * Before login (e.g. on the login page) the tier cannot be known, so we fall
 * back to a non-sensitive hint stored from the previous session purely for
 * theming. All real permissions are re-checked on the server.
 */
export function useMembership() {
  const { user, loading: authLoading } = useAuth();
  const [membership, setMembership] = useState<Membership | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const hintTier = useSyncExternalStore(
    () => () => {},
    () => readTierHint(),
    () => null
  );
  const loading = authLoading || (!!user && loadedFor !== user.id);

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;
    (async () => {
      const { ok, data } = await apiFetch<{ membership: Membership }>(
        "/api/me/membership"
      );
      if (cancelled) return;
      if (ok && data.membership) {
        setMembership(data.membership);
        rememberTierHint(data.membership.tier);
      }
      setLoadedFor(user.id);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const tier: MembershipTier =
    membership?.tier ??
    (hintTier === "elite" || hintTier === "premier" ? hintTier : "regular");
  const isVip = tier === "elite" || tier === "premier";
  return { membership, loading, tier, isVip, user };
}

/** Deep purple + elegant gold + black VIP surface classes. */
export const vipPageClass =
  "bg-[#12071f] text-white bg-[radial-gradient(circle_at_top,rgba(88,28,135,0.45),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(212,175,55,0.12),transparent_40%),#0a0514]";
export const vipCardClass =
  "border-[#d4af37]/40 bg-[#1d0b33] shadow-[0_20px_60px_rgba(0,0,0,.55)]";

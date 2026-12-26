"use client";

import { Crown, Gem, User } from "lucide-react";
import { TIER_LABELS, type MembershipTier } from "@/lib/elare/domain";

export default function MembershipBadge({
  tier,
  count,
}: {
  tier: MembershipTier;
  count?: number;
}) {
  const Icon = tier === "premier" ? Crown : tier === "elite" ? Gem : User;
  const styles =
    tier === "regular"
      ? "border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37]"
      : "border-[#d4af37] bg-[#2a0a4a] text-[#f3d27a] shadow-[0_0_18px_rgba(212,175,55,.25)]";
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] ${styles}`}
    >
      <Icon size={14} aria-hidden />
      {TIER_LABELS[tier]}
      {typeof count === "number" ? (
        <span className="normal-case tracking-normal opacity-80">
          · {count} registered
        </span>
      ) : null}
    </span>
  );
}

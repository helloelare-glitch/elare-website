"use client";

import Link from "next/link";
import { Crown, Gem, Loader2, Sparkles, Truck, User } from "lucide-react";
import { useMembership, vipCardClass, vipPageClass } from "@/components/membership/useMembership";
import MembershipBadge from "@/components/membership/MembershipBadge";
import { TIER_LABELS } from "@/lib/elare/domain";

const TIERS = [
  {
    tier: "regular" as const,
    range: "0–4 registered products",
    icon: User,
    benefits: ["Standard shopping experience", "Normal product availability", "Standard checkout"],
  },
  {
    tier: "elite" as const,
    range: "5–10 registered products",
    icon: Gem,
    benefits: [
      "Elite membership badge & VIP theme",
      "Early access to selected collections",
      "Priority access to selected offers",
      "Exclusive member benefits",
    ],
  },
  {
    tier: "premier" as const,
    range: "11+ registered products",
    icon: Crown,
    benefits: [
      "Premier badge & highest-priority VIP theme",
      "Priority access to new collections (before Elite where configured)",
      "Early access to sales & exclusive offers",
      "Priority customer support",
      "All Elite benefits",
    ],
  },
];

export default function MembershipPage() {
  const { membership, loading, tier, isVip, user } = useMembership();
  const count = membership?.registeredCount ?? 0;
  const progress = Math.min(100, (count / 11) * 100);

  return (
    <main className={`min-h-screen text-white ${isVip ? vipPageClass : "bg-[#0F0F0F]"}`}>
      <section className="mx-auto max-w-6xl px-5 py-10 sm:py-16">
        <p className="text-xs uppercase tracking-[0.4em] text-[#D4AF37]">ElAre Membership</p>
        <h1 className="mt-3 text-4xl sm:text-6xl" style={{ fontFamily: "var(--font-heading)" }}>
          {isVip ? "Your VIP Membership" : "Membership"}
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-gray-300">
          Your membership upgrades automatically when you register genuine
          ElAre products by scanning the QR code on each tag. No forms, no
          manual upgrades — 5 registered pieces make you Elite, 11 make you
          Premier.
        </p>

        {loading ? (
          <div className="mt-14 flex justify-center">
            <Loader2 className="animate-spin text-[#D4AF37]" size={34} />
          </div>
        ) : !user ? (
          <div className="mt-10 rounded-3xl border border-[#2A2A2A] bg-[#151515] p-8 text-center">
            <p className="text-gray-300">Log in to see your membership, Customer ID and progress.</p>
            <Link href="/login?redirect=%2Fmembership" className="mt-6 inline-block rounded-full bg-[#D4AF37] px-7 py-3 font-semibold text-black">
              Log in
            </Link>
          </div>
        ) : (
          <div className={`mt-10 rounded-[28px] border p-6 sm:p-8 ${isVip ? vipCardClass : "border-[#2A2A2A] bg-[#151515]"}`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <MembershipBadge tier={tier} count={count} />
                <h2 className="mt-4 text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
                  {membership?.fullName || "ElAre Member"}
                </h2>
                <p className="mt-1 text-sm text-gray-300">
                  Customer ID:{" "}
                  <span className="font-semibold tracking-widest text-white">
                    {membership?.customerId || "—"}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-semibold text-[#D4AF37]">{count}</p>
                <p className="text-xs uppercase tracking-widest text-gray-400">Registered products</p>
              </div>
            </div>
            <div className="mt-7 h-2 overflow-hidden rounded-full bg-black/50" role="progressbar" aria-valuenow={count} aria-valuemin={0} aria-valuemax={11} aria-label="Progress to Premier">
              <div className="h-full rounded-full bg-[#D4AF37]" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-3 text-sm text-gray-300">
              {membership?.toNextTier
                ? `Register ${membership.toNextTier} more ${membership.toNextTier === 1 ? "product" : "products"} to reach ${tier === "regular" ? "Elite" : "Premier"}.`
                : "You are at the highest ElAre membership tier. Thank you!"}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/register" className="rounded-full bg-[#D4AF37] px-6 py-3 font-semibold text-black">
                Register a product
              </Link>
              <Link href="/registered-products" className="rounded-full border border-[#D4AF37]/60 px-6 py-3 font-semibold text-[#D4AF37]">
                My Registered Products
              </Link>
              {isVip ? (
                <Link href="/early-access" className="rounded-full border border-[#d4af37] bg-[#2a0a4a] px-6 py-3 font-semibold text-[#f3d27a]">
                  Early Access & Offers
                </Link>
              ) : null}
            </div>
            {membership?.history?.length ? (
              <div className="mt-8 border-t border-white/10 pt-5">
                <h3 className="text-sm uppercase tracking-widest text-gray-400">Membership history</h3>
                <ul className="mt-3 space-y-2 text-sm text-gray-300">
                  {membership.history.map((h, i) => (
                    <li key={i}>
                      {h.from_tier ? `${TIER_LABELS[h.from_tier as keyof typeof TIER_LABELS] || h.from_tier} → ` : ""}
                      {TIER_LABELS[h.to_tier as keyof typeof TIER_LABELS] || h.to_tier} · {h.registered_count} registered ·{" "}
                      {new Date(h.created_at).toLocaleDateString("en-IN")}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        )}

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {TIERS.map(({ tier: t, range, icon: Icon, benefits }) => (
            <article
              key={t}
              className={`rounded-3xl border p-6 ${
                t === "regular"
                  ? "border-[#262626] bg-[#151515]"
                  : "border-[#d4af37]/40 bg-[#1d0b33]"
              } ${tier === t && user ? "ring-2 ring-[#D4AF37]" : ""}`}
            >
              <Icon className="text-[#D4AF37]" size={28} aria-hidden />
              <h2 className="mt-4 text-2xl" style={{ fontFamily: "var(--font-heading)" }}>
                {TIER_LABELS[t]}
              </h2>
              <p className="mt-1 text-sm text-gray-400">{range}</p>
              <ul className="mt-4 space-y-2 text-sm leading-6 text-gray-300">
                {benefits.map((b) => (
                  <li key={b} className="flex gap-2">
                    <Sparkles size={15} className="mt-1 shrink-0 text-[#D4AF37]" aria-hidden />
                    {b}
                  </li>
                ))}
              </ul>
              {t === "premier" ? (
                <p className="mt-4 flex items-center gap-2 text-sm text-[#f3d27a]">
                  <Truck size={16} aria-hidden /> Priority support & first access
                </p>
              ) : null}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

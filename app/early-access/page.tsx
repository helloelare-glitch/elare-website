"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Crown, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/elare/client";
import { useMembership, vipPageClass } from "@/components/membership/useMembership";
import MembershipBadge from "@/components/membership/MembershipBadge";
import { useCart } from "@/context/CartContext";
import { discountedPrice, TIER_LABELS } from "@/lib/elare/domain";

type EarlyItem = {
  id: string;
  starts_at: string;
  ends_at: string;
  eligible_tiers: string[];
  discount_percent: number;
  premier_priority_hours: number;
  allowed: boolean;
  reason: string;
  effectiveDiscountPercent: number;
  products: {
    id: number;
    title: string;
    slug: string;
    images: string[];
    price: number;
    discount_price: number;
    sizes: string[];
    stock: number;
  } | null;
};

export default function EarlyAccessPage() {
  const { membership, tier, isVip, user } = useMembership();
  const { addToCart } = useCart();
  const [items, setItems] = useState<EarlyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await apiFetch<{ earlyAccess: EarlyItem[]; configured: boolean }>(
        "/api/early-access"
      );
      setItems(data.earlyAccess || []);
      setConfigured(data.configured !== false);
      setLoading(false);
    })();
  }, [user]);

  return (
    <main className={`min-h-screen text-white ${isVip ? vipPageClass : "bg-[#0F0F0F]"}`}>
      <section className="mx-auto max-w-6xl px-5 py-10 sm:py-16">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.4em] text-[#D4AF37]">
          <Crown size={16} aria-hidden /> Elite & Premier
        </p>
        <h1 className="mt-3 text-4xl sm:text-6xl" style={{ fontFamily: "var(--font-heading)" }}>
          Early Access & Exclusive Offers
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <MembershipBadge tier={tier} count={membership?.registeredCount} />
          {!isVip ? (
            <p className="text-sm text-gray-300">
              Register 5 ElAre products to unlock Elite early access.{" "}
              <Link href="/membership" className="font-semibold text-[#D4AF37] underline">
                See membership
              </Link>
            </p>
          ) : (
            <p className="text-sm text-[#f3d27a]">
              Welcome to your VIP preview. Premier members get priority where
              a priority window is configured.
            </p>
          )}
        </div>

        {loading ? (
          <div className="mt-16 flex justify-center">
            <Loader2 className="animate-spin text-[#D4AF37]" size={34} />
          </div>
        ) : !configured ? (
          <p className="mt-10 rounded-3xl border border-[#2A2A2A] bg-[#151515] p-8 text-gray-300">
            Early access will appear here once ElAre finishes configuring the
            store database.
          </p>
        ) : items.length === 0 ? (
          <p className="mt-10 rounded-3xl border border-[#2A2A2A] bg-[#151515] p-8 text-gray-300">
            No early-access collections are scheduled right now. Please check
            back soon.
          </p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const p = item.products;
              if (!p) return null;
              const base = Number(p.discount_price ?? p.price);
              const finalPrice = item.allowed
                ? discountedPrice(base, item.effectiveDiscountPercent)
                : base;
              return (
                <article
                  key={item.id}
                  className={`overflow-hidden rounded-3xl border ${isVip ? "border-[#d4af37]/40 bg-[#1d0b33]" : "border-[#262626] bg-[#151515]"}`}
                >
                  <div className="relative aspect-[3/4]">
                    <Image
                      src={p.images?.[0] || "/logo.png"}
                      alt={p.title}
                      fill
                      className={`object-cover ${item.allowed ? "" : "opacity-60 grayscale"}`}
                      sizes="(max-width:640px)100vw,33vw"
                    />
                    {!item.allowed ? (
                      <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-black/80 px-3 py-1 text-xs font-semibold text-[#f3d27a]">
                        <Lock size={12} aria-hidden /> Members only
                      </span>
                    ) : item.effectiveDiscountPercent > 0 ? (
                      <span className="absolute left-4 top-4 rounded-full bg-[#d4af37] px-3 py-1 text-xs font-bold text-black">
                        {item.effectiveDiscountPercent}% VIP off
                      </span>
                    ) : null}
                  </div>
                  <div className="p-5">
                    <h2 className="text-2xl" style={{ fontFamily: "var(--font-heading)" }}>{p.title}</h2>
                    <p className="mt-2 text-sm text-gray-300">
                      For {item.eligible_tiers.map((t) => TIER_LABELS[t as keyof typeof TIER_LABELS] || t).join(" & ")}
                      {item.premier_priority_hours > 0
                        ? ` · Premier ${item.premier_priority_hours}h priority`
                        : ""}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {new Date(item.starts_at).toLocaleString("en-IN")} –{" "}
                      {new Date(item.ends_at).toLocaleString("en-IN")}
                    </p>
                    <p className="mt-3 text-xl font-semibold text-[#D4AF37]">
                      ₹{finalPrice}
                      {finalPrice !== base ? (
                        <span className="ml-2 text-base text-gray-500 line-through">₹{base}</span>
                      ) : null}
                    </p>
                    {item.allowed ? (
                      <button
                        type="button"
                        onClick={() => {
                          addToCart({
                            id: p.id,
                            slug: p.slug,
                            title: p.title,
                            image: p.images?.[0] || "/logo.png",
                            price: finalPrice,
                            quantity: 1,
                            size: p.sizes?.[0] || "M",
                          });
                          toast.success("Added to cart with your VIP price.");
                        }}
                        className="premium-button mt-5 w-full rounded-full bg-[#d4af37] py-3 font-semibold text-black"
                      >
                        Add to Cart
                      </button>
                    ) : (
                      <div className="mt-5">
                        <p className="text-sm text-gray-400">{item.reason}</p>
                        <Link href={user ? "/membership" : "/login?redirect=%2Fearly-access"} className="mt-3 inline-block rounded-full border border-[#D4AF37]/60 px-5 py-2.5 text-sm font-semibold text-[#D4AF37]">
                          {user ? "How to unlock" : "Log in"}
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

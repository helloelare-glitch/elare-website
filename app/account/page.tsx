"use client";

import Link from "next/link";
import {
  Heart,
  Package,
  MapPin,
  ShieldCheck,
  User,
  ChevronRight,
  LogOut,
} from "lucide-react";

import { toast } from "sonner";

import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { useEffect, useState } from "react";
import { useMembership, vipPageClass } from "@/components/membership/useMembership";
import MembershipBadge from "@/components/membership/MembershipBadge";
import { TIER_LABELS } from "@/lib/elare/domain";

export default function AccountPage() {
  const { user, logout } = useAuth();

  const { wishlist } = useWishlist();
  const { membership, tier, isVip } = useMembership();
  const registeredCount = membership?.registeredCount ?? 0;
  const [orderCount, setOrderCount] = useState(0);

useEffect(() => {
  const savedOrders = JSON.parse(
    localStorage.getItem("elare-orders") || "[]"
  );

  setOrderCount(savedOrders.length);
}, []);

  async function handleLogout() {
    toast.success("✨ See You Soon", {
      description:
        "Thank you for being a valued part of the ElAre family. We look forward to welcoming you back.",
      duration: 1800,
    });

    await new Promise((resolve) =>
      setTimeout(resolve, 1800)
    );

    await logout();

    window.location.href = "/";
  }

  const cards = [
    {
      title: "Wishlist",
      value: wishlist.length,
      icon: Heart,
      href: "/wishlist",
    },
    {
      title: "Orders",
      value: orderCount,
      icon: Package,
      href: "/orders",
    },
    {
      title: "Addresses",
      value: 0,
      icon: MapPin,
      href: "/addresses",
    },
    {
      title: "Registered",
      value: registeredCount,
      icon: ShieldCheck,
      href: "/registered-products",
    },
  ];

  return (
    <main
      className={`min-h-screen text-white ${isVip ? vipPageClass : "bg-[#0F0F0F] bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.10),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(212,175,55,0.05),transparent_40%),#0F0F0F]"}`}
    >
              <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

{/* Hero */}

<div className="relative overflow-hidden rounded-[30px] border border-[#2A2A2A] bg-gradient-to-br from-[#181818] via-[#121212] to-[#0D0D0D] p-6 shadow-[0_20px_60px_rgba(0,0,0,.45)]">

  {/* Golden Glow */}

  <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-[#D4AF37]/10 blur-3xl" />

  <div className="relative z-10 flex items-center gap-5">

    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/20 bg-[#D4AF37]/10">

      <User
        size={28}
        className="text-[#D4AF37]"
      />

    </div>

    <div className="min-w-0 flex-1">

      <p className="text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">
        ELARE ACCOUNT
      </p>

      <h1
        className="mt-1 text-2xl sm:text-4xl"
        style={{
          fontFamily: "var(--font-heading)",
        }}
      >
        Welcome
      </h1>

      <p className="mt-1 truncate text-sm text-gray-400">
        {user?.email}
      </p>

      <div className="mt-4 inline-flex items-center rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-1.5">

        <MembershipBadge tier={tier} count={registeredCount} />

      </div>

    </div>

  </div>

</div>

{/* Quick Access */}

<div className="mt-6 grid grid-cols-2 gap-4">

  {cards.map((card) => {

    const Icon = card.icon;

    return (

      <Link
        key={card.title}
        href={card.href}
        className="
          group
          relative
          overflow-hidden
          rounded-[24px]
          border
          border-[#262626]
          bg-gradient-to-br
          from-[#181818]
          via-[#141414]
          to-[#101010]
          p-5
          transition-all
          duration-500
          hover:-translate-y-1
          hover:border-[#D4AF37]/40
          hover:shadow-[0_18px_45px_rgba(212,175,55,.12)]
        "
      >

        {/* Hover Glow */}

        <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,.10),transparent_60%)]" />

        <div className="relative z-10">

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D4AF37]/10 transition-all duration-500 group-hover:scale-110">

            <Icon
              size={22}
              className="text-[#D4AF37]"
            />

          </div>

          <p className="mt-4 text-sm text-gray-400">

            {card.title}

          </p>

          <h2
            className="mt-1 text-3xl"
            style={{
              fontFamily: "var(--font-heading)",
            }}
          >
            {card.value}
          </h2>

          <div className="mt-4 flex items-center text-sm font-medium text-[#D4AF37]">

            View

            <ChevronRight
              size={16}
              className="ml-1 transition-transform duration-300 group-hover:translate-x-1"
            />

          </div>

        </div>

      </Link>

    );

  })}

</div>
        {/* ELARE STATUS */}

        <div className="mt-8 overflow-hidden rounded-[30px] border border-[#2A2A2A] bg-gradient-to-br from-[#181818] via-[#131313] to-[#0F0F0F] shadow-[0_20px_60px_rgba(0,0,0,.45)]">

          <div className="relative overflow-hidden p-6">

            <div className="absolute -right-16 -bottom-16 h-44 w-44 rounded-full bg-[#D4AF37]/10 blur-3xl" />

            <div className="relative z-10 flex items-center justify-between">

              <div>

                <p className="text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">
                  ELARE STATUS
                </p>

                <h2
                  className="mt-2 text-3xl"
                  style={{
                    fontFamily: "var(--font-heading)",
                  }}
                >
                  {TIER_LABELS[tier]}
                </h2>

              </div>

              <div className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-5 py-2">

                <span className="text-lg font-bold text-[#D4AF37]">
                  {registeredCount} registered
                </span>

              </div>

            </div>

            <div className="mt-8 h-2 overflow-hidden rounded-full bg-[#252525]">

              <div className="h-full rounded-full bg-[#D4AF37]" style={{ width: `${Math.min(100, (registeredCount / 11) * 100)}%` }} />

            </div>

            <div className="mt-6 flex items-center justify-between text-xs uppercase tracking-[0.15em] text-gray-500">

              <span>Regular (0–4)</span>

              <span>Elite (5–10)</span>

              <span>Premier (11+)</span>

            </div>

            <p className="mt-6 text-sm leading-7 text-gray-300">
              {membership?.toNextTier
                ? `Register ${membership.toNextTier} more ElAre ${membership.toNextTier === 1 ? "piece" : "pieces"} to unlock ${tier === "regular" ? "Elite" : "Premier"} membership.`
                : "You are a Premier Member — thank you for being part of ElAre."}
              {membership?.customerId ? ` Your Customer ID is ${membership.customerId}.` : ""}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/register" className="rounded-full bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-black">Register a product</Link>
              <Link href="/membership" className="rounded-full border border-[#D4AF37]/60 px-5 py-2.5 text-sm font-semibold text-[#D4AF37]">Membership</Link>
              <Link href="/early-access" className="rounded-full border border-[#D4AF37]/60 px-5 py-2.5 text-sm font-semibold text-[#D4AF37]">Early Access</Link>
              {membership?.role === "admin" ? (
                <Link href="/admin" className="rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white">Admin Dashboard</Link>
              ) : null}
            </div>

          </div>

        </div>

        {/* Logout */}

        <div className="mt-8">

          <button
            onClick={handleLogout}
            className="
              group
              flex
              w-full
              items-center
              justify-between
              rounded-[22px]
              border
              border-red-500/20
              bg-gradient-to-br
              from-[#191313]
              via-[#141414]
              to-[#101010]
              px-5
              py-4
              transition-all
              duration-500
              hover:border-red-500/50
              hover:shadow-[0_15px_40px_rgba(239,68,68,.18)]
            "
          >

            <div className="flex items-center gap-4">

              <div className="rounded-xl bg-red-500/10 p-3 transition-all duration-300 group-hover:bg-red-500 group-hover:text-white">

                <LogOut size={18} />

              </div>

              <div className="text-left">

                <p className="font-semibold text-red-400 transition-colors duration-300 group-hover:text-white">
                  Logout
                </p>

                <p className="text-xs text-gray-500">
                  Until your next story.
                </p>

              </div>

            </div>

            <ChevronRight
              size={18}
              className="text-red-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white"
            />

          </button>

        </div>

      </section>

    </main>
  );
}
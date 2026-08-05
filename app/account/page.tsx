"use client";

import Link from "next/link";
import {
  Heart,
  Package,
  MapPin,
  ShieldCheck,
  User,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";

export default function AccountPage() {
  const { user, logout } = useAuth();
  const { wishlist } = useWishlist();

  const cards = [
    {
      title: "Wishlist",
      value: wishlist.length,
      icon: Heart,
      href: "/wishlist",
    },
    {
      title: "Orders",
      value: 0,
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
      value: 0,
      icon: ShieldCheck,
      href: "/registered-products",
    },
  ];

  return (
    <main
      className="
        min-h-screen
        text-white

        bg-[#0F0F0F]

        bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.10),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(212,175,55,0.05),transparent_40%),#0F0F0F]
      "
    >
      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">

        {/* Header */}

        <div className="rounded-[32px] border border-[#2A2A2A] bg-gradient-to-br from-[#191919] via-[#141414] to-[#101010] p-8 shadow-[0_20px_60px_rgba(0,0,0,.45)]">

          <div className="flex items-center gap-5">

            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#D4AF37]/10">

              <User
                size={38}
                className="text-[#D4AF37]"
              />

            </div>

            <div>

              <p className="text-sm uppercase tracking-[0.35em] text-[#D4AF37]">
                ELARE ACCOUNT
              </p>

              <h1
                className="mt-2 text-4xl"
                style={{
                  fontFamily: "var(--font-heading)",
                }}
              >
                Welcome Back
              </h1>

              <p className="mt-2 text-gray-400">
                {user?.email}
              </p>

              <div className="mt-4 inline-flex rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-2 text-sm text-[#D4AF37]">
                Standard Member
              </div>

            </div>

          </div>

        </div>

        {/* Cards */}

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">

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
                  rounded-3xl
                  border
                  border-[#2A2A2A]
                  bg-gradient-to-br
                  from-[#1A1A1A]
                  via-[#151515]
                  to-[#101010]
                  p-6
                  transition-all
                  duration-500
                  hover:-translate-y-2
                  hover:border-[#D4AF37]/40
                  hover:shadow-[0_25px_60px_rgba(212,175,55,.12)]
                "
              >
                <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,.12),transparent_60%)]" />

                <div className="relative z-10">

                  <Icon
                    size={34}
                    className="text-[#D4AF37]"
                  />

                  <p className="mt-6 text-gray-400">
                    {card.title}
                  </p>

                  <h2
                    className="mt-2 text-4xl"
                    style={{
                      fontFamily: "var(--font-heading)",
                    }}
                  >
                    {card.value}
                  </h2>

                  <div className="mt-6 flex items-center text-sm text-[#D4AF37]">
                    View
                    <ChevronRight
                      size={18}
                      className="ml-1 transition-transform group-hover:translate-x-1"
                    />
                  </div>

                </div>

              </Link>
            );
          })}

        </div>

        {/* Premium Progress */}

        <div className="mt-12 rounded-3xl border border-[#2A2A2A] bg-gradient-to-br from-[#191919] via-[#151515] to-[#101010] p-8">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm uppercase tracking-[0.35em] text-[#D4AF37]">
                PREMIUM
              </p>

              <h2
                className="mt-2 text-3xl"
                style={{
                  fontFamily: "var(--font-heading)",
                }}
              >
                Progress
              </h2>

            </div>

            <span className="text-3xl font-bold text-[#D4AF37]">
              0 / 10
            </span>

          </div>

          <div className="mt-8 h-3 overflow-hidden rounded-full bg-[#232323]">

            <div className="h-full w-0 rounded-full bg-[#D4AF37]" />

          </div>

          <p className="mt-4 text-gray-400">
            Register 10 ElAre products to unlock Premium Membership.
          </p>

        </div>

        {/* Logout */}

        <div className="mt-10">

          <button
            onClick={logout}
            className="
              rounded-full
              border
              border-red-500/30
              px-6
              py-3
              text-red-400
              transition-all
              duration-300
              hover:bg-red-500/10
            "
          >
            Logout
          </button>

        </div>

      </section>
    </main>
  );
}
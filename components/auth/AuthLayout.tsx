"use client";

import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#0F0F0F] text-white">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* LEFT PANEL */}

        <div className="relative hidden overflow-hidden lg:block">

          <Image
            src="/fashionboth.jpg"
            alt="ElAre"
            fill
            priority
            className="object-cover"
          />

          <div className="absolute inset-0 bg-black/40" />

          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

          <div className="absolute bottom-16 left-16 max-w-md">

            <p className="text-sm uppercase tracking-[0.45em] text-[#D4AF37]">
              ELARE
            </p>

            <h2
              className="mt-5 text-6xl leading-none"
              style={{
                fontFamily: "var(--font-heading)",
              }}
            >
              Wear
              <br />
              Your Story
            </h2>

            <p className="mt-6 text-lg leading-8 text-gray-300">
              Premium clothing crafted with timeless
              design, exceptional quality and
              authenticity.
            </p>

          </div>

        </div>

        {/* RIGHT PANEL */}

        <div className="flex items-center justify-center px-6 py-12">

          <div className="w-full max-w-md">

            <Link
              href="/"
              className="inline-block"
            >
              <p className="text-xs uppercase tracking-[0.45em] text-[#D4AF37]">
                ELARE
              </p>
            </Link>

            <h1
              className="mt-6 text-5xl leading-tight"
              style={{
                fontFamily: "var(--font-heading)",
              }}
            >
              {title}
            </h1>

            <p className="mt-5 text-gray-400 leading-8">
              {subtitle}
            </p>

            <div className="mt-10">
              {children}
            </div>

          </div>

        </div>

      </div>
    </main>
  );
}
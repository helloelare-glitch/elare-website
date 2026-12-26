"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/elare/client";
import { useMembership, vipPageClass } from "@/components/membership/useMembership";
import MembershipBadge from "@/components/membership/MembershipBadge";

type Registration = {
  id: string;
  unit_code: string;
  full_name: string;
  purchase_date: string | null;
  purchase_date_source: string | null;
  registered_at: string;
  product_units: {
    size: string | null;
    color: string | null;
    products: {
      title: string;
      images: string[];
      material: string | null;
      manufacturing_date: string | null;
    } | null;
  } | null;
};

function fmtDate(value: string | null | undefined) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function RegisteredProductsPage() {
  const { user, loading: authLoading } = useAuth();
  const { membership, tier, isVip } = useMembership();
  const [items, setItems] = useState<Registration[]>([]);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const loading = authLoading || (!!user && loadedFor !== user.id);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading || !user) return;
    (async () => {
      const { ok, data } = await apiFetch<{ registrations: Registration[] }>(
        "/api/me/registrations"
      );
      if (ok) setItems(data.registrations || []);
      else setError(data.error || "Could not load your registered products.");
      setLoadedFor(user.id);
    })();
  }, [user, authLoading]);

  return (
    <main className={`min-h-screen text-white ${isVip ? vipPageClass : "bg-[#0F0F0F]"}`}>
      <section className="mx-auto max-w-5xl px-5 py-10 sm:py-16">
        <p className="text-xs uppercase tracking-[0.4em] text-[#D4AF37]">My Account</p>
        <h1 className="mt-3 text-4xl sm:text-5xl" style={{ fontFamily: "var(--font-heading)" }}>
          My Registered Products
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <MembershipBadge tier={tier} count={membership?.registeredCount} />
          <Link href="/register" className="rounded-full border border-[#D4AF37]/60 px-5 py-2 text-sm font-semibold text-[#D4AF37]">
            Register another product
          </Link>
        </div>

        {loading ? (
          <div className="mt-16 flex justify-center">
            <Loader2 className="animate-spin text-[#D4AF37]" size={36} />
          </div>
        ) : !user ? (
          <div className="mt-10 rounded-3xl border border-[#2A2A2A] bg-[#151515] p-8 text-center">
            <p className="text-gray-300">Please log in to see products registered under your account.</p>
            <Link href="/login?redirect=%2Fregistered-products" className="mt-6 inline-block rounded-full bg-[#D4AF37] px-7 py-3 font-semibold text-black">
              Log in
            </Link>
          </div>
        ) : error ? (
          <p role="alert" className="mt-10 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-red-200">{error}</p>
        ) : items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-[#2A2A2A] bg-[#151515] p-8 text-center">
            <ShieldCheck className="mx-auto text-[#D4AF37]" size={40} aria-hidden />
            <h2 className="mt-4 text-2xl" style={{ fontFamily: "var(--font-heading)" }}>
              No registered products yet
            </h2>
            <p className="mx-auto mt-3 max-w-md leading-7 text-gray-400">
              Scan the QR code on your ElAre tag to register your first piece.
              Register 5 pieces to become an Elite Member and 11 for Premier.
            </p>
            <Link href="/register" className="mt-6 inline-block rounded-full bg-[#D4AF37] px-7 py-3 font-semibold text-black">
              Register a product
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {items.map((item) => {
              const product = item.product_units?.products;
              const image = product?.images?.[0];
              return (
                <article
                  key={item.id}
                  className={`flex gap-4 rounded-3xl border p-5 ${isVip ? "border-[#d4af37]/40 bg-[#1d0b33]" : "border-[#262626] bg-[#151515]"}`}
                >
                  {image ? (
                    <div className="relative h-32 w-24 shrink-0 overflow-hidden rounded-2xl">
                      <Image src={image} alt={product?.title || item.unit_code} fill className="object-cover" sizes="96px" />
                    </div>
                  ) : null}
                  <div className="min-w-0 text-sm">
                    <h2 className="text-xl" style={{ fontFamily: "var(--font-heading)" }}>
                      {item.unit_code} – {product?.title || "ElAre product"}
                    </h2>
                    <p className="mt-1 text-gray-400">
                      {[item.product_units?.size && `Size ${item.product_units.size}`, item.product_units?.color, product?.material]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <dl className="mt-3 space-y-1 text-gray-300">
                      <div>Manufactured: {fmtDate(product?.manufacturing_date)}</div>
                      <div>
                        Purchased: {fmtDate(item.purchase_date)}
                        {item.purchase_date_source === "customer_input" ? " (as entered by you)" : ""}
                      </div>
                      <div>Registered: {fmtDate(item.registered_at)}</div>
                      <div>Registered to: {item.full_name}</div>
                    </dl>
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

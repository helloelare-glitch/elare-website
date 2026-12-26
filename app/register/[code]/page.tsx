"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/elare/client";
import { TIER_LABELS, type MembershipTier } from "@/lib/elare/domain";
import MembershipBadge from "@/components/membership/MembershipBadge";

type UnitInfo = {
  code: string;
  status: string;
  alreadyRegistered: boolean;
  size: string | null;
  color: string | null;
  product: {
    title: string;
    code: string;
    images: string[];
    material: string | null;
    manufacturingDate: string | null;
  };
};

type Registration = {
  code: string;
  productName: string;
  image: string | null;
  size: string | null;
  color: string | null;
  material: string | null;
  manufacturingDate: string | null;
  purchaseDate: string | null;
  purchaseDateSource: string | null;
  registeredAt: string;
  customerName: string;
  customerId: string;
  membershipTier: MembershipTier;
  registeredCount: number;
};

function fmtDate(value: string | null | undefined) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function RegisterProductPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code: rawCode } = use(params);
  const code = decodeURIComponent(rawCode).toUpperCase();
  const { user, loading: authLoading } = useAuth();
  const [unit, setUnit] = useState<UnitInfo | null>(null);
  const [loadError, setLoadError] = useState("");
  const [loadingUnit, setLoadingUnit] = useState(true);
  const [customerId, setCustomerId] = useState("");
  const [fullName, setFullName] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState<Registration | null>(null);

  useEffect(() => {
    (async () => {
      const { ok, data } = await apiFetch<{ unit: UnitInfo }>(
        `/api/register/${encodeURIComponent(code)}`
      );
      if (ok) setUnit(data.unit);
      else setLoadError(data.error || "This product code could not be found.");
      setLoadingUnit(false);
    })();
  }, [code]);

  // Pre-fill Customer ID / name from the signed-in account when available.
  useEffect(() => {
    if (!user) return;
    (async () => {
      const { ok, data } = await apiFetch<{
        membership: { customerId: string | null; fullName: string | null };
      }>("/api/me/membership");
      if (ok) {
        if (data.membership.customerId) setCustomerId(data.membership.customerId);
        if (data.membership.fullName) setFullName(data.membership.fullName);
      }
    })();
  }, [user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!customerId.trim()) return setFormError("Please enter your Customer ID.");
    if (!fullName.trim()) return setFormError("Please enter your full name.");
    setSubmitting(true);
    const { ok, data } = await apiFetch<{ registration: Registration }>(
      `/api/register/${encodeURIComponent(code)}`,
      {
        method: "POST",
        body: JSON.stringify({
          customerId: customerId.trim(),
          fullName: fullName.trim(),
          purchaseDate: purchaseDate || null,
        }),
      }
    );
    setSubmitting(false);
    if (ok) setDone(data.registration);
    else setFormError(data.error || "Registration failed. Please try again.");
  }

  const image = done?.image || unit?.product.images?.[0];

  return (
    <main className="min-h-screen bg-[#0F0F0F] text-white">
      <section className="mx-auto max-w-xl px-5 py-10 sm:py-16">
        <p className="text-center text-xs uppercase tracking-[0.4em] text-[#D4AF37]">
          ElAre Authenticity
        </p>
        <h1
          className="mt-3 text-center text-4xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Register Your Product
        </h1>
        <p className="mt-3 text-center text-sm text-gray-400">
          Product code{" "}
          <span className="font-semibold tracking-widest text-white">{code}</span>
        </p>

        {loadingUnit || authLoading ? (
          <div className="mt-14 flex justify-center" aria-live="polite">
            <Loader2 className="animate-spin text-[#D4AF37]" size={36} />
          </div>
        ) : loadError ? (
          <div className="mt-10 rounded-3xl border border-red-500/30 bg-[#1a1111] p-6 text-center">
            <p className="text-red-300">{loadError}</p>
            <Link href="/register" className="mt-5 inline-block rounded-full bg-[#D4AF37] px-6 py-3 font-semibold text-black">
              Enter code manually
            </Link>
          </div>
        ) : done ? (
          <div className="mt-10 overflow-hidden rounded-[28px] border border-[#d4af37]/50 bg-[#1d0b33] p-6 text-center shadow-[0_20px_60px_rgba(0,0,0,.55)]">
            <BadgeCheck className="mx-auto text-[#d4af37]" size={56} aria-hidden />
            <h2 className="mt-4 text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
              Congratulations!
            </h2>
            <p className="mt-3 leading-7 text-gray-200">
              Your product {done.code} has been successfully registered under
              your name.
              <br />
              Welcome to ElAre!
            </p>
            <div className="mt-5 flex justify-center">
              <MembershipBadge tier={done.membershipTier} count={done.registeredCount} />
            </div>
            {image ? (
              <div className="relative mx-auto mt-6 aspect-[3/4] w-44 overflow-hidden rounded-2xl">
                <Image src={image} alt={done.productName} fill className="object-cover" sizes="176px" />
              </div>
            ) : null}
            <dl className="mt-6 space-y-2 text-left text-sm">
              {[
                ["Product code", done.code],
                ["Product name", done.productName],
                ["Size", done.size || "—"],
                ["Colour", done.color || "—"],
                ["Material / fabric", done.material || "—"],
                ["Manufacturing date", fmtDate(done.manufacturingDate)],
                [
                  "Purchase date",
                  done.purchaseDate
                    ? `${fmtDate(done.purchaseDate)}${done.purchaseDateSource === "customer_input" ? " (as entered by you)" : ""}`
                    : "—",
                ],
                ["Registration date", fmtDate(done.registeredAt)],
                ["Registered to", `${done.customerName} (${done.customerId})`],
                ["Membership", TIER_LABELS[done.membershipTier]],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-white/10 pb-2">
                  <dt className="text-gray-400">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <Link href="/registered-products" className="rounded-full bg-[#d4af37] px-6 py-3 font-semibold text-black">
                My Registered Products
              </Link>
              <Link href="/membership" className="rounded-full border border-[#d4af37]/60 px-6 py-3 font-semibold text-[#f3d27a]">
                View Membership
              </Link>
            </div>
          </div>
        ) : unit?.alreadyRegistered ? (
          <div className="mt-10 rounded-3xl border border-[#D4AF37]/30 bg-[#181818] p-6 text-center">
            <ShieldCheck className="mx-auto text-[#D4AF37]" size={40} aria-hidden />
            <h2 className="mt-4 text-2xl" style={{ fontFamily: "var(--font-heading)" }}>
              Already registered
            </h2>
            <p className="mt-3 leading-7 text-gray-400">
              {unit.product.title} ({unit.code}) has already been registered.
              Each ElAre product can be registered only once. If you believe
              this is a mistake, please contact ElAre support.
            </p>
            <Link href="/registered-products" className="mt-6 inline-block rounded-full bg-[#D4AF37] px-6 py-3 font-semibold text-black">
              My Registered Products
            </Link>
          </div>
        ) : (
          <div className="mt-10 rounded-[28px] border border-[#2A2A2A] bg-[#151515] p-6">
            <div className="flex items-center gap-4">
              {image ? (
                <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl">
                  <Image src={image} alt={unit?.product.title || "ElAre product"} fill className="object-cover" sizes="80px" />
                </div>
              ) : null}
              <div>
                <h2 className="text-2xl" style={{ fontFamily: "var(--font-heading)" }}>
                  {unit?.product.title}
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  {[unit?.size && `Size ${unit.size}`, unit?.color, unit?.product.material]
                    .filter(Boolean)
                    .join(" · ") || "Genuine ElAre product"}
                </p>
              </div>
            </div>

            {!user ? (
              <div className="mt-7 text-center">
                <p className="leading-7 text-gray-300">
                  Please log in with your ElAre account to register this
                  product under your name. New here? Create an account first —
                  it takes a minute.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <Link
                    href={`/login?redirect=${encodeURIComponent(`/register/${code}`)}`}
                    className="rounded-full bg-[#D4AF37] px-6 py-3 font-semibold text-black"
                  >
                    Log in
                  </Link>
                  <Link
                    href={`/signup?redirect=${encodeURIComponent(`/register/${code}`)}`}
                    className="rounded-full border border-[#D4AF37]/60 px-6 py-3 font-semibold text-[#D4AF37]"
                  >
                    Create account
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
                <div>
                  <label htmlFor="customerId" className="mb-2 block text-sm text-gray-300">
                    Customer ID
                  </label>
                  <input
                    id="customerId"
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    placeholder="e.g. ELA-1A2B3C4D5E6F"
                    autoComplete="off"
                    className="premium-input"
                    required
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    Shown on your Membership page after login.
                  </p>
                </div>
                <div>
                  <label htmlFor="fullName" className="mb-2 block text-sm text-gray-300">
                    Full name
                  </label>
                  <input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Name on your ElAre account"
                    autoComplete="name"
                    className="premium-input"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="purchaseDate" className="mb-2 block text-sm text-gray-300">
                    Purchase date <span className="text-gray-500">(optional)</span>
                  </label>
                  <input
                    id="purchaseDate"
                    type="date"
                    value={purchaseDate}
                    max={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="premium-input [color-scheme:dark]"
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    If ElAre already has your purchase record, that verified
                    date is used automatically.
                  </p>
                </div>
                {formError ? (
                  <p role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                    {formError}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={submitting}
                  className="premium-button flex w-full items-center justify-center gap-2 rounded-full bg-[#D4AF37] py-4 font-semibold text-black disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="animate-spin" size={18} /> : null}
                  Register {code}
                </button>
                <p className="text-center text-xs leading-5 text-gray-500">
                  One physical product can be registered only once and cannot
                  be transferred without ElAre support.
                </p>
              </form>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

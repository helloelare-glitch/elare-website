"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { QrCode } from "lucide-react";
import { isValidUnitCode, normalizeUnitCode } from "@/lib/elare/domain";

export default function RegisterIndexPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const normalized = normalizeUnitCode(code);
    if (!isValidUnitCode(normalized)) {
      setError("Please enter a valid product code from your tag, e.g. LR1-001.");
      return;
    }
    router.push(`/register/${encodeURIComponent(normalized)}`);
  }

  return (
    <main className="min-h-screen bg-[#0F0F0F] text-white">
      <section className="mx-auto max-w-xl px-5 py-14">
        <QrCode className="mx-auto text-[#D4AF37]" size={44} aria-hidden />
        <h1 className="mt-4 text-center text-4xl" style={{ fontFamily: "var(--font-heading)" }}>
          Register Your Product
        </h1>
        <p className="mt-3 text-center leading-7 text-gray-400">
          Scan the QR code on your ElAre tag with your phone camera, or enter
          the product code printed below it.
        </p>
        <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
          <div>
            <label htmlFor="code" className="mb-2 block text-sm text-gray-300">
              Product code
            </label>
            <input
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="LR1-001"
              autoComplete="off"
              className="premium-input text-center tracking-[0.25em]"
            />
          </div>
          {error ? (
            <p role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </p>
          ) : null}
          <button type="submit" className="premium-button w-full rounded-full bg-[#D4AF37] py-4 font-semibold text-black">
            Continue
          </button>
        </form>
      </section>
    </main>
  );
}

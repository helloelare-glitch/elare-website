"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

/**
 * Browser-side auth completion page.
 *
 * Google OAuth and email-confirmation links must finish in the browser:
 * the PKCE code verifier and the resulting session live in browser storage.
 * The previous server route handler exchanged the code on the server, where
 * neither was available, so users landed back on the home page logged out.
 */
export default function AuthCompletePage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function complete() {
      const params = new URLSearchParams(window.location.search);
      const hashParams = new URLSearchParams(
        window.location.hash.replace(/^#/, "")
      );
      const providerError =
        params.get("error_description") ||
        hashParams.get("error_description") ||
        params.get("error") ||
        hashParams.get("error");

      if (providerError) {
        if (!cancelled) setError(providerError);
        return;
      }

      const code = params.get("code");
      if (code) {
        const { error: exchangeError } =
          await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          if (!cancelled) setError(exchangeError.message);
          return;
        }
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        if (!cancelled) {
          setError(
            "We could not finish signing you in. Please try logging in again."
          );
        }
        return;
      }

      const redirect = params.get("redirect");
      const destination =
        redirect && redirect.startsWith("/") && !redirect.startsWith("//")
          ? redirect
          : "/account";

      router.replace(destination);
      router.refresh();
    }

    complete();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0F0F0F] px-5 text-white">
      <section className="w-full max-w-md rounded-[28px] border border-[#2A2A2A] bg-[#151515] p-8 text-center">
        {error ? (
          <>
            <h1 className="text-2xl font-semibold">Sign-in did not finish</h1>
            <p className="mt-3 text-sm leading-6 text-white/70">{error}</p>
            <Link
              href="/login"
              className="mt-6 inline-flex rounded-full bg-[#D4AF37] px-6 py-3 font-semibold text-black"
            >
              Back to login
            </Link>
          </>
        ) : (
          <>
            <Loader2
              size={42}
              className="mx-auto animate-spin text-[#D4AF37]"
              aria-label="Signing you in"
            />
            <h1 className="mt-5 text-2xl font-semibold">Signing you in…</h1>
            <p className="mt-2 text-sm text-white/70">
              Please wait a moment.
            </p>
          </>
        )}
      </section>
    </main>
  );
}

"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Lock,
} from "lucide-react";

import { toast } from "sonner";

import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { readTierHint } from "@/lib/elare/client";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [rememberMe, setRememberMe] =
    useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const redirectTo =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("redirect")
      : null;
  const safeRedirect =
    redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
      ? redirectTo
      : "/";
  // Tier cannot be known before login; a non-sensitive hint from the
  // previous session themes the page for returning Elite/Premier members.
  const tierHint = useSyncExternalStore(
    () => () => {},
    () => readTierHint(),
    () => null
  );
  const vipHint = tierHint === "elite" || tierHint === "premier";

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(safeRedirect);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, router]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleLogin(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!form.email.trim()) {
      toast.error("Please enter your email.");
      return;
    }

    if (!form.password.trim()) {
      toast.error("Please enter your password.");
      return;
    }

    setLoading(true);

    const { error } =
      await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Welcome back!");

    router.replace(safeRedirect);
    router.refresh();
  }

  async function handleGoogleLogin() {
    setGoogleLoading(true);

    const { error } =
      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

    if (error) {
      toast.error(error.message);
      setGoogleLoading(false);
    }
  }

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0F0F0F]">
        <Loader2
          size={42}
          className="animate-spin text-[#D4AF37]"
        />
      </main>
    );
  }

  return (
    <main className={`relative min-h-screen overflow-hidden text-white ${vipHint ? "bg-[#12071f]" : "bg-[#0F0F0F]"}`}>

      {/* Background Glow */}

      <div className={`absolute left-1/2 top-0 h-[520px] w-[520px] -translate-x-1/2 rounded-full blur-[160px] ${vipHint ? "bg-[#7c3aed]/25" : "bg-[#D4AF37]/10"}`} />

      <section className="relative mx-auto flex min-h-screen max-w-md items-center justify-center px-5 py-16">

        <div className={`w-full rounded-[34px] border p-8 shadow-[0_35px_90px_rgba(0,0,0,.55)] ${vipHint ? "border-[#d4af37]/50 bg-[#1d0b33]" : "border-[#2A2A2A] bg-gradient-to-b from-[#1B1B1B] to-[#141414]"}`}>

          <p className="text-center text-xs uppercase tracking-[0.45em] text-[#D4AF37]">
            ELARE
          </p>

          <h1
            className="mt-5 text-center text-5xl leading-tight text-white"
            style={{
              fontFamily: "var(--font-heading)",
            }}
          >
            Welcome
            <br />
            Back
          </h1>

          <p className="mt-5 text-center leading-8 text-gray-400">
            Sign in to continue your premium journey.
          </p>

          <form
            onSubmit={handleLogin}
            className="mt-10 space-y-6"
          >

            {/* EMAIL */}

            <div className="relative">

              <Mail
                size={20}
                className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                type="email"
                name="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email Address"
                className="h-16 w-full rounded-2xl border border-[#333] bg-[#111111] pl-14 pr-5 text-[15px] text-white placeholder:text-gray-500 outline-none transition-all duration-300 focus:border-[#D4AF37] focus:shadow-[0_0_20px_rgba(212,175,55,.18)]"
              />

            </div>

            {/* PASSWORD */}

            <div className="relative">

              <Lock
                size={20}
                className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                name="password"
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                placeholder="Password"
                className="h-16 w-full rounded-2xl border border-[#333] bg-[#111111] pl-14 pr-14 text-[15px] text-white placeholder:text-gray-500 outline-none transition-all duration-300 focus:border-[#D4AF37] focus:shadow-[0_0_20px_rgba(212,175,55,.18)]"
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 transition-colors duration-300 hover:text-[#D4AF37]"
              >
                {showPassword ? (
                  <EyeOff size={20} />
                ) : (
                  <Eye size={20} />
                )}
              </button>

            </div>
            {/* Remember Me & Forgot Password */}

            <div className="flex items-center justify-between">

              <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-400">

                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={() =>
                    setRememberMe(!rememberMe)
                  }
                  className="h-4 w-4 rounded border-[#444] accent-[#D4AF37]"
                />

                Remember Me

              </label>

              <Link
                href="/forgot-password"
                className="text-sm font-medium text-[#D4AF37] transition-colors duration-300 hover:text-[#E7C760]"
              >
                Forgot Password?
              </Link>

            </div>

            {/* Login Button */}

            <button
              type="submit"
              disabled={
                loading ||
                !form.email.trim() ||
                !form.password.trim()
              }
              className="flex h-14 w-full items-center justify-center gap-2 rounded-full border border-[#E0B83F] bg-[#D4AF37] font-semibold text-[#111111] shadow-[0_8px_20px_rgba(212,175,55,.25)] transition-all duration-300 hover:scale-[1.02] hover:bg-[#E0B83F] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-00"
            >
              {loading ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                  Logging in...
                </>
              ) : (
                <>
                  Login
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          {/* Divider */}

          <div className="my-8 flex items-center">

            <div className="h-px flex-1 bg-[#2A2A2A]" />

            <span className="px-4 text-sm text-gray-500">
              OR
            </span>

            <div className="h-px flex-1 bg-[#2A2A2A]" />

          </div>

          {/* Google Login */}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="flex h-14 w-full items-center justify-center gap-3 rounded-full border border-[#333] bg-[#111111] transition-all duration-300 hover:border-[#D4AF37] hover:bg-[#181818] hover:text-[#D4AF37] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {googleLoading ? (
              <>
                <Loader2
                  size={18}
                  className="animate-spin"
                />
                Redirecting...
              </>
            ) : (
              <>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 48 48"
                >
                  <path
                    fill="#FFC107"
                    d="M43.611 20.083H42V20H24v8h11.303C33.655 32.657 29.232 36 24 36c-6.627 0-12-5.373-12-12S17.373 12 24 12c3.059 0 5.842 1.154 7.959 3.041l5.657-5.657C34.053 6.053 29.277 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917Z"
                  />
                  <path
                    fill="#FF3D00"
                    d="M6.306 14.691l6.571 4.819A11.953 11.953 0 0 1 24 12c3.059 0 5.842 1.154 7.959 3.041l5.657-5.657C34.053 6.053 29.277 4 24 4c-7.732 0-14.438 4.387-17.694 10.691Z"
                  />
                  <path
                    fill="#4CAF50"
                    d="M24 44c5.176 0 9.873-1.977 13.426-5.197l-6.191-5.238A11.93 11.93 0 0 1 24 36c-5.211 0-9.621-3.318-11.293-7.946l-6.522 5.025C9.398 39.556 16.179 44 24 44Z"
                  />
                  <path
                    fill="#1976D2"
                    d="M43.611 20.083H42V20H24v8h11.303a12.03 12.03 0 0 1-4.068 5.565l6.191 5.238C37.002 38.449 44 33 44 24c0-1.341-.138-2.65-.389-3.917Z"
                  />
                </svg>

                Continue with Google
              </>
            )}
          </button>

          {/* Signup */}

          <p className="mt-8 text-center text-gray-400">

            Don't have an account?{" "}

            <Link
              href="/signup"
              className="font-semibold text-[#D4AF37] transition-colors duration-300 hover:text-[#E7C760]"
            >
              Create Account
            </Link>

          </p>

        </div>

      </section>

    </main>
  );
}
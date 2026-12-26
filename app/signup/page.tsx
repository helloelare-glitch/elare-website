"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

export default function SignupPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSignup = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!form.fullName.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(form.email)) {
      toast.error("Please enter a valid email.");
      return;
    }

    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/complete`,
        data: {
          full_name: form.fullName,
        },
      },
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    // Supabase returns an empty identities list when the email is already
    // registered (to avoid leaking account existence).
    if (data.user && data.user.identities?.length === 0) {
      toast.error("An account with this email already exists. Please log in.");
      router.push("/login");
      return;
    }

    // When email confirmation is enabled there is no session yet: the
    // account exists, but the customer must confirm before logging in.
    if (!data.session) {
      toast.success(
        "Account created. Please check your email and confirm your account, then log in."
      );
      router.push("/login");
      return;
    }

    toast.success("Account created successfully!");

    const redirectTo = new URLSearchParams(window.location.search).get("redirect");
    router.push(
      redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
        ? redirectTo
        : "/"
    );
  };
  async function handleGoogleLogin() {
    setGoogleLoading(true);
  
    const { error } =
      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/complete`,
        },
      });
  
    if (error) {
      toast.error(error.message);
      setGoogleLoading(false);
    }
  }
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0F0F0F] text-white">

      {/* Background Glow */}

      <div className="pointer-events-none absolute left-1/2 top-0 h-[700px] w-[700px] -translate-x-1/2 rounded-full bg-[#D4AF37]/10 blur-[170px]" />

      <section className="relative mx-auto flex min-h-screen max-w-7xl items-center px-5 py-10 lg:px-8">

        <div className="grid w-full overflow-hidden rounded-[40px] border border-[#2A2A2A] bg-[#151515] shadow-[0_35px_120px_rgba(0,0,0,0.45)] lg:grid-cols-2">

{/* LEFT PANEL */}

<div className="relative hidden min-h-[820px] overflow-hidden lg:block">

  <Image
    src="/images/signup-banner.jpg"
    alt="ElAre"
    fill
    priority
    className="object-cover"
  />

  <div className="absolute inset-0 bg-black/35" />

  <div className="absolute inset-0 flex flex-col justify-end p-16">

    <div className="rounded-[28px] border border-white/10 bg-black/45 p-8 backdrop-blur-xl">

      <p className="text-xs uppercase tracking-[0.45em] text-[#D4AF37]">
        PREMIUM MEMBERSHIP
      </p>

      <h2
        className="mt-5 text-6xl leading-none"
        style={{ fontFamily: "var(--font-heading)" }}
      >
        Welcome to
        <br />
        ElAre
      </h2>

      <p className="mt-6 leading-8 text-gray-300">
        Experience premium fashion with exclusive collections,
        effortless ordering and timeless craftsmanship.
      </p>

    </div>

  </div>

</div>

{/* RIGHT PANEL */}

<div className="flex items-center justify-center p-8 sm:p-12 lg:p-16">

  <div className="w-full max-w-lg">

    <p className="text-center text-xs uppercase tracking-[0.45em] text-[#D4AF37]">
      CREATE ACCOUNT
    </p>

    <h2
      className="mt-6 text-center text-6xl leading-tight"
      style={{
        fontFamily: "var(--font-heading)",
      }}
    >
      Join
      <br />
      ElAre
    </h2>

    <p className="mt-6 text-center leading-8 text-gray-400">
      Create your account and unlock a premium shopping experience.
    </p>

    <form
      onSubmit={handleSignup}
      className="mt-12 space-y-6"
    >
      <input
        name="fullName"
        value={form.fullName}
        onChange={handleChange}
        type="text"
        placeholder="Full Name"
        className="w-full rounded-2xl border border-[#333] bg-[#101010] px-5 py-4 text-white outline-none transition-all duration-300 placeholder:text-gray-500 focus:border-[#D4AF37]"
      />

      <input
        name="email"
        value={form.email}
        onChange={handleChange}
        type="email"
        placeholder="Email Address"
        className="w-full rounded-2xl border border-[#333] bg-[#101010] px-5 py-4 text-white outline-none transition-all duration-300 placeholder:text-gray-500 focus:border-[#D4AF37]"
      />

      <input
        name="password"
        value={form.password}
        onChange={handleChange}
        type="password"
        placeholder="Password"
        className="w-full rounded-2xl border border-[#333] bg-[#101010] px-5 py-4 text-white outline-none transition-all duration-300 placeholder:text-gray-500 focus:border-[#D4AF37]"
      />

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-3 rounded-full bg-[#D4AF37] py-4 font-semibold text-black transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_15px_40px_rgba(212,175,55,0.35)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2
              size={20}
              className="animate-spin"
            />
            Creating Account...
          </>
        ) : (
          <>
            Create Account
            <ArrowRight
              size={18}
              strokeWidth={2.5}
            />
          </>
        )}
      </button>

      <div className="flex items-center gap-4 py-2">

        <div className="h-px flex-1 bg-[#2A2A2A]" />

        <span className="text-sm text-gray-500">
          OR
        </span>

        <div className="h-px flex-1 bg-[#2A2A2A]" />

      </div>

      <button
  type="button"
  onClick={handleGoogleLogin}
  disabled={googleLoading}
  className="flex w-full items-center justify-center gap-3 rounded-full border border-[#333] bg-[#101010] py-4 transition-all duration-300 hover:border-[#D4AF37] hover:bg-[#181818] hover:text-[#D4AF37] disabled:cursor-not-allowed disabled:opacity-60"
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

      <p className="pt-2 text-center text-gray-400">

        Already have an account?{" "}

        <Link
          href="/login"
          className="font-semibold text-[#D4AF37] hover:underline"
        >
          Login
        </Link>

      </p>

    </form>

          </div>

        </div>

      </div>

      </section>

    </main>
  );
}
"use client";

import { Loader2 } from "lucide-react";

type Props = {
  loading?: boolean;
  onClick: () => void;
};

export default function GoogleButton({
  loading = false,
  onClick,
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="
        group
        flex
        h-16
        w-full
        items-center
        justify-center
        gap-4

        rounded-2xl

        border
        border-[#2A2A2A]

        bg-[#141414]

        text-white

        transition-all
        duration-300

        hover:border-[#D4AF37]
        hover:bg-[#181818]
        hover:-translate-y-1
        hover:shadow-[0_12px_30px_rgba(212,175,55,.15)]

        active:scale-[0.98]

        disabled:opacity-60
      "
    >
      {loading ? (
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
            width="22"
            height="22"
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
  );
}
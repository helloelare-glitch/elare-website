"use client";

import { Loader2 } from "lucide-react";

type Props = {
  children: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
};

export default function AuthButton({
  children,
  loading = false,
  disabled = false,
  type = "button",
  onClick,
}: Props) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={loading || disabled}
      className="
        group
        relative
        flex
        h-16
        w-full
        items-center
        justify-center
        overflow-hidden
        rounded-2xl

        bg-gradient-to-r
        from-[#C79D35]
        via-[#D4AF37]
        to-[#E2BF63]

        font-semibold
        text-black

        transition-all
        duration-300

        hover:-translate-y-1
        hover:shadow-[0_15px_40px_rgba(212,175,55,.35)]

        active:translate-y-0
        active:scale-[0.98]

        disabled:cursor-not-allowed
        disabled:opacity-60
      "
    >
      {/* Shine */}

      <span
        className="
          absolute
          inset-0
          -translate-x-full
          bg-gradient-to-r
          from-transparent
          via-white/30
          to-transparent

          transition-transform
          duration-1000

          group-hover:translate-x-full
        "
      />

      <span className="relative flex items-center gap-2">

        {loading ? (
          <>
            <Loader2
              size={18}
              className="animate-spin"
            />
            Please wait...
          </>
        ) : (
          children
        )}

      </span>
    </button>
  );
}
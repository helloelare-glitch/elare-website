"use client";

import { InputHTMLAttributes } from "react";
import { LucideIcon } from "lucide-react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  icon: LucideIcon;
};

export default function AuthInput({
  icon: Icon,
  className = "",
  ...props
}: Props) {
  return (
    <div className="group relative">

      {/* Icon */}

      <Icon
        size={20}
        className="
          pointer-events-none
          absolute
          left-5
          top-1/2
          -translate-y-1/2
          text-[#6B7280]
          transition-all
          duration-300
          group-focus-within:text-[#D4AF37]
        "
      />

      {/* Input */}

      <input
        {...props}
        className={`
          h-16
          w-full
          rounded-2xl
          border
          border-[#2F2F2F]
          bg-[#121212]
          pl-14
          pr-5
          text-[15px]
          text-white
          placeholder:text-[#666]
          outline-none
          transition-all
          duration-300

          focus:border-[#D4AF37]
          focus:bg-[#151515]
          focus:shadow-[0_0_20px_rgba(212,175,55,.18)]

          ${className}
        `}
      />

    </div>
  );
}
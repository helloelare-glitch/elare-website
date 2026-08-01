"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

type Props = {
  name: string;
  value: string;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement>
  ) => void;
  placeholder?: string;
  autoComplete?: string;
};

export default function PasswordInput({
  name,
  value,
  onChange,
  placeholder = "Password",
  autoComplete = "current-password",
}: Props) {
  const [show, setShow] = useState(false);

  return (
    <div className="group relative">

      {/* Lock Icon */}

      <Lock
        size={20}
        className="
          pointer-events-none
          absolute
          left-5
          top-1/2
          -translate-y-1/2
          text-[#707070]
          transition-all
          duration-300
          group-focus-within:text-[#D4AF37]
        "
      />

      {/* Input */}

      <input
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        type={show ? "text" : "password"}
        className="
          h-16
          w-full
          rounded-2xl
          border
          border-[#2F2F2F]
          bg-[#121212]
          pl-14
          pr-14
          text-white
          placeholder:text-[#666]
          outline-none
          transition-all
          duration-300

          focus:border-[#D4AF37]
          focus:bg-[#171717]
          focus:shadow-[0_0_22px_rgba(212,175,55,.18)]
        "
      />

      {/* Eye */}

      <button
        type="button"
        onClick={() => setShow(!show)}
        className="
          absolute
          right-5
          top-1/2
          -translate-y-1/2
          text-[#707070]
          transition-all
          duration-300

          hover:text-[#D4AF37]
          hover:scale-110
          active:scale-95
        "
      >
        {show ? (
          <EyeOff size={20} />
        ) : (
          <Eye size={20} />
        )}
      </button>

    </div>
  );
}
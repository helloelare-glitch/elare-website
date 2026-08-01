"use client";

type Props = {
  checked: boolean;
  onChange: () => void;
};

export default function RememberMe({
  checked,
  onChange,
}: Props) {
  return (
    <label className="flex cursor-pointer items-center gap-3">

      <button
        type="button"
        onClick={onChange}
        className={`
          flex h-5 w-5 items-center justify-center
          rounded-md
          border
          transition-all
          duration-300

          ${
            checked
              ? "border-[#D4AF37] bg-[#D4AF37]"
              : "border-[#444] bg-transparent hover:border-[#D4AF37]"
          }
        `}
      >
        {checked && (
          <div className="h-2 w-2 rounded-sm bg-black" />
        )}
      </button>

      <span className="text-sm text-[#A5A5A5]">
        Remember Me
      </span>

    </label>
  );
}
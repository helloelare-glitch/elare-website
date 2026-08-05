"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { useWishlist } from "@/context/WishlistContext";

type Props = {
  id: number;
  slug: string;
  image: string;
  title: string;
  price: number;
};

export default function WishlistItem({
  id,
  slug,
  image,
  title,
  price,
}: Props) {
  const { toggleWishlist } = useWishlist();

  async function handleRemove() {
    try {
      await toggleWishlist(id);
      toast.success("Removed from wishlist");
    } catch {
      toast.error("Something went wrong.");
    }
  }

  return (
    <div
      className="
        group
        relative
        overflow-hidden
        rounded-3xl
        border
        border-[#262626]
        bg-[#151515]
        p-5
        transition-all
        duration-500
        hover:-translate-y-1
        hover:border-[#D4AF37]/40
        hover:shadow-[0_20px_60px_rgba(212,175,55,0.12)]
      "
    >
      {/* Premium Gold Hover Gradient */}

      <div
        className="
          absolute
          inset-0
          opacity-0
          transition-opacity
          duration-500
          group-hover:opacity-100
          bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.15),transparent_60%)]
        "
      />

      <div className="relative z-10 flex flex-col gap-5 sm:flex-row">

        {/* Image */}

        <Link href={`/product/${slug}`} className="group/image">

          <div className="relative h-44 w-full overflow-hidden rounded-2xl shadow-xl sm:h-36 sm:w-32">

            <Image
              src={image}
              alt={title}
              fill
              className="
                object-cover
                object-top
                transition-transform
                duration-700
                group-hover/image:scale-110
              "
            />

            {/* Gold Image Overlay */}

            <div
              className="
                absolute
                inset-0
                bg-gradient-to-t
                from-[#D4AF37]/15
                via-transparent
                to-transparent
                opacity-0
                transition-opacity
                duration-500
                group-hover/image:opacity-100
              "
            />

          </div>

        </Link>

        {/* Details */}

        <div className="flex flex-1 flex-col justify-between">

          <div>

            <p className="text-xs uppercase tracking-[0.35em] text-[#D4AF37]">
              ELARE
            </p>

            <h2
              className="mt-2 text-2xl text-white transition-colors duration-300 group-hover:text-[#FFF7E1]"
              style={{
                fontFamily: "var(--font-heading)",
              }}
            >
              {title}
            </h2>

            <div className="mt-3 h-[2px] w-10 rounded-full bg-[#D4AF37] transition-all duration-500 group-hover:w-16" />

            <p className="mt-4 text-2xl font-semibold text-[#D4AF37]">
              ₹{price}
            </p>

          </div>

          <div className="mt-6 flex flex-wrap gap-3">

            <Link
              href={`/product/${slug}`}
              className="
                flex
                items-center
                gap-2
                rounded-full
                bg-[#D4AF37]
                px-5
                py-3
                font-medium
                text-black
                transition-all
                duration-300
                hover:scale-[1.03]
                hover:bg-[#E2BD4E]
                hover:shadow-[0_10px_30px_rgba(212,175,55,0.35)]
              "
            >
              View Product

              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <button
              onClick={handleRemove}
              className="
                flex
                items-center
                gap-2
                rounded-full
                border
                border-[#333]
                px-5
                py-3
                transition-all
                duration-300
                hover:border-red-500
                hover:bg-red-500/10
                hover:text-red-400
              "
            >
              <Trash2 size={18} />

              Remove
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}
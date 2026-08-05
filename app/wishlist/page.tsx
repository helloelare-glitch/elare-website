"use client";

import Link from "next/link";
import { Heart } from "lucide-react";

import { useWishlist } from "@/context/WishlistContext";
import { products } from "@/data/products";
import WishlistItem from "@/components/wishlist/WishlistItem";

export default function WishlistPage() {
  const { wishlist, loading } = useWishlist();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0F0F0F] text-white">
        Loading...
      </main>
    );
  }

  const productMap = new Map(
    products.map((product) => [product.id, product])
  );

  const wishlistProducts = wishlist
    .map((item) => productMap.get(item.product_id))
    .filter(
      (product): product is (typeof products)[number] =>
        product !== undefined
    );

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0F0F0F] text-white">

      {/* Gold Glow */}

      <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-[#D4AF37]/8 blur-[170px]" />

      <section className="relative mx-auto max-w-5xl px-5 pt-8 pb-16">

        {/* Header */}

        <p className="text-xs uppercase tracking-[0.45em] text-[#D4AF37]">
          ELARE
        </p>

        <h1
          className="mt-3 text-4xl md:text-5xl"
          style={{
            fontFamily: "var(--font-heading)",
          }}
        >
          Your Wishlist
        </h1>

        <p className="mt-3 max-w-lg leading-7 text-gray-400">
          Curated pieces waiting to become yours.
        </p>

        {wishlistProducts.length > 0 && (

          <div className="mt-6 inline-flex items-center rounded-full border border-[#2A2A2A] bg-[#151515] px-5 py-2.5">

            <span className="text-sm text-gray-400">
              Saved Pieces
            </span>

            <span className="ml-3 font-semibold text-[#D4AF37]">
              {wishlistProducts.length}
            </span>

          </div>

        )}

        {wishlistProducts.length === 0 ? (

          <div className="mx-auto mt-20 max-w-xl text-center">

            <div className="flex justify-center">

              <div className="rounded-full border border-[#D4AF37]/20 bg-[#D4AF37]/10 p-5">

                <Heart
                  size={46}
                  strokeWidth={1.5}
                  className="text-[#D4AF37]"
                />

              </div>

            </div>

            <h2
              className="mt-6 text-3xl"
              style={{
                fontFamily: "var(--font-heading)",
              }}
            >
              Nothing Saved Yet
            </h2>

            <p className="mx-auto mt-4 max-w-md leading-8 text-gray-400">
              Build your personal collection by saving
              the pieces you love.
            </p>

            <Link
              href="/shop"
              className="mt-8 inline-flex rounded-full bg-[#D4AF37] px-8 py-3.5 font-semibold text-black transition-all duration-300 hover:scale-[1.03] hover:bg-[#E2BD4E]"
            >
              Explore Collection
            </Link>

          </div>

        ) : (

          <div className="mt-10 space-y-6">

            {wishlistProducts.map((product) => (

              <WishlistItem
                key={product.id}
                id={product.id}
                slug={product.slug}
                image={product.images[0]}
                title={product.title}
                price={product.discountPrice}
              />

            ))}

          </div>

        )}

      </section>

    </main>
  );
}
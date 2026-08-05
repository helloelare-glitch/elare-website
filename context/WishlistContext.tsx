"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

type WishlistItem = {
  product_id: number;
};

type WishlistContextType = {
  wishlist: WishlistItem[];
  loading: boolean;
  isWishlisted: (productId: number) => boolean;
  toggleWishlist: (productId: number) => Promise<void>;
};

const WishlistContext =
  createContext<WishlistContextType | null>(null);

export function WishlistProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();

  const [wishlist, setWishlist] = useState<
    WishlistItem[]
  >([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    if (!user) {
      setWishlist([]);
      setLoading(false);
      return;
    }

    fetchWishlist();
  }, [user]);

  async function fetchWishlist() {
    setLoading(true);

    const { data } = await supabase
      .from("wishlist")
      .select("product_id")
      .eq("user_id", user!.id);

    setWishlist(data ?? []);

    setLoading(false);
  }

  function isWishlisted(productId: number) {
    return wishlist.some(
      (item) => item.product_id === productId
    );
  }

  async function toggleWishlist(
    productId: number
  ) {
    if (!user) return;

    const exists = isWishlisted(productId);

    if (exists) {
      await supabase
        .from("wishlist")
        .delete()
        .eq("user_id", user.id)
        .eq("product_id", productId);

      setWishlist((prev) =>
        prev.filter(
          (item) => item.product_id !== productId
        )
      );

      return;
    }

    await supabase.from("wishlist").insert({
      user_id: user.id,
      product_id: productId,
    });

    setWishlist((prev) => [
      ...prev,
      {
        product_id: productId,
      },
    ]);
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        isWishlisted,
        toggleWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context =
    useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}